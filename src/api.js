import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
});

// Gắn token tự động nếu có
API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const signup           = data  => API.post('/signup', data);
export const login            = data  => API.post('/login', data);
export const profile          = ()    => API.get('/profile');
export const getMarketSummary = ()    => API.get('/market-summary');

// period: '1d' (intraday hourly), '1m' (30-day daily), '3m' (90-day daily)
export const getHistory       = (symbol, period = '1m') =>
  API.get('/history', { params: { symbol, period }});

export const getNews          = (symbol, source='newsapi', limit=10) =>
  API.get('/news', { params: { symbol, source, limit }});

export const getSymbols       = (q = '') =>
  API.get('/symbols', { params: { q }});

export const addSymbol        = code =>
  API.post('/symbols', { code });
export const getQuote = symbol => API.get('/quote', { params:{ symbol } });

