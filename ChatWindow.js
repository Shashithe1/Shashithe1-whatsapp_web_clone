import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

export default function ChatWindow() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    // Fetch existing messages
    axios.get("http://localhost:5000/api/messages")
      .then(res => setMessages(res.data))
      .catch(err => console.error(err));

    // Connect to Socket.IO
    const socket = io("http://localhost:5000");

    socket.on("newMessages", (newMsgs) => {
      setMessages(prev => [...prev, ...newMsgs]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div style={{ padding: 20 }}>
      {messages.map((msg, index) => (
        <div
          key={index}
          style={{
            background: msg.fromMe ? "#dcf8c6" : "#fff",
            margin: "5px 0",
            padding: "10px",
            borderRadius: "10px",
            maxWidth: "60%",
            alignSelf: msg.fromMe ? "flex-end" : "flex-start"
          }}
        >
          <strong>{msg.senderName || "Unknown"}</strong>
          <p>{msg.text}</p>
          <small>{new Date(msg.ts).toLocaleTimeString()}</small>
        </div>
      ))}
    </div>
  );
}
