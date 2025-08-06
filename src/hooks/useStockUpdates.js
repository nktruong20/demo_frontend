// src/hooks/useStockUpdates.js
import { useEffect, useState } from 'react';
import socket from '../socket';

export default function useStockUpdates() {
  const [realtime,  setRealtime]  = useState({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('stock_update', data => {
      setRealtime(prev => ({ ...prev, [data.symbol]: data }));
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('stock_update');
    };
  }, []);

  return { realtime, connected };
}
