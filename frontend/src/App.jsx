import React, { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { FiPlus, FiList, FiLogOut, FiHome, FiUser } from "react-icons/fi";
import LoginSignup from './pages/LoginSignup.jsx';
import CreatePoll from './pages/CreatePoll.jsx';
import PollList from './pages/PollList.jsx';
import PollVote from './pages/PollVote.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Footer from './components/Footer.jsx';
import { setAuthToken } from './api';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('jwt');
  return token ? children : <Navigate to="/" replace />;
};

function AppShell() {
  const [token, setToken] = useState(localStorage.getItem('jwt') || '');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')||'null'); } catch { return null; }
  });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Initialize socket connection
  const socket = useMemo(() => io(API_BASE, { 
    autoConnect: false,
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  }), []);

  // Set up socket connection and auth
  useEffect(() => {
    const token = localStorage.getItem('jwt');
    if (token) {
      setAuthToken(token);
      socket.auth = { token };
      socket.connect();
    }
    setIsLoading(false);
    
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  // Handle authentication state changes
  const handleAuth = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    setAuthToken(newToken);
    localStorage.setItem('jwt', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    
    // Update socket auth
    socket.auth = { token: newToken };
    if (!socket.connected) {
      socket.connect();
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt');
    localStorage.removeItem('user');
    setAuthToken(null);
    setToken('');
    setUser(null);
    socket.disconnect();
    navigate('/');
  };

  return (
    <div className="app-container">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center text-xl font-bold text-primary">
            <svg className="w-6 h-6 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18 6L4 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18 10V6H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 6H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            QuickPolls
          </Link>
          
          <nav className="flex items-center space-x-2">
            {user ? (
              <>
                <Link to="/" className="btn btn-outline btn-sm md:btn-md">
                  <FiHome className="icon" /> <span className="hidden sm:inline">Home</span>
                </Link>
                <Link to="/create" className="btn btn-primary btn-sm md:btn-md">
                  <FiPlus className="icon" /> <span className="hidden sm:inline">Create Poll</span>
                </Link>
                <div className="relative group">
                  <button className="btn btn-outline btn-sm md:btn-md flex items-center">
                    <FiUser className="icon" />
                    <span className="ml-1 hidden sm:inline">{user?.name?.split(' ')[0] || 'Account'}</span>
                  </button>
                  <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg py-1 z-10 hidden group-hover:block">
                    <Link to="/polls" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <FiList className="inline mr-2" /> My Polls
                    </Link>
                    <button 
                      onClick={logout} 
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <FiLogOut className="inline mr-2" /> Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <Link to="/" className="btn btn-primary btn-sm md:btn-md">
                Login / Signup
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="min-h-[calc(100vh-64px)] bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Routes>
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/poll/:id" element={<PollVote socket={socket} />} />
              
              {/* Protected Routes */}
              <Route path="/" element={
                user ? <Navigate to="/polls" replace /> : <LoginSignup onAuth={handleAuth} />
              } />
              
              <Route path="/polls" element={
                <ProtectedRoute>
                  <PollList socket={socket} />
                </ProtectedRoute>
              } />
              
              <Route path="/create" element={
                <ProtectedRoute>
                  <CreatePoll socket={socket} />
                </ProtectedRoute>
              } />
              
              {/* Catch all other routes */}
              <Route path="*" element={
                user ? <Navigate to="/polls" replace /> : <Navigate to="/" replace />
              } />
            </Routes>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
