
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QRCode = require('qrcode');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Initialize JSON storage
const dataDir = path.join(__dirname, 'data');

fs.mkdirSync(dataDir, { recursive: true });

['users.json', 'events.json', 'rsvps.json'].forEach(file => {
    const filePath = path.join(dataDir, file);

    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, '[]');
    }
});

// Read JSON data
function readData(file) {
    return JSON.parse(
        fs.readFileSync(path.join(dataDir, file), 'utf8')
    );
}

// Save JSON data
function writeData(file, data) {
    fs.writeFileSync(
        path.join(dataDir, file),
        JSON.stringify(data, null, 2)
    );
}

// Authentication middleware
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }

    next();
}

// Public pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Register a new user
app.post('/register', (req, res) => {
    const { name, email, password } = req.body;

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.redirect('/register?error=invalid');
    }

    const users = readData('users.json');
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = users.find(
        user => user.email === normalizedEmail
    );

    if (existingUser) {
        return res.redirect('/register?error=duplicate');
    }

    const newUser = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: bcrypt.hashSync(password, 12)
    };

    users.push(newUser);
    writeData('users.json', users);

    res.redirect('/login?registered=true');
});

// Log in
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() ||
        !password
    ) {
        return res.redirect('/login?error=invalid');
    }

    const users = readData('users.json');

    const user = users.find(
        user => user.email === email.trim().toLowerCase()
    );

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
        return res.redirect('/login?error=credentials');
    }

    req.session.regenerate(error => {
        if (error) {
            return res.status(500).send('Unable to log in.');
        }

        req.session.userId = user.id;

        req.session.save(error => {
            if (error) {
                return res.status(500).send('Unable to save session.');
            }

            res.redirect('/dashboard');
        });
    });
});

// Protected dashboard
app.get('/dashboard', requireLogin, (req, res) => {
    res.sendFile(
        path.join(__dirname, 'views', 'dashboard.html')
    );
});

// Return the logged-in user's information
app.get('/api/user', requireLogin, (req, res) => {
    const users = readData('users.json');

    const user = users.find(
        user => user.id === req.session.userId
    );

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    res.json({
        id: user.id,
        name: user.name,
        email: user.email
    });
});

