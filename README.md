# Login & Signup (Frontend + Node backend)

This project contains a simple frontend (HTML/CSS/JS) and a minimal Node.js backend that stores users in a local SQLite database.

Quick start

1. Install dependencies

```bash
cd c:/Users/SharathBlaSTer/Desktop/loginsignup
npm install
```

2. Start the server

```bash
npm start
# or for development with auto-reload if you have nodemon:
npm run dev
```

3. Open the frontend

Open http://localhost:5000 in your browser (or the address printed by the server).

API endpoints

- `POST /api/signup` { name, email, password }
- `POST /api/login`  { email, password }
- `GET /api/users`   List users (for local testing only)

Notes
- Passwords are hashed with `bcryptjs`.
- Database file is `users.db` created in project root.
- This backend is minimal and intended for learning and local development. For production you should add rate-limiting, input sanitization, HTTPS, CSRF/xsrf protections, and issue JWTs or server sessions.
