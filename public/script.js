
// Display feedback from the server
const params = new URLSearchParams(window.location.search);
const message = document.getElementById('message');

const errors = {
    invalid: 'Please enter valid information.',
    duplicate: 'An account with this email already exists.',
    credentials: 'Incorrect email or password.'
};

if (message) {
    const error = params.get('error');

    if (error) {
        message.textContent = errors[error] || 'Something went wrong.';
        message.className = 'error';
    } else if (params.get('registered') === 'true') {
        message.textContent = 'Account created! You can now log in.';
        message.className = 'success';
    }
}

// Live password validation
const password = document.getElementById('password');
const passwordHint = document.getElementById('passwordHint');

if (password && passwordHint) {
    password.addEventListener('input', () => {
        if (password.value.length >= 8) {
            passwordHint.textContent = 'Password length is valid.';
            passwordHint.style.color = '#267344';
        } else {
            passwordHint.textContent = 'Use at least 8 characters.';
            passwordHint.style.color = '#a83232';
        }
    });
}

// Display the authenticated user's name
const userName = document.getElementById('userName');

if (userName) {
    fetch('/api/user')
        .then(response => {
            if (!response.ok) {
                throw new Error('Unable to load user');
            }

            return response.json();
        })
        .then(user => {
            userName.textContent = user.name;
        })
        .catch(() => {
            userName.textContent = 'Organizer';
        });
}

// Display and search events
const eventList = document.getElementById('eventList');
const eventSearch = document.getElementById('eventSearch');