// Log out
app.post('/logout', (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).send('Unable to log out.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});


// Create an event
app.post('/events', requireLogin, (req, res) => {
    const { title, date, description, capacity } = req.body;
    const maxCapacity = Number(capacity);

    // Server-side validation
    if (
        typeof title !== 'string' ||
        !title.trim() ||
        typeof date !== 'string' ||
        !date ||
        !Number.isInteger(maxCapacity) ||
        maxCapacity < 1 ||
        maxCapacity > 1000
    ) {
        return res.redirect('/dashboard?error=event');
    }

    const events = readData('events.json');

    const newEvent = {
        id: crypto.randomUUID(),
        ownerId: req.session.userId,
        title: title.trim(),
        date: date,
        description: typeof description === 'string'
            ? description.trim() : '',
        capacity: maxCapacity
    };

    events.push(newEvent);
    writeData('events.json', events);

    res.redirect('/dashboard');
});

// Retrieve the current user's events
app.get('/api/events', requireLogin, (req, res) => {
    const events = readData('events.json');
    const rsvps = readData('rsvps.json');

    const myEvents = events.filter(
        event => event.ownerId === req.session.userId
    );

    const result = myEvents.map(event => ({
        ...event,
        attendeeCount: rsvps.filter(
            rsvp => rsvp.eventId === event.id
        ).length
    }));

    res.json(result);
});

// Update an event
app.post('/events/:id/edit', requireLogin, (req, res) => {
    const { title, date, description, capacity } = req.body || {};
    const maxCapacity = Number(capacity);

    const events = readData('events.json');

    const event = events.find(
        event => event.id === req.params.id &&
                 event.ownerId === req.session.userId
    );

    if (!event) {
        return res.status(404).send('Event not found.');
    }

    // Validate updated information
    if (
        typeof title !== 'string' ||
        !title.trim() ||
        typeof date !== 'string' ||
        !date.trim() ||
        !Number.isInteger(maxCapacity) ||
        maxCapacity < 1 ||
        maxCapacity > 1000
    ) {
        return res.redirect('/dashboard?error=event');
    }

    // Prevent capacity from falling below existing registrations
    const rsvps = readData('rsvps.json');

    const attendeeCount = rsvps.filter(
        rsvp => rsvp.eventId === event.id
    ).length;

    if (maxCapacity < attendeeCount) {
        return res.redirect('/dashboard?error=capacity');
    }

    // Update the existing event
    event.title = title.trim();
    event.date = date;
    event.description = typeof description === 'string'
        ? description.trim() : '';
    event.capacity = maxCapacity;

    writeData('events.json', events);

    res.redirect('/dashboard?updated=true');
});

// Delete an event
app.post('/events/:id/delete', requireLogin, (req, res) => {
    const events = readData('events.json');

    const event = events.find(
        event => event.id === req.params.id &&
                 event.ownerId === req.session.userId
    );

    if (!event) {
        return res.status(404).send('Event not found.');
    }

    writeData('events.json', events.filter(
        item => item.id !== event.id
    ));

    const rsvps = readData('rsvps.json');

    writeData('rsvps.json', rsvps.filter(
        rsvp => rsvp.eventId !== event.id
    ));

    res.redirect('/dashboard');
});


// Public RSVP page
app.get('/rsvp/:id', (req, res) => {
    const events = readData('events.json');

    const event = events.find(
        event => event.id === req.params.id
    );

    if (!event) {
        return res.status(404).send('Event not found.');
    }

    res.sendFile(
        path.join(__dirname, 'views', 'rsvp.html')
    );
});

// Public event information
app.get('/api/public/events/:id', (req, res) => {
    const events = readData('events.json');
    const rsvps = readData('rsvps.json');

    const event = events.find(
        event => event.id === req.params.id
    );

    if (!event) {
        return res.status(404).json({
            error: 'Event not found'
        });
    }

    const attendeeCount = rsvps.filter(
        rsvp => rsvp.eventId === event.id
    ).length;

    res.json({
        id: event.id,
        title: event.title,
        date: event.date,
        description: event.description,
        capacity: event.capacity,
        remaining: event.capacity - attendeeCount
    });
});

// Submit an RSVP
app.post('/rsvp/:id', (req, res) => {
    const { name, email } = req.body;

    const events = readData('events.json');
    const rsvps = readData('rsvps.json');

    const event = events.find(
        event => event.id === req.params.id
    );

    if (!event) {
        return res.status(404).send('Event not found.');
    }

    const redirectUrl = '/rsvp/' + event.id;

    // Validate guest information
    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        !name.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.redirect(redirectUrl + '?error=invalid');
    }

    const normalizedEmail = email.trim().toLowerCase();

    const eventRsvps = rsvps.filter(
        rsvp => rsvp.eventId === event.id
    );

    // Prevent duplicate registrations
    const duplicate = eventRsvps.some(
        rsvp => rsvp.email === normalizedEmail
    );

    if (duplicate) {
        return res.redirect(redirectUrl + '?error=duplicateRsvp');
    }

    // Prevent overbooking
    if (eventRsvps.length >= event.capacity) {
        return res.redirect(redirectUrl + '?error=full');
    }

    // Save the RSVP
    rsvps.push({
        id: crypto.randomUUID(),
        eventId: event.id,
        name: name.trim(),
        email: normalizedEmail
    });

    writeData('rsvps.json', rsvps);

    res.redirect(redirectUrl + '?success=true');
});

// Retrieve the guest list for an owned event
app.get('/api/events/:id/guests', requireLogin, (req, res) => {
    const events = readData('events.json');

    const event = events.find(
        event => event.id === req.params.id &&
                 event.ownerId === req.session.userId
    );

    if (!event) {
        return res.status(404).json({
            error: 'Event not found'
        });
    }

    const rsvps = readData('rsvps.json');

    res.json(rsvps.filter(
        rsvp => rsvp.eventId === event.id
    ));
});

// Remove a guest from an owned event
app.post('/events/:id/guests/:guestId/delete',
    requireLogin, (req, res) => {

    const events = readData('events.json');

    const event = events.find(event =>
        event.id === req.params.id &&
        event.ownerId === req.session.userId
    );

    if (!event) {
        return res.status(404).send('Event not found.');
    }

    const rsvps = readData('rsvps.json');

    const guest = rsvps.find(rsvp =>
        rsvp.id === req.params.guestId &&
        rsvp.eventId === event.id
    );

    if (!guest) {
        return res.status(404).send('Guest not found.');
    }

    writeData('rsvps.json', rsvps.filter(
        rsvp => rsvp.id !== guest.id
    ));

    res.redirect('/dashboard?guestRemoved=true');
});

app.get('/api/events/:id/qr', requireLogin, async (req, res) => {
    const events = readData('events.json');

    const event = events.find(event =>
        event.id === req.params.id &&
        event.ownerId === req.session.userId
    );

    if (!event) {
        return res.status(404).send('Event not found.');
    }

    try {
        const url = (process.env.RENDER_EXTERNAL_URL ||
    'http://localhost:' + PORT) +
    '/rsvp/' + event.id;

        const qr = await QRCode.toBuffer(url, {
            width: 240,
            margin: 2
        });

        res.type('png').send(qr);
    } catch {
        res.status(500).send('Unable to generate QR code.');
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`QuickRSVP is running at http://localhost:${PORT}`);
});
