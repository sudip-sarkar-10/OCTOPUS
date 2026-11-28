import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/home.css';
import { API_BASE_URL } from "../config";

const API_BASE = 'http://`${API_BASE_URL}/api/...`';

const Home = ({ currentUserId }) => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Retrieves logged-in user ID from props or localStorage
  const userId = currentUserId || localStorage.getItem('userId');

  const getFallbackAvatar = (user) => {
    const label = user?.username || user?.firstname || 'U';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      label
    )}&background=FFD400&color=0B0B0B&bold=true`;
  };

  const getMediaUrl = (url) => {
    if (!url) return '';
    const normalized = url.replace(/\\/g, '/');
    if (normalized.startsWith('http')) return normalized;
    return normalized.startsWith('/')
      ? `${API_BASE}${normalized}`
      : `${API_BASE}/${normalized}`;
  };

  const getAvatarSrc = (user) => {
    if (!user?.avatar) return getFallbackAvatar(user);
    return getMediaUrl(user.avatar);
  };

  const handleOpenUserProfile = (e, postUser) => {
    e.stopPropagation();
    const targetUserId = postUser?._id || postUser;
    if (targetUserId) {
      navigate(`/profile/${targetUserId}`);
    }
  };

  useEffect(() => {
    const fetchFeed = async () => {
      if (!userId) {
        setError('User ID not found. Please log in.');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/posts/feed/${userId}`);

        if (!res.ok) {
          throw new Error('Failed to load home feed');
        }

        const data = await res.json();
        setPosts(data);
      } catch (err) {
        console.error('Error fetching home feed:', err);
        setError('Could not load posts. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeed();
  }, [userId]);

  // Handler to increment view count when a post media is played/viewed
  const handleViewPost = async (postId) => {
    try {
      await fetch(`${API_BASE}/api/posts/view/${postId}`, {
        method: 'PUT',
      });

      // Update view count in state
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === postId ? { ...post, views: (post.views || 0) + 1 } : post
        )
      );
    } catch (err) {
      console.error('Error updating view count:', err);
    }
  };

  if (loading) return <div className="feed-status">Loading feed...</div>;
  if (error) return <div className="feed-status error">{error}</div>;

  return (
    <div className="home-container">
      <div className="feed-wrapper">
        {posts.length === 0 ? (
          <p className="no-posts">No posts available. Follow users or create a post!</p>
        ) : (
          posts.map((post) => {
            const postAuthor = post.user || {};

            return (
              <article key={post._id} className="post-card">
                {/* Post Header — Clickable Avatar & Username */}
                <div
                  className="post-header"
                  onClick={(e) => handleOpenUserProfile(e, postAuthor)}
                  style={{ cursor: 'pointer' }}
                  title={`View @${postAuthor.username || 'user'}'s profile`}
                >
                  <img
                    src={getAvatarSrc(postAuthor)}
                    alt={postAuthor.username || 'User'}
                    className="user-avatar"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getFallbackAvatar(postAuthor);
                    }}
                  />
                  <div className="user-details">
                    <h4>
                      {postAuthor.firstname} {postAuthor.lastname}
                    </h4>
                    <span className="username">@{postAuthor.username}</span>
                  </div>
                </div>

                {/* Caption */}
                {post.caption && <p className="post-caption">{post.caption}</p>}

                {/* Media Content */}
                {post.mediaUrl && (
                  <div className="post-media">
                    {post.mediaType === 'video' ? (
                      <video
                        src={getMediaUrl(post.mediaUrl)}
                        controls
                        onPlay={() => handleViewPost(post._id)}
                      />
                    ) : (
                      <img
                        src={getMediaUrl(post.mediaUrl)}
                        alt="Post content"
                        onClick={() => handleViewPost(post._id)}
                      />
                    )}
                  </div>
                )}

                {/* Post Footer */}
                <div className="post-footer">
                  <div className="views-count">
                    👁️ <span>{post.views || 0} views</span>
                  </div>
                  <span className="post-date">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Home;