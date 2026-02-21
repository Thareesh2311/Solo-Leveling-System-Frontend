import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// In production, point directly to your Render backend URL
// In dev, leave empty so Vite's proxy handles /api/* requests
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sl_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchPlayer();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchPlayer = async () => {
    try {
      const { data } = await axios.get('/api/player/me');
      setPlayer(data);
    } catch {
      localStorage.removeItem('sl_token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password });
    localStorage.setItem('sl_token', data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setPlayer(data.player);
    return data;
  };

  const register = async (username, email, password) => {
    const { data } = await axios.post('/api/auth/register', { username, email, password });
    localStorage.setItem('sl_token', data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setPlayer(data.player);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('sl_token');
    delete axios.defaults.headers.common['Authorization'];
    setPlayer(null);
  };

  const refreshPlayer = () => fetchPlayer();

  return (
    <AuthContext.Provider value={{ player, setPlayer, loading, login, register, logout, refreshPlayer }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
