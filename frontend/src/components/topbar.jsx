import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/topbar.css";
import { API_BASE_URL } from "../config";

const Topbar = ({ currentUserId }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const userId = currentUserId || localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) return;
    fetch(`${API_BASE_URL}/api/users/${userId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setUser(data);
      })
      .catch((err) => console.error("Topbar user fetch error:", err));
  }, [userId]);

  const getAvatarSrc = (avatar) => {
    if (!avatar) {
      return `https://ui-avatars.com/api/?name=${user?.username || "O"}&background=FFD400&color=0B0B0B&bold=true`;
    }
    return avatar.startsWith("http") ? avatar : `${API_BASE_URL}${avatar}`;
  };

  return (
    <header id="topbarOuter">
      <div id="topbarInner">
        {/* Left: OCTOPUS Connection Icon + Space Grotesk Wordmark */}
        <div
          className="topbar-brand"
          onClick={() => navigate("/home")}
          title="Go to Home"
        >
          <span className="brand-logo-wrap" aria-hidden="true">
            <svg
              width="34"
              height="34"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="brand-logo-svg"
            >
              {/* Outer Ring */}
              <circle
                cx="50"
                cy="50"
                r="43"
                stroke="#FFD400"
                strokeWidth="5.5"
              />
              {/* Swirling Tentacle Arcs */}
              <path
                d="M50 7C26 16 17 44 31 64C39 75 55 77 65 67"
                stroke="#FFD400"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M93 50C84 26 56 17 36 31C25 39 23 55 33 65"
                stroke="#FFD400"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M50 93C74 84 83 56 69 36C61 25 45 23 35 33"
                stroke="#FFD400"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M7 50C16 74 44 83 64 69C75 61 77 45 67 35"
                stroke="#FFD400"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Central Node */}
              <circle cx="50" cy="50" r="10.5" fill="#FFD400" />
            </svg>
          </span>
          <span className="brand-name">OCTOPUS</span>
        </div>

        {/* Right: User Icon & Settings Icon */}
        <div className="topbar-actions">
          <button
            type="button"
            className="topbar-user-btn"
            onClick={() => navigate(`/profile/${userId}`)}
            title="Profile"
          >
            <img
              src={getAvatarSrc(user?.avatar)}
              alt="User"
              className="topbar-avatar"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${user?.username || "U"}&background=FFD400&color=0B0B0B&bold=true`;
              }}
            />
            {user?.username && (
              <span className="topbar-username">{user.username}</span>
            )}
          </button>

          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => navigate("/settings")}
            title="Settings"
            aria-label="Settings"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;