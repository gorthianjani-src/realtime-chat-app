const express = require("express");
const auth = require("../middleware/auth");
const Message = require("../models/Message");

const router = express.Router();

// GET /api/messages  -> last 50 messages (oldest first), only for logged-in users
router.get("/", auth, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(50);
    res.json(messages.reverse());
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;