let allEvents = [];
function updateStatistics(events) {
    const totalGuests = events.reduce(
        (sum, event) => sum + event.attendeeCount, 0
    );

    const totalCapacity = events.reduce(
        (sum, event) => sum + event.capacity, 0
    );

    document.getElementById('totalEvents').textContent =
        events.length;

    document.getElementById('totalGuests').textContent =
        totalGuests;

    document.getElementById('availableSeats').textContent =
        totalCapacity - totalGuests;

    document.getElementById('occupancyRate').textContent =
        totalCapacity > 0
            ? Math.round(totalGuests / totalCapacity * 100) + '%'
            : '0%';
}
function displayEvents(events) {
    eventList.replaceChildren();

    if (events.length === 0) {
        const empty = document.createElement('p');
        empty.textContent = 'No events found.';
        empty.className = 'empty-state';
        eventList.appendChild(empty);
        return;
    }

    events.forEach(event => {
        const card = document.createElement('article');
        card.className = 'event-item';

        const title = document.createElement('h3');
        title.textContent = event.title;
const today = new Date();
today.setHours(0, 0, 0, 0);

const eventDay = new Date(event.date + 'T00:00:00');

const daysLeft = Math.round(
    (eventDay - today) / 86400000
);

const status = document.createElement('span');
status.className = 'event-status';

if (daysLeft < 0) {
    status.textContent = 'Past event';
    status.classList.add('past');
} else if (event.attendeeCount >= event.capacity) {
    status.textContent = 'Sold out';
    status.classList.add('full');
} else {
    status.textContent = 'Registration open';
    status.classList.add('open');
}

const countdown = document.createElement('p');
countdown.className = 'event-countdown';

countdown.textContent = daysLeft < 0
    ? 'Event ended'
    : daysLeft === 0
        ? 'Happening today'
        : daysLeft + ' days to go';
        const date = document.createElement('p');
        date.textContent = 'Date: ' + event.date;

        const description = document.createElement('p');
        description.textContent = event.description;

        const capacity = document.createElement('p');
        capacity.textContent =
            event.attendeeCount + ' / ' +
            event.capacity + ' attendees';

        const progress = document.createElement('progress');
        progress.max = event.capacity;
        progress.value = event.attendeeCount;
        progress.setAttribute('aria-label', 'Event capacity');

        const remaining = document.createElement('p');
        remaining.textContent =
            (event.capacity - event.attendeeCount) +
            ' seats remaining';

        const form = document.createElement('form');
        form.method = 'POST';
        form.action = '/events/' + event.id + '/delete';

        const deleteButton = document.createElement('button');
        deleteButton.type = 'submit';
        deleteButton.textContent = 'Delete event';
        deleteButton.className = 'delete-button';

        form.addEventListener('submit', event => {
            if (!confirm('Delete this event?')) {
                event.preventDefault();
            }
        });

        form.appendChild(deleteButton);


        const rsvpLink = document.createElement('a');
        rsvpLink.href = '/rsvp/' + event.id;
        rsvpLink.textContent = 'Open RSVP page';
        rsvpLink.target = '_blank';
        rsvpLink.rel = 'noopener noreferrer';
        rsvpLink.className = 'button';
const copyButton = document.createElement('button');
copyButton.type = 'button';
copyButton.className = 'secondary-button';
copyButton.textContent = 'Copy RSVP link';

copyButton.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(rsvpLink.href);
        copyButton.textContent = 'Link copied!';

        setTimeout(() => {
            copyButton.textContent = 'Copy RSVP link';
        }, 2000);
    } catch {
        window.prompt('Copy this RSVP link:', rsvpLink.href);
    }
});
        const guestButton = document.createElement('button');
        guestButton.type = 'button';
        guestButton.textContent = 'View guest list';
        guestButton.className = 'button';

        const guestList = document.createElement('ul');

        guestButton.addEventListener('click', async () => {
            try {
                const response = await fetch(
                    '/api/events/' + event.id + '/guests'
                );

                if (!response.ok) {
                    throw new Error('Unable to load guests');
                }

                const guests = await response.json();

                guestList.replaceChildren();

                if (guests.length === 0) {
                    const item = document.createElement('li');
                    item.textContent = 'No guests registered yet.';
                    guestList.appendChild(item);
                }

                guests.forEach(guest => {
                    const item = document.createElement('li');

                    item.textContent =
                        guest.name + ' (' + guest.email + ')';

                    const removeForm = document.createElement('form');
                    removeForm.method = 'POST';
                    removeForm.action = '/events/' + event.id +
                        '/guests/' + guest.id + '/delete';

                    const removeButton = document.createElement('button');
                    removeButton.type = 'submit';
                    removeButton.textContent = 'Remove guest';
                    removeButton.className = 'delete-button';

                    removeForm.addEventListener('submit', e => {
                        if (!confirm('Remove this guest?')) {
                            e.preventDefault();
                     }
                    });

    removeForm.appendChild(removeButton);
    item.appendChild(removeForm);
    guestList.appendChild(item);
});
            } catch {
                guestList.textContent = 'Unable to load guest list.';
            }
        });

const editButton = document.createElement('button');
editButton.type = 'button';
editButton.textContent = 'Edit event';
editButton.className = 'button';

const editForm = document.createElement('form');
editForm.method = 'POST';
editForm.action = '/events/' + event.id + '/edit';
editForm.className = 'event-form';
editForm.hidden = true;

const fields = [
    ['title', 'Event title', 'text', event.title],
    ['date', 'Event date', 'date', event.date],
    ['description', 'Description', 'text', event.description],
    ['capacity', 'Capacity', 'number', event.capacity]
];

fields.forEach(([name, labelText, type, value]) => {
    const label = document.createElement('label');
    const input = document.createElement('input');

    input.id = 'edit-' + event.id + '-' + name;
    input.name = name;
    input.type = type;
    input.value = value;
    input.required = name !== 'description';

    label.htmlFor = input.id;
    label.textContent = labelText;

    if (name === 'capacity') {
        input.min = Math.max(1, event.attendeeCount);
        input.max = 1000;
        input.step = 1;
    }

    editForm.append(label, input);
});

const saveButton = document.createElement('button');
saveButton.type = 'submit';
saveButton.textContent = 'Save changes';
saveButton.className = 'button';

editForm.appendChild(saveButton);

editButton.addEventListener('click', () => {
    editForm.hidden = !editForm.hidden;

    editButton.textContent = editForm.hidden
        ? 'Edit event'
        : 'Cancel editing';
});

