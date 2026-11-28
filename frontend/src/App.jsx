import React, { useState } from "react";
import { createBrowserRouter, RouterProvider, Outlet, Navigate } from "react-router-dom";
import Signup from "./pages/signup";
import Login from "./pages/login";

import Home from "./pages/home";
import Message from "./pages/message";
import Createpost from "./pages/createpost";
import Explore from "./pages/explore";
import Notification from "./pages/notification";
import Search from "./pages/search";
import Settings from "./pages/settings";
import Sidebar from "./components/sidebar";
import Topbar from "./components/topbar";
import UserProfile from "./pages/userProfile";

import './App.css';

// Layout wrapper with Sidebar
const Layout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0b0b0b' }}>
      <Topbar />
      <Sidebar />
      <main
        style={{
          flex: 1,
          marginLeft: '220px',
          marginTop: '68px',
          minHeight: 'calc(100vh - 68px)',
          boxSizing: 'border-box',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
};


// Protected Route component (Fixes ReferenceError)
const ProtectedRoute = ({ isLoggedIn }) => {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return <Layout />;
};

const App = () => {
  // Read token from localStorage so state persists across page reloads
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem("token");
  });

  const router = createBrowserRouter([
    {
      path: '/',
      element: <ProtectedRoute isLoggedIn={isLoggedIn} />,
      children: [
        { path: '/', element: <Navigate to="/home" replace /> },
        { path: '/home', element: <Home /> },
        { path: '/explore', element: <Explore /> },
        { path: '/notification', element: <Notification /> },
        { path: '/message', element: <Message /> },
        { path: '/createpost', element: <Createpost /> },
        { path: '/search', element: <Search /> },
        { path: '/settings', element: <Settings /> },
        { path: '/profile/:userId', element: <UserProfile /> },
      ],
    },
    {
      path: '/login',
      element: isLoggedIn ? <Navigate to="/home" replace /> : <Login setIsLoggedIn={setIsLoggedIn} />,
    },
    {
      path: '/signup',
      element: isLoggedIn ? <Navigate to="/home" replace /> : <Signup />,
    },
    {
      path: '*',
      element: <Navigate to={isLoggedIn ? "/home" : "/login"} replace />,
    }
  ]);

  return <RouterProvider router={router} />;
};

export default App;