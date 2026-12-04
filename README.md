# QuickRSVP

## Project Overview

QuickRSVP is a lightweight event management web application
designed for student clubs and small community organizers.

It allows organizers to create capacity-limited events,
share RSVP links, and manage guest lists without relying
on spreadsheets or complex ticketing platforms.

## Live Application

https://quickrsvp-biy4.onrender.com

The application is publicly deployed through Render and
accessible on desktop and mobile devices.

## Team Members

- Yoanna Nakhla

## Course

SOEN 287 - Web Programming
Concordia University - Fall 2026

## Technology Stack

### Front End
- HTML5
- CSS3
- Vanilla JavaScript

### Back End
- Node.js
- Express.js

### Data Storage
- JSON files

### Authentication
- express-session
- bcryptjs

### Configuration
- dotenv

### QR Code Generation
- qrcode

### Deployment and Version Control
- Render
- Git
- GitHub

## Implemented Features

- Public landing page
- User registration, login and logout
- Password hashing
- Session-based authentication
- Protected organizer dashboard
- Full event CRUD (create, read, update and delete)
- Event editing with prefilled information
- Guest removal and automatic capacity updates
- Prevention of capacity reduction below existing registrations
- User-specific event management
- Public RSVP pages
- Duplicate RSVP prevention
- Server-side capacity enforcement
- Private guest lists
- Dynamic event search
- Attendance progress indicators
- Dashboard analytics: total events, registrations,
  available seats and occupancy rate
- Event countdowns
- Open, full and past-event status indicators
- Shareable RSVP links with clipboard functionality
- Automatically generated QR codes
- Responsive desktop and mobile interface
- Server-side input validation
- Local JSON persistence
- Public deployment through Render

## Project Structure

```text
QuickRSVP/
├── data/
├── public/
│   ├── style.css
│   └── script.js
├── views/
│   ├── index.html
│   ├── register.html
│   ├── login.html
│   ├── dashboard.html
│   └── rsvp.html
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

The data directory and JSON files are automatically
created when the server starts.

## Installation and Setup

### Prerequisites

- Node.js 22 or compatible version
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/yoannanakhla7-ops/QuickRSVP.git
cd QuickRSVP
```

### Install Dependencies

```bash
npm ci
```

### Environment Configuration

Generate a local .env file using:

```bash
node -e "console.log('PORT=3000\nSESSION_SECRET='+require('crypto').randomBytes(32).toString('hex'))" > .env
```

The .env file must not be committed to GitHub.

### Run the Application

```bash
node server.js
```

Open the following address in a web browser:

http://localhost:3000

The JSON storage directory and files are automatically
created when the server starts if they do not exist.

## Data Model

| File | Purpose |
| --- | --- |
| users.json | User accounts and hashed passwords |
| events.json | Event details, ownership and capacity |
| rsvps.json | Guest registrations associated with events |

Unique identifiers establish relationships between users,
events and registrations.

## Security Measures

- Passwords are hashed using bcrypt.
- Session secrets are stored in environment variables.
- Protected routes require authentication.
- Event ownership is verified on the server.
- Guest lists are restricted to event owners.
- Event editing, deletion, guest removal and QR code
  generation require ownership verification.
- Updated event capacity cannot be lower than the
  existing number of registered guests.
- Session IDs are regenerated upon successful login.
- Session cookies use HttpOnly and SameSite settings.
- User input is validated on the server.
- User-generated text is displayed using textContent
  to reduce cross-site scripting risks.
- Duplicate registrations and overbooking are checked
  before saving an RSVP.
- Email addresses are normalized before storage.
- Private routes verify resource ownership to prevent
  Insecure Direct Object Reference (IDOR) attacks.
- Environment secrets and generated dependencies are
  excluded from version control.

## Deployment

QuickRSVP is deployed using Render.

- Build command: npm ci
- Start command: node server.js
- Environment variables are configured through Render.
- QR code URLs support both local development and
  public deployment.

## Current Limitations

- Render's free hosting uses temporary file storage.
  Hosted data may be lost after restarts or redeployments.
- The hosted application may experience a cold-start
  delay following inactivity.
- Sessions are stored in memory and reset when the
  server restarts.
- JSON storage is intended for a small-scale MVP.
- Past-event indicators do not automatically close
  registration.
- Additional production security hardening and
  comprehensive automated testing are required.

## Future Improvements

- Durable hosted storage
- Persistent session management
- Email confirmations and reminders
- Guest check-in functionality
- CSV guest list export
- Automatic waiting lists
- Automatic registration closure
- Additional security hardening and automated testing

## Development Status

Final MVP completed for SOEN 287 - Fall 2026.

The application supports full event CRUD, authentication,
per-user authorization, public RSVP registration, guest
management, duplicate prevention, capacity enforcement,
dashboard analytics, event countdowns, QR code generation
and responsive design.

The application is publicly deployed through Render.