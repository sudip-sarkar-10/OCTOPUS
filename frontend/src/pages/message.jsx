import React, { useEffect, useState, useRef } from "react";
import "../styles/message.css";
import { API_BASE_URL } from "../config";

const API_BASE = "http://`${API_BASE_URL}/api/...`";

const Message = () => {
  const [followers, setFollowers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const currentUserId = localStorage.getItem("userId");

  const getFallbackAvatar = (user) => {
    const label = user?.username || user?.name || "U";
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      label
    )}&background=FFD400&color=0B0B0B&bold=true`;
  };

  const getAvatarSrc = (user) => {
    if (!user?.avatar) return getFallbackAvatar(user);
    const normalized = user.avatar.replace(/\\/g, "/");
    if (normalized.startsWith("http")) return normalized;
    return normalized.startsWith("/")
      ? `${API_BASE}${normalized}`
      : `${API_BASE}/${normalized}`;
  };

  // 1. Fetch users who follow you
  useEffect(() => {
    if (!currentUserId) return;

    const fetchFollowers = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/messages/followers/${currentUserId}`);
        const data = await res.json();
        if (res.ok) setFollowers(data);
      } catch (err) {
        console.error("Failed to fetch followers:", err);
      }
    };

    fetchFollowers();
  }, [currentUserId]);

  // 2. Fetch chat history when a follower is clicked (+ poll every 3s for new messages)
  useEffect(() => {
    if (!selectedUser || !currentUserId) return;

    const fetchChat = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/messages/${currentUserId}/${selectedUser._id}`
        );
        const data = await res.json();
        if (res.ok) setMessages(data);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    fetchChat();
    const interval = setInterval(fetchChat, 3000);
    return () => clearInterval(interval);
  }, [selectedUser, currentUserId]);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 3. Send message handler
  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    try {
      const res = await fetch(`${API_BASE}/api/messages/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUserId,
          receiverId: selectedUser._id,
          text: newMessage,
        }),
      });

      const savedMsg = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, savedMsg]);
        setNewMessage("");
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <div className="message-container">
      {/* Left Column: Followers List */}
      <div className="followers-sidebar">
        <div className="followers-header">Messages</div>
        <div className="followers-list">
          {followers.length === 0 ? (
            <p style={{ padding: "20px", color: "#737373", fontSize: "14px" }}>
              No followers yet.
            </p>
          ) : (
            followers.map((user) => (
              <div
                key={user._id}
                className={`follower-item ${
                  selectedUser?._id === user._id ? "active" : ""
                }`}
                onClick={() => setSelectedUser(user)}
              >
                <img
                  src={getAvatarSrc(user)}
                  alt={user.username || user.name}
                  className="follower-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = getFallbackAvatar(user);
                  }}
                />
                <span className="follower-name">
                  {user.username || user.name}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Column: Active Chat Interface */}
      <div className="chat-area">
        {!selectedUser ? (
          <div className="chat-empty">
            <h3>Your Messages</h3>
            <p>Select a follower from the left to start chatting.</p>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <img
                src={getAvatarSrc(selectedUser)}
                alt={selectedUser.username || selectedUser.name}
                className="follower-avatar"
                style={{ width: "36px", height: "36px" }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getFallbackAvatar(selectedUser);
                }}
              />
              <span>{selectedUser.username || selectedUser.name}</span>
            </div>

            <div className="chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`message-bubble ${
                    msg.senderId === currentUserId ? "sent" : "received"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form className="chat-input-form" onSubmit={handleSend}>
              <input
                type="text"
                className="chat-input"
                placeholder="Message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button
                type="submit"
                className="chat-send-btn"
                disabled={!newMessage.trim()}
              >
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Message;