// src/services/socket.js
import { io } from 'socket.io-client';

const URL = process.env.REACT_APP_WS_URL || 'http://localhost:3000';
const socket = io(URL, {
  transports: ['websocket'], 
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

export default socket;
