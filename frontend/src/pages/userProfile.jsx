import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/userprofile.css";
import { API_BASE_URL } from "../config";

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUserId = localStorage.getItem("userId");
  const isOwnProfile = currentUserId && currentUserId === userId;

  useEffect(() => {
    const fetchUserProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/users/profile/${userId}?viewerId=${currentUserId || ""}`
        );
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "User not found");
          return;
        }

        const fetchedUser = data.user;
        setProfileUser(fetchedUser);
        setPosts(Array.isArray(data.posts) ? data.posts : []);

        const followersList = Array.isArray(fetchedUser.followers)
          ? fetchedUser.followers
          : [];
        setFollowersCount(followersList.length);
        setIsFollowing(
          Boolean(
            currentUserId &&
              followersList.some((id) => id.toString() === currentUserId)
          )
        );
      } catch (err) {
        console.error("Fetch user profile error:", err);
        setError("Server error while loading profile.");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserProfile();
    }
  }, [userId, currentUserId]);

  const handleFollowToggle = async () => {
    if (!currentUserId || followLoading) return;
    setFollowLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/follow/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentUserId }),
      });

      const data = await res.json();
      if (res.ok) {
        setIsFollowing(data.isFollowing);
        setFollowersCount(data.followersCount);
      }
    } catch (err) {
      console.error("Follow toggle error:", err);
    } finally {
      setFollowLoading(false);
    }
  };

  const getMediaUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `${API_BASE_URL}${url}`;
  };

  if (loading) {
    return (
      <div className="userprofile-page">
        <p className="up-status">Loading profile...</p>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="userprofile-page">
        <div className="up-container">
          <p className="up-error">{error || "User not found"}</p>
          <button type="button" className="up-back-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>
      </div>
    );
  }

  const fullName =
    [profileUser.firstname, profileUser.lastname].filter(Boolean).join(" ") ||
    profileUser.username;

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    profileUser.username || "U"
  )}&background=FFD400&color=0B0B0B&bold=true`;

  const avatarSrc = profileUser.avatar ? getMediaUrl(profileUser.avatar) : fallbackAvatar;

  const totalViews = posts.reduce((sum, post) => sum + (post.views || 0), 0);
  const followingCount = Array.isArray(profileUser.following)
    ? profileUser.following.length
    : 0;

  return (
    <div className="userprofile-page">
      <div className="up-container">
        <button type="button" className="up-back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        {/* User Profile Header Card */}
        <section className="up-header-card">
          <img
            src={avatarSrc}
            alt={profileUser.username}
            className="up-avatar"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = fallbackAvatar;
            }}
          />

          <div className="up-info">
            <h2 className="up-fullname">{fullName}</h2>
            <p className="up-username">@{profileUser.username}</p>

            {profileUser.bio && <p className="up-bio">{profileUser.bio}</p>}

            <div className="up-stats">
              <span className="up-stat-box">
                <strong>{posts.length}</strong> POSTS
              </span>
              <span className="up-stat-box">
                <strong>{followersCount}</strong> FOLLOWERS
              </span>
              <span className="up-stat-box">
                <strong>{followingCount}</strong> FOLLOWING
              </span>
              <span className="up-stat-box">
                <strong>{totalViews}</strong> VIEWS
              </span>
            </div>
          </div>

          {isOwnProfile ? (
            <button
              type="button"
              className="up-msg-btn"
              onClick={() => navigate("/settings")}
            >
              EDIT PROFILE
            </button>
          ) : (
            <div className="up-action-btns">
              <button
                type="button"
                className={`up-follow-btn ${isFollowing ? "following" : ""}`}
                onClick={handleFollowToggle}
                disabled={followLoading}
              >
                {isFollowing ? "FOLLOWING ✓" : "+ FOLLOW"}
              </button>
              <button
                type="button"
                className="up-msg-btn"
                onClick={() => navigate("/message")}
              >
                MESSAGE
              </button>
            </div>
          )}
        </section>

        {/* User Posts Section */}
        <h3 className="up-section-title">
          POSTS BY @{profileUser.username.toUpperCase()}
        </h3>

        {posts.length === 0 ? (
          <p className="up-status">No posts yet.</p>
        ) : (
          <div className="up-posts-grid">
            {posts.map((post) => {
              const imageSrc = post.image || post.mediaUrl || post.fileUrl;
              const captionText = post.caption || post.content || post.text;

              return (
                <article key={post._id} className="up-post-card">
                  <span className="up-vis-badge">
                    {post.visibility === "private" ? "🔒 FRIENDS ONLY" : "🌐 PUBLIC"}
                  </span>

                  {captionText && <p className="up-post-caption">{captionText}</p>}

                  {imageSrc && (
                    <div className="up-post-media-wrap">
                      <img
                        src={getMediaUrl(imageSrc)}
                        alt="Post media"
                        className="up-post-media"
                      />
                    </div>
                  )}

                  <div className="up-post-footer">
                    <span className="up-post-views">👁 {post.views || 0} views</span>
                    <span className="up-post-date">
                      {post.createdAt
                        ? new Date(post.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : ""}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;