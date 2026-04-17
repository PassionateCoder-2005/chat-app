import React, { useEffect, useState, useMemo, useRef } from 'react';
import { io } from "socket.io-client";

const App = () => {
  const socket = useMemo(() => io("http://localhost:3000"), []);
  const [message, setMessage] = useState("");
  const [allMessage, setAllMessage] = useState([]);
  const [room, setRoom] = useState("");
  const [socketId, setSocketId] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    socket.on("connect", () => {
      setSocketId(socket.id);
    });

    socket.on("recieve", (data) => {
      setAllMessage((prev) => [...prev, data]);
    });

    return () => { socket.off("recieve"); };
  }, [socket]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessage]);

  const joinRoom = (e) => {
    e.preventDefault();
    if(!room.trim()){
      alert("Enter room id")
    }
    if(room.trim()){
      socket.emit("join-room", room);
      alert("Room joined")
    }
    
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      socket.emit("message", { message, room, socketId });
      setMessage("");
    }
  };

  return (
    <div className="chat-app">
      <div className="chat-window">
        {/* Header */}
        <header className="chat-header">
          <div className="user-info">
            <div className="avatar">JS</div>
            <div>
              <h3>Socket Room Chat</h3>
              <p className="status">Online • {socketId.substring(0, 8)}</p>
            </div>
          </div>
          <form className="room-controls" onSubmit={joinRoom}>
            <input 
              value={room} 
              onChange={(e) => setRoom(e.target.value)} 
              placeholder="Enter Room ID" 
            />
            <button type="submit">Join</button>
          </form>
        </header>

        {/* Message Area */}
        <main className="message-container">
          {allMessage.length === 0 && (
            <div className="empty-state">No messages yet. Join a room and start chatting!</div>
          )}
          {allMessage.map((elem, idx) => (
            <div key={idx} className={`message-wrapper ${elem.socketId === socketId ? "sent" : "received"}`}>
              <div className="message-bubble">
                {elem.socketId !== socketId && <span className="sender-id">{elem.socketId.substring(0, 5)}</span>}
                <p>{elem.message}</p>
                <span className="timestamp">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
            </div>
          ))}
          <div ref={scrollRef}></div>
        </main>

        {/* Footer Input */}
        <footer className="chat-footer">
          <form onSubmit={handleSubmit}>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
            />
            <button type="submit" disabled={!message.trim()}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
              </svg>
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
};

export default App;