# Real-Time Chat Application

A full-stack real-time chat app where users register, log in securely and chat instantly in a shared room. Built with the MERN stack and Socket.IO.

**Live demo:** [https://realtime-chat-app-nine-beta.vercel.app](https://realtime-chat-app-nine-beta.vercel.app)

> The backend runs on a free Render instance, so the first load after a period of inactivity can take up to a minute while the server wakes up.

## Screenshots

| Login | Register |
|---|---|
| ![Login page](screenshots/login-page.png) | ![Registration page](screenshots/registration-page.png) |

| Wrong credentials | Two users chatting live |
|---|---|
| ![Invalid credentials](screenshots/invalid-credentials.png) | ![Two users chatting](screenshots/chat-two-users.png) |

| Anjani's view | Nini's view |
|---|---|
| ![Anjani's chat room](screenshots/anjani-chat-room.png) | ![Nini's chat room](screenshots/nini-chat-room.png) |

## Features

- Register and log in with a username and password
- Passwords hashed with **bcrypt**; plain-text passwords are never stored
- **JWT** authentication for both the REST API and the WebSocket connection
- **Real-time messaging** with Socket.IO: every connected user receives new messages instantly
- Message history saved in **MongoDB**; the last 50 messages load when the chat opens
- Protected routes in React; automatic logout when the token is missing, invalid or expired
- Live connection status indicator (connecting, online, offline)
- Input validation with clear error messages

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, socket.io-client |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Hosting | Render (backend), Vercel (frontend), MongoDB Atlas (database) |

## How it works

1. The user registers or logs in through the REST API. The server hashes the password with bcrypt and returns a signed JWT.
2. The React app stores the token in `localStorage` and uses it to guard the chat page.
3. The chat page loads recent messages from `GET /api/messages`, sending the token in the `Authorization` header.
4. It then opens a Socket.IO connection, sending the token in the handshake. A server-side middleware verifies it and rejects invalid connections.
5. When a user sends a message, the client emits `sendMessage`. The server saves it in MongoDB, taking the sender's name from the verified token, and broadcasts `newMessage` to all connected clients.

## Project structure

```
realtime-chat-app/
├── client/                 React frontend
│   ├── public/
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx   login and register screen
│       │   └── Chat.jsx    chat screen
│       ├── App.jsx         routes and route guards
│       ├── config.js       backend address
│       ├── index.css
│       └── main.jsx
├── server/                 Node.js backend
│   ├── middleware/auth.js  JWT check for protected routes
│   ├── models/             User.js, Message.js
│   ├── routes/             auth.js, messages.js
│   ├── socket.js           Socket.IO authentication and events
│   ├── index.js            server entry point
│   ├── test-client.js      command-line chat client for testing
│   └── .env.example
└── screenshots/
```

## API and socket reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account, returns a JWT |
| POST | `/api/auth/login` | Log in, returns a JWT |
| GET | `/api/messages` | Last 50 messages (requires `Authorization: Bearer <token>`) |

| Socket event | Direction | Description |
|---|---|---|
| `sendMessage` | client to server | Send a text message |
| `newMessage` | server to all clients | A new message was saved |

## Run locally

**Prerequisites:** Node.js 22 or later, and a free MongoDB Atlas cluster.

```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # on Windows: copy .env.example .env
# fill in the values in .env, then:
npm start

# 2. Frontend (in a second terminal)
cd client
npm install
npm run dev
```

Open http://localhost:5173.

### Environment variables

**server/.env**

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `PORT` | Server port (default 5000) |
| `CLIENT_URL` | Frontend address allowed by CORS (default http://localhost:5173) |

**client** (only needed in production)

| Variable | Description |
|---|---|
| `VITE_SERVER_URL` | Backend address (default http://localhost:5000) |

## Deployment

- **Database:** MongoDB Atlas (free M0 cluster)
- **Backend:** Render web service. Root directory `server`, build command `npm install`, start command `npm start`. Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
- **Frontend (Vercel):** root directory `client`, with `VITE_SERVER_URL` set. `client/vercel.json` makes React Router work on refresh.

## Security notes

- Passwords are hashed with bcrypt (10 salt rounds).
- The JWT secret and database credentials live in environment variables; `.env` is git-ignored.
- The message sender is taken from the verified token, so users cannot impersonate each other.
- Login errors do not reveal whether a username exists.

## Possible improvements

- Private one-to-one chats and multiple rooms
- Online users list and typing indicators
- httpOnly cookies instead of `localStorage` for the token
- Rate limiting and automated tests

## Author

**Gorthi Anjani**, BCA graduate · [GitHub](https://github.com/gorthianjani-src)