const qrButton = document.createElement('button');
qrButton.type = 'button';
qrButton.className = 'secondary-button';
qrButton.textContent = 'Show QR code';

const qrPanel = document.createElement('div');
qrPanel.className = 'qr-panel';
qrPanel.hidden = true;

const qrImage = document.createElement('img');
qrImage.alt = 'Event registration QR code';
qrImage.width = 180;
qrImage.height = 180;

qrPanel.appendChild(qrImage);

qrButton.addEventListener('click', () => {
    qrPanel.hidden = !qrPanel.hidden;

    if (!qrPanel.hidden) {
        qrImage.src = '/api/events/' + event.id + '/qr';
    }

    qrButton.textContent = qrPanel.hidden
        ? 'Show QR code'
        : 'Hide QR code';
});
        const actions = document.createElement('div');
        actions.className = 'event-actions';
        actions.append(rsvpLink, copyButton, qrButton, guestButton, editButton);

        card.append(
    status, title, countdown, date,
    description, capacity, progress,
    remaining, actions, qrPanel, editForm, 
    guestList, form
);

        eventList.appendChild(card);
    });
}

if (eventList) {
    fetch('/api/events')
        .then(response => {
            if (!response.ok) {
                throw new Error('Unable to load events');
            }
            return response.json();
        })
        .then(events => {
            allEvents = events;
            updateStatistics(allEvents);
            displayEvents(allEvents);
        })
        .catch(() => {
            eventList.textContent = 'Unable to load events.';
        });
}

if (eventSearch) {
    eventSearch.addEventListener('input', () => {
        const query = eventSearch.value.toLowerCase();

        const filtered = allEvents.filter(event =>
            event.title.toLowerCase().includes(query)
        );

        displayEvents(filtered);
    });
}

if (message && params.get('error') === 'event') {
    message.textContent = 'Please enter valid event details.';
    message.className = 'error';
}

if (message && params.get('updated') === 'true') {
    message.textContent = 'Event updated successfully!';
    message.className = 'success';
}

if (message && params.get('error') === 'capacity') {
    message.textContent =
        'Capacity cannot be lower than the number of registered guests.';
    message.className = 'error';
}

if (message && params.get('guestRemoved') === 'true') {
    message.textContent = 'Guest removed successfully!';
    message.className = 'success';
}

// Public RSVP page
const rsvpPage = document.getElementById('rsvpPage');

if (rsvpPage) {
    const eventId = window.location.pathname.split('/').pop();
    const rsvpForm = document.getElementById('rsvpForm');
    const rsvpButton = document.getElementById('rsvpButton');

    rsvpForm.action = '/rsvp/' + eventId;

    fetch('/api/public/events/' + eventId)
        .then(response => {
            if (!response.ok) {
                throw new Error('Event not found');
            }

            return response.json();
        })
        .then(event => {
            document.getElementById('eventTitle')
                .textContent = event.title;

            document.getElementById('eventDate')
                .textContent = 'Date: ' + event.date;

            document.getElementById('eventDescription')
                .textContent = event.description;

            document.getElementById('remainingSeats')
                .textContent = event.remaining + ' seats remaining';

            rsvpForm.hidden = false;

            if (event.remaining === 0) {
                rsvpButton.disabled = true;
                rsvpButton.textContent = 'Event is full';
            } else {
                rsvpButton.disabled = false;
            }
        })
        .catch(() => {
            document.getElementById('eventTitle')
                .textContent = 'Unable to load event.';
        });

    if (params.get('success') === 'true') {
        message.textContent = 'Your attendance is confirmed!';
        message.className = 'success';
    }

    if (params.get('error') === 'duplicateRsvp') {
        message.textContent =
            'You have already registered for this event.';
        message.className = 'error';
    }

    if (params.get('error') === 'full') {
        message.textContent =
            'Sorry, this event has reached maximum capacity.';
        message.className = 'error';
    }
}
