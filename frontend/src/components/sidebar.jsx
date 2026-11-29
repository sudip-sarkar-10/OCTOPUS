import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/sidebar.css";

const navItems = [
  { label: "Home", path: "/home" },
  { label: "Explore", path: "/explore" },
  { label: "Notification", path: "/notification" },
  { label: "Message", path: "/message" },
  { label: "Create Post", path: "/createpost" },
  { label: "Search", path: "/search" },
  { label: "Settings", path: "/settings" },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div id="sidebarOuter">
      <div id="sidebarInner">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              className={`sidebar-nav-btn ${isActive ? "active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;