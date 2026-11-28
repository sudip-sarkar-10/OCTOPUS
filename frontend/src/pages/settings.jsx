import React, { useState, useEffect } from 'react';
import '../styles/settings.css';
import { API_BASE_URL } from "../config";

const Settings = ({ currentUserId }) => {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const userId = currentUserId || localStorage.getItem('userId');

  // Fetch current user details once on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!userId) {
        setFetching(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/api/users/profile/${userId}?viewerId=${userId}`);
        const data = await res.json();

        if (res.ok) {
          const userData = data.user || data;
          setFirstname(userData.firstname || '');
          setLastname(userData.lastname || '');
          setUsername(userData.username || '');
          setBio(userData.bio || '');
          setAvatar(userData.avatar || '');
        }
      } catch (err) {
        console.error('Error fetching user profile:', err);
      } finally {
        setFetching(false);
      }
    };

    fetchUserProfile();
  }, [userId]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    const formData = new FormData();
    formData.append('firstname', firstname);
    formData.append('lastname', lastname);
    formData.append('username', username);
    formData.append('bio', bio);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/profile/${userId}`, {
        method: 'PUT',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setIsError(false);
        if (data.user?.avatar) {
          setAvatar(data.user.avatar);
          setAvatarFile(null);
          setAvatarPreview(null);
        }
        // Show popup window without re-fetching or reloading the page
        setShowSuccessModal(true);
      } else {
        setMessage(data.message || 'Failed to update profile.');
        setIsError(true);
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setMessage('Server error while saving changes.');
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const getAvatarSrc = () => {
    if (avatarPreview) return avatarPreview;
    if (avatar) {
      return avatar.startsWith('http') ? avatar : `${API_BASE_URL}${avatar}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      username || 'U'
    )}&background=FFD400&color=0B0B0B&bold=true`;
  };

  if (fetching) return <div className="settings-loading">Loading settings...</div>;

  return (
    <div className="settings-container">
      <h2>Edit Profile Settings</h2>

      <form onSubmit={handleSubmit} className="settings-form">
        {/* Avatar Upload Section */}
        <div className="avatar-section">
          <div className="avatar-wrapper">
            <img src={getAvatarSrc()} alt="Profile Avatar" className="avatar-preview" />
          </div>
          <label htmlFor="avatar-upload" className="change-avatar-btn">
            Change Profile Photo
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            style={{ display: 'none' }}
          />
        </div>

        {/* Name Fields */}
        <div className="form-row">
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
            />
          </div>
        </div>

        {/* Username */}
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        {/* Bio */}
        <div className="form-group">
          <label>Bio</label>
          <textarea
            rows="3"
            placeholder="Write a short bio..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        {/* Error Message Banner */}
        {isError && message && (
          <p className="status-msg error">{message}</p>
        )}

        <button type="submit" className="save-btn" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Success Popup Window */}
      {showSuccessModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowSuccessModal(false)}
        >
          <div
            className="modal-window"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-icon">✓</div>
            <h3>Changes Saved</h3>
            <p>Your changes are made successfully.</p>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setShowSuccessModal(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;