const jwt = require("jsonwebtoken");
const Message = require("./models/Message");

module.exports = function setupSocket(io) {
  // Runs once for every new connection: only logged-in users are allowed in
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = { id: payload.id, username: payload.username };
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`${socket.user.username} connected`);

    // The client sends a message
    socket.on("sendMessage", async (text) => {
      try {
        if (typeof text !== "string" || !text.trim()) return;

        const saved = await Message.create({
          sender: socket.user.username, // taken from the verified token, not from the client
          text: text.trim(),
        });

        // Send to EVERYONE connected, including the sender
        io.emit("newMessage", {
          _id: saved._id,
          sender: saved.sender,
          text: saved.text,
          createdAt: saved.createdAt,
        });
      } catch (err) {
        console.error(err);
        socket.emit("errorMessage", "Could not send message");
      }
    });

    socket.on("disconnect", () => {
      console.log(`${socket.user.username} disconnected`);
    });
  });
};