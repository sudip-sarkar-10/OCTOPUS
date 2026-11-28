import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/sidebar.css'; // Adjust path if needed

const Sidebar = () => {
  const navigate = useNavigate();

  return (
    <div id="sidebarOuter">
      <div id="sidebarInner">
        <button onClick={() => navigate('/home')}>Home</button>
        <button onClick={() => navigate('/explore')}>Explore</button>
        <button onClick={() => navigate('/notification')}>Notification</button>
        <button onClick={() => navigate('/message')}>Message</button>
        <button onClick={() => navigate('/createpost')}>Create Post</button>
        <button onClick={() => navigate('/search')}>Search</button>
        <button onClick={() => navigate('/settings')}>Settings</button>
      </div>
    </div>
  );
};

export default Sidebar;