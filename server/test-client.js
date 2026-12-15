// Tiny command-line chat client, only for testing the server.
// Usage: node test-client.js <username> <password>
const { io } = require("socket.io-client");
const readline = require("readline");

const [username, password] = process.argv.slice(2);
const SERVER = "http://localhost:5000";

async function getToken() {
  for (const path of ["login", "register"]) {
    const res = await fetch(`${SERVER}/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (res.ok) return data.token;
  }
  throw new Error("Could not log in or register");
}

(async () => {
  const token = await getToken();
  const socket = io(SERVER, { auth: { token } });

  socket.on("connect", () => console.log(`Connected as ${username}. Type a message and press Enter.`));
  socket.on("connect_error", (err) => console.log("Connection failed:", err.message));
  socket.on("newMessage", (m) => console.log(`[${m.sender}]: ${m.text}`));

  const rl = readline.createInterface({ input: process.stdin });
  rl.on("line", (line) => socket.emit("sendMessage", line));
})();