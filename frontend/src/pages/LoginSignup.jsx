import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiArrowRight, FiLogIn, FiUserPlus, FiAlertCircle } from 'react-icons/fi';
import { api } from '../api';

export default function LoginSignup({ onAuth }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, message: '' });

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('jwt');
    if (token) {
      navigate('/polls');
    }
  }, [navigate]);

  // Check password strength
  const checkPasswordStrength = (password) => {
    let score = 0;
    let message = '';
    
    if (password.length >= 8) score++;
    if (password.match(/[a-z]+/)) score++;
    if (password.match(/[A-Z]+/)) score++;
    if (password.match(/[0-9]+/)) score++;
    if (password.match(/[!@#$%^&*(),.?":{}|<>]+/)) score++;

    if (password.length === 0) {
      message = '';
    } else if (score <= 2) {
      message = 'Weak password';
    } else if (score <= 3) {
      message = 'Moderate password';
    } else {
      message = 'Strong password';
    }

    setPasswordStrength({ score, message });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (name === 'password') {
      checkPasswordStrength(value);
    }
  };

  const validateForm = () => {
    if (!form.email || !form.password) {
      setError('Please fill in all required fields');
      return false;
    }
    
    if (mode === 'signup' && !form.name) {
      setError('Please enter your name');
      return false;
    }
    
    if (mode === 'signup' && form.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/signup';
      const payload = mode === 'login' 
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      
      const { data, error } = await api.post(path, payload);
      
      if (error) {
        throw new Error(error.message || 'Authentication failed');
      }
      
      if (data && data.token && data.user) {
        onAuth(data.token, data.user);
        navigate('/polls');
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light to-white">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <svg className="w-12 h-12 mr-3 text-primary" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18 6L4 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18 10V6H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 6H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <h1 className="text-4xl font-bold text-gray-900">QuickPolls</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create interactive polls, get real-time results, and engage your audience instantly.
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <div className="card auth-card">
            <div className="auth-header">
              <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
              <p>{mode === 'login' ? 'Sign in to your account' : 'Get started with QuickPolls'}</p>
            </div>

            {error && (
              <div className="alert alert-error">
                <FiAlertCircle className="mr-2" />
                {error}
              </div>
            )}

            <form onSubmit={submit} className="auth-form">
          {mode === 'signup' && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <div className="input-with-icon">
                <FiUser className="input-icon" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handleInputChange}
                  className={`form-input ${error && !form.name ? 'border-red-500' : ''}`}
                  disabled={isLoading}
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleInputChange}
                className={`form-input ${error && !form.email ? 'border-red-500' : ''}`}
                disabled={isLoading}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="flex justify-between">
              <label htmlFor="password">Password</label>
              {mode === 'login' && (
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <div className="relative w-full">
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder={mode === 'login' ? 'Enter your password' : 'Create a password'}
                  value={form.password}
                  onChange={handleInputChange}
                  className={`form-input w-full ${error && !form.password ? 'border-red-500' : ''}`}
                  disabled={isLoading}
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                {mode === 'signup' && passwordStrength.message && (
                  <div className="mt-1 text-xs text-gray-500">
                    <div className="flex items-center">
                      <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${passwordStrength.score <= 2 ? 'bg-red-500' : passwordStrength.score <= 3 ? 'bg-yellow-500' : 'bg-green-500'}`}
                          style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                        ></div>
                      </div>
                      <span className="ml-2 text-xs">{passwordStrength.message}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {mode === 'signup' && (
              <p className="text-xs text-gray-500 mt-1">Use 6 or more characters</p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full mt-6 flex items-center justify-center"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {mode === 'login' ? 'Signing in...' : 'Creating account...'}
              </>
            ) : mode === 'login' ? (
              <>
                <FiLogIn className="mr-2" /> Sign In
              </>
            ) : (
              <>
                <FiUserPlus className="mr-2" /> Create Account
              </>
            )}
            </button>
            </form>

            <div className="auth-footer">
              <p className="text-center text-gray-600">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
                <button 
                  type="button" 
                  className="text-primary font-medium hover:underline ml-1"
                  onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                >
                  {mode === 'login' ? 'Sign up' : 'Login'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
