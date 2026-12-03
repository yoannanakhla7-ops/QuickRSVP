
# QuickRSVP

## Project Overview

QuickRSVP is a lightweight event management web application
designed for student clubs and small community organizers.

It allows organizers to create capacity-limited events,
share RSVP links, and manage guest lists without relying
on spreadsheets or complex ticketing platforms.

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

## Implemented Features

- Public landing page
- User registration
- User login and logout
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
- Responsive interface
- Server-side input validation
- Persistent JSON storage

## Project Structure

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

## Installation and Setup

### Prerequisites

- Node.js 22 or compatible version
- npm
- Git

### Install Dependencies

Run the following command in the project directory:

    npm ci

### Environment Configuration

Generate a local .env file using:

    node -e "console.log('PORT=3000\nSESSION_SECRET='+require('crypto').randomBytes(32).toString('hex'))" > .env

The .env file must not be committed to GitHub.

### Run the Application

    node server.js

Open the following address in a web browser:

    http://localhost:3000

The JSON storage directory and files are automatically
created when the server starts if they do not exist.

## Security Measures

- Passwords are hashed using bcrypt.
- Session secrets are stored in environment variables.
- Protected routes require authentication.
- Event ownership is verified on the server.
- Guest lists are restricted to event owners.
- Event editing, deletion and guest removal require ownership verification.
- Updated event capacity cannot be lower than the existing number of registered guests.
- Session IDs are regenerated upon successful login.
- Session cookies use HttpOnly and SameSite protection.
- User input is validated on the server.
- User-generated text is displayed using textContent.
- Duplicate registrations and overbooking are checked
  before saving an RSVP.

## Current Limitations

- The application currently runs locally.
- Sessions are stored in memory and reset when the server restarts.
- JSON storage is intended for a small-scale MVP.
- Additional production security hardening is required.

## Development Status

Final MVP completed for SOEN 287 - Fall 2026.

The application supports full event CRUD, authentication,
per-user authorization, public RSVP registration, guest
management, duplicate prevention, capacity enforcement,
dynamic event search and persistent JSON storage.