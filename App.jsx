import React, { useState } from "react";
import ChatList from "./components/ChatList";

function App() {
  const [chats, setChats] = useState([
    {
      wa_id: "919876543210",
      name: "John Doe",
      lastMessage: "Hey! How are you?",
      lastTimestamp: Date.now(),
    },
  ]);

  const handleSelectChat = (chat) => {
    console.log("Selected chat:", chat);
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <ChatList chats={chats} onSelectChat={handleSelectChat} />
      <div style={{ flex: 1, padding: "20px" }}>
        <h2>Messages will appear here</h2>
      </div>
    </div>
  );
}

export default App;
