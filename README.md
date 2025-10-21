# BullsXchange

Peer-to-peer clothing exchange platform for USF students.

## Features

- USF email verification (@usf.edu only)
- Browse and search clothing items
- Filter by category and size
- Add and manage listings
- Contact sellers directly

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up Firebase:
   - Create a Firebase project
   - Enable Email/Password Authentication
   - Create Firestore Database
   - Add your Firebase config to `src/config/firebase.js`

3. Run the app:
```bash
npm start
```

## Tech Stack

- React
- Firebase (Authentication, Firestore)
- React Router
- CSS