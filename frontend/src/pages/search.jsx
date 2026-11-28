import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/search.css";
import { API_BASE_URL } from "../config";

const Search = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      try {
        const res = await fetch(
          `${API_BASE_URL}/api/search/users?query=${encodeURIComponent(query)}`
        );

        if (!res.ok) {
          setResults([]);
          return;
        }

        const data = await res.json();

        if (Array.isArray(data)) {
          setResults(data);
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error("Search error:", err);
        setResults([]);
      }
    };

    fetchUsers();
  }, [query]);

  const getAvatarUrl = (user) => {
    if (user.avatar) {
      return user.avatar.startsWith("http")
        ? user.avatar
        : `${API_BASE_URL}${user.avatar}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.username || "U"
    )}&background=FFD400&color=0B0B0B&bold=true`;
  };

  return (
    <div className="search-page">
      <div className="search-wrapper">
        <h2 className="search-heading">SEARCH USERS</h2>

        <div className="search_container">
          <input
            type="text"
            placeholder="Search username or name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" onClick={() => setQuery(query.trim())}>
            SEARCH
          </button>
        </div>

        <div id="result">
          {Array.isArray(results) &&
            results.map((user) => (
              <div
                key={user._id}
                className="user-item"
                onClick={() => navigate(`/profile/${user._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") navigate(`/profile/${user._id}`);
                }}
              >
                <img
                  src={getAvatarUrl(user)}
                  alt={user.username}
                  className="search-user-avatar"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user.username || "U"
                    )}&background=FFD400&color=0B0B0B&bold=true`;
                  }}
                />
                <div className="search-user-details">
                  <p className="search-user-name">
                    {[user.firstname, user.lastname].filter(Boolean).join(" ") ||
                      user.username}
                  </p>
                  <span className="search-user-handle">@{user.username}</span>
                </div>
                <span className="search-view-tag">VIEW PROFILE →</span>
              </div>
            ))}

          {query.trim() && results.length === 0 && (
            <p className="search-empty">No users found for "{query}".</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Search;