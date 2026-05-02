import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    token ? fetchUser() : setLoading(false);
  }, []);

  const fetchUser = async () => {
    try {
      const response = await api.get('/api/me/');
      setUser(response.data);
    } catch (error) { localStorage.clear(); }
    finally { setLoading(false); }
  };

  const login = async (username, password) => {
    try {
      const response = await api.post('/api/token/', { username, password });
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      await fetchUser();
      toast.success('Welcome back! 🎉');
      return true;
    } catch (error) {
      toast.error('Invalid credentials');
      return false;
    }
  };

  const register = async (userData) => {
    try {
      await api.post('/api/register/', userData);
      toast.success('Account created! Please login');
      return true;
    } catch (error) {
      toast.error('Registration failed');
      return false;
    }
  };

  const logout = () => { localStorage.clear(); setUser(null); toast.success('Logged out'); };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};