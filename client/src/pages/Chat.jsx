import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { SERVER_URL } from "../config";

export default function Chat() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username");

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("connecting");
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/login");
  }

  // 1) Load the last 50 messages once, when the page opens
  useEffect(() => {
    fetch(`${SERVER_URL}/api/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          logout();
          return [];
        }
        return res.json();
      })
      .then((history) => {
        // keep any live message that arrived meanwhile, and avoid duplicates
        setMessages((prev) => {
          const ids = new Set(history.map((m) => m._id));
          return [...history, ...prev.filter((m) => !ids.has(m._id))];
        });
      })
      .catch(() => {});
  }, []);

  // 2) Open the live connection and listen for new messages
  useEffect(() => {
    const socket = io(SERVER_URL, { auth: { token } });
    socketRef.current = socket;

    socket.on("connect", () => setStatus("online"));
    socket.on("disconnect", () => setStatus("offline"));
    socket.on("connect_error", (err) => {
      if (err.message === "Authentication failed") logout();
      else setStatus("offline");
    });
    socket.on("newMessage", (msg) => {
      setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
    });

    // cleanup: close the connection when leaving the page
    return () => socket.disconnect();
  }, []);

  // 3) Scroll to the newest message whenever the list changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend(e) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || !socketRef.current) return;
    socketRef.current.emit("sendMessage", clean);
    setText("");
  }

  function formatTime(iso) {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="chat-page">
      <header className="chat-header">
        <div>
          <h2>Chat room</h2>
          <span className={`status ${status}`}>{status}</span>
        </div>
        <div className="header-right">
          <span>Hi, {username}</span>
          <button onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="messages">
        {messages.length === 0 && <p className="muted center">No messages yet. Say hello!</p>}
        {messages.map((m) => (
          <div key={m._id} className={`bubble ${m.sender === username ? "mine" : "theirs"}`}>
            {m.sender !== username && <div className="sender">{m.sender}</div>}
            <div className="text">{m.text}</div>
            <div className="time">{formatTime(m.createdAt)}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </main>

      <form className="composer" onSubmit={handleSend}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          maxLength={1000}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}