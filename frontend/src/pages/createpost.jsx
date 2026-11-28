import React, { useState } from 'react';
import '../styles/createpost.css';
import { API_BASE_URL } from "../config";

const Createpost = ({ currentUserId }) => {
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [visibility, setVisibility] = useState('public');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Get user ID from props or localStorage
  const userId = currentUserId || localStorage.getItem('userId');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId || userId === "undefined" || userId === "null") {
      setMessage('User session expired. Please log in again.');
      return;
    }

    if (!file && !caption.trim()) {
      setMessage('Please add a caption or select a file.');
      return;
    }

    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('caption', caption);
    formData.append('userId', userId);
    formData.append('visibility', visibility);
    if (file) {
      formData.append('media', file);
    }

    try {
      const res = await fetch('http://`${API_BASE_URL}/api/...`/api/posts/create', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Post created successfully!');
        setCaption('');
        setFile(null);
        setPreview(null);
        setVisibility('public');
      } else {
        setMessage(data.message || 'Failed to create post');
      }
    } catch (err) {
      console.error('Post upload error:', err);
      setMessage('Error connecting to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-container">
      <h2>Create Post</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows="3"
        />

        <div className="file-input-group">
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
          />
        </div>

        {preview && (
          <div className="preview-container">
            {file.type.startsWith('video/') ? (
              <video src={preview} controls width="100%" />
            ) : (
              <img src={preview} alt="Preview" width="100%" />
            )}
          </div>
        )}

        <div className="cp-visibility-group">
          <button
            type="button"
            className={`cp-vis-btn ${visibility === 'public' ? 'active' : ''}`}
            onClick={() => setVisibility('public')}
          >
            🌐 PUBLIC (ALL)
          </button>
          <button
            type="button"
            className={`cp-vis-btn ${visibility === 'private' ? 'active' : ''}`}
            onClick={() => setVisibility('private')}
          >
            🔒 PRIVATE (FRIENDS ONLY)
          </button>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Posting...' : 'Post'}
        </button>
      </form>

      {message && <p className="status-message">{message}</p>}
    </div>
  );
};

export default Createpost;