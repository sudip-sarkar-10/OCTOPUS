import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/explore.css";
import { API_BASE_URL } from "../config";

const Explore = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [sortBy, setSortBy] = useState("popular"); // "popular" (Most Viewed -> Latest) | "latest"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const feedRef = useRef(null);
  const viewedIdsRef = useRef(new Set());

  useEffect(() => {
    const fetchExplorePosts = async () => {
      setLoading(true);
      setError("");
      setActiveIndex(0);
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/posts/explore?sort=${sortBy}`
        );
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Failed to load explore feed.");
          return;
        }

        const fetchedPosts = Array.isArray(data) ? data : data.posts || [];
        setPosts(fetchedPosts);
        if (feedRef.current) {
          feedRef.current.scrollTo({ top: 0 });
        }
      } catch (err) {
        console.error("Explore fetch error:", err);
        setError("Server error while loading Explore.");
      } finally {
        setLoading(false);
      }
    };

    fetchExplorePosts();
  }, [sortBy]);

  // Increment view automatically once when a post becomes the active visible slide
  useEffect(() => {
    const currentPost = posts[activeIndex];
    if (!currentPost?._id || viewedIdsRef.current.has(currentPost._id)) return;

    viewedIdsRef.current.add(currentPost._id);

    const incrementView = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/posts/view/${currentPost._id}`,
          { method: "PUT" }
        );
        if (res.ok) {
          const data = await res.json();
          setPosts((prev) =>
            prev.map((item) =>
              item._id === currentPost._id
                ? { ...item, views: data.views }
                : item
            )
          );
        }
      } catch (err) {
        console.error("View increment error:", err);
      }
    };

    incrementView();
  }, [activeIndex, posts]);

  const handleFeedScroll = () => {
    const container = feedRef.current;
    if (!container || container.clientHeight === 0) return;
    const index = Math.round(container.scrollTop / container.clientHeight);
    if (index !== activeIndex && index >= 0 && index < posts.length) {
      setActiveIndex(index);
    }
  };

  const scrollToSlide = (index) => {
    const container = feedRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(posts.length - 1, index));
    container.scrollTo({
      top: clamped * container.clientHeight,
      behavior: "smooth",
    });
  };

  const getMediaUrl = (url) => {
    if (!url) return "";
    const normalized = url.replace(/\\/g, "/");
    if (normalized.startsWith("http")) return normalized;
    return normalized.startsWith("/")
      ? `${API_BASE_URL}${normalized}`
      : `${API_BASE_URL}/${normalized}`;
  };

  const handleOpenUserProfile = (e, postUser) => {
    e.stopPropagation();
    const targetUserId = postUser?._id || postUser;
    if (targetUserId) {
      navigate(`/profile/${targetUserId}`);
    }
  };

  return (
    <div className="explore-page">
      <div className="exp-container">
        {/* Header & Priority Sort Toggle */}
        <header className="exp-header">
          <div>
            <h2 className="exp-title">EXPLORE</h2>
            <p className="exp-subtitle">
              Scroll to browse public posts one by one
            </p>
          </div>

          <div className="exp-header-controls">
            {posts.length > 0 && (
              <span className="exp-counter">
                {activeIndex + 1} / {posts.length}
              </span>
            )}

            <div className="exp-sort-group">
              <button
                type="button"
                className={`exp-sort-btn ${sortBy === "popular" ? "active" : ""}`}
                onClick={() => setSortBy("popular")}
              >
                🔥 MOST VIEWED
              </button>
              <button
                type="button"
                className={`exp-sort-btn ${sortBy === "latest" ? "active" : ""}`}
                onClick={() => setSortBy("latest")}
              >
                ⚡ LATEST
              </button>
            </div>
          </div>
        </header>

        {/* Single-Post Vertical Scroll-Snap Viewer */}
        {loading ? (
          <p className="exp-status">Loading public posts...</p>
        ) : error ? (
          <p className="exp-error">{error}</p>
        ) : posts.length === 0 ? (
          <p className="exp-status">No public posts available yet.</p>
        ) : (
          <div className="exp-viewer-layout">
            <div
              ref={feedRef}
              className="exp-snap-feed"
              onScroll={handleFeedScroll}
            >
              {posts.map((post) => {
                const postAuthor = post.user || {};
                const username = postAuthor.username || "unknown_user";
                const fullName =
                  [postAuthor.firstname, postAuthor.lastname]
                    .filter(Boolean)
                    .join(" ") || username;

                const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  username
                )}&background=FFD400&color=0B0B0B&bold=true`;

                const avatarSrc = postAuthor.avatar
                  ? getMediaUrl(postAuthor.avatar)
                  : fallbackAvatar;

                const mediaSrc = post.mediaUrl || post.image || post.fileUrl;
                const isVideo =
                  post.mediaType === "video" ||
                  (mediaSrc && /\.(mp4|webm|ogg)$/i.test(mediaSrc));

                return (
                  <section key={post._id} className="exp-snap-slide">
                    <article className="exp-post-card">
                      {/* Author Header — Clickable Username & Avatar */}
                      <div className="exp-card-header">
                        <div
                          className="exp-author-link"
                          onClick={(e) => handleOpenUserProfile(e, postAuthor)}
                          title={`View @${username}'s profile`}
                        >
                          <img
                            src={avatarSrc}
                            alt={username}
                            className="exp-author-avatar"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = fallbackAvatar;
                            }}
                          />
                          <div className="exp-author-meta">
                            <span className="exp-author-name">{fullName}</span>
                            <span className="exp-author-username">
                              @{username}
                            </span>
                          </div>
                        </div>

                        <span className="exp-vis-badge">🌐 PUBLIC</span>
                      </div>

                      {/* Post Caption */}
                      {post.caption && (
                        <p className="exp-post-caption">{post.caption}</p>
                      )}

                      {/* Post Media */}
                      {mediaSrc && (
                        <div className="exp-post-media-wrap">
                          {isVideo ? (
                            <video
                              src={getMediaUrl(mediaSrc)}
                              controls
                              className="exp-post-media"
                            />
                          ) : (
                            <img
                              src={getMediaUrl(mediaSrc)}
                              alt=""
                              className="exp-post-media"
                              onError={(e) => {
                                e.currentTarget.parentElement.style.display =
                                  "none";
                              }}
                            />
                          )}
                        </div>
                      )}

                      {/* Footer Stats */}
                      <div className="exp-post-footer">
                        <span className="exp-post-views">
                          👁 {post.views || 0} views
                        </span>
                        <span className="exp-post-date">
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : ""}
                        </span>
                      </div>
                    </article>
                  </section>
                );
              })}
            </div>

            {/* Quick Up / Down Scroll Controls */}
            <div className="exp-nav-controls">
              <button
                type="button"
                className="exp-nav-btn"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                title="Previous post"
              >
                ▲
              </button>
              <button
                type="button"
                className="exp-nav-btn"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex >= posts.length - 1}
                title="Next post"
              >
                ▼
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;