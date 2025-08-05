import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';

export const useSocket = (userId) => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const newSocket = io(SOCKET_URL);

    newSocket.on('connect', () => {
      newSocket.emit('join', userId); // 👈 join private room
    });

    setSocket(newSocket);
    return () => newSocket.disconnect();
  }, [userId]);

  return socket;
};
