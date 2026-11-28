import React, { useEffect, useState } from "react";
import "../styles/notification.css";
import { API_BASE_URL } from "../config";

const API_BASE = "http://`${API_BASE_URL}/api/...`";

const Notification = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentUserId = localStorage.getItem("userId");

  useEffect(() => {
    if (!currentUserId) return;

    const fetchNotifications = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/notifications/${currentUserId}`);
        const data = await res.json();
        if (res.ok) setNotifications(data);
      } catch (err) {
        console.error("Error loading notifications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [currentUserId]);

  const handleAction = async (notificationId, action) => {
    try {
      const res = await fetch(
        `${API_BASE}/api/notifications/respond/${notificationId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        }
      );

      const updated = await res.json();
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notificationId ? { ...item, status: updated.status } : item
          )
        );
      }
    } catch (err) {
      console.error("Error responding to follow request:", err);
    }
  };

  const getAvatarSrc = (avatar) => {
    if (!avatar) return "https://via.placeholder.com/44";
    return avatar.startsWith("http") ? avatar : `${API_BASE}${avatar}`;
  };

  if (loading) {
    return <div className="notification-page">Loading notifications...</div>;
  }

  return (
    <div className="notification-page">
      <div className="notification-header">Notifications</div>

      {notifications.length === 0 ? (
        <p style={{ color: "#737373", fontSize: "14px" }}>No notifications yet.</p>
      ) : (
        <div className="notification-list">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`notification-card ${notif.type === "system" ? "system" : ""}`}
            >
              <div className="notif-left">
                {notif.type === "system" ? (
                  <div className="notif-avatar">SYS</div>
                ) : (
                  <img
                    src={getAvatarSrc(notif.senderId?.avatar)}
                    alt={notif.senderId?.username || "User"}
                    className="notif-avatar"
                  />
                )}

                <div className="notif-text">
                  {notif.type === "system" && (
                    <span className="notif-badge">System</span>
                  )}
                  <span>{notif.message}</span>
                  <span className="notif-time">
                    {new Date(notif.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Action buttons for pending follow requests */}
              {notif.type === "follow_request" && (
                <div className="notif-actions">
                  {notif.status === "pending" ? (
                    <>
                      <button
                        className="btn-accept"
                        onClick={() => handleAction(notif._id, "accept")}
                      >
                        Confirm
                      </button>
                      <button
                        className="btn-decline"
                        onClick={() => handleAction(notif._id, "decline")}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <span className="notif-status-label">{notif.status}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notification;