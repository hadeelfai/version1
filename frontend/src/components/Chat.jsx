import React, { useEffect, useState } from 'react';
import { useSocket } from '../hooks/useSocket';

const Chat = ({ userId, receiverId }) => {
  const socket = useSocket(userId);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!socket) return;

    socket.on('privateMessage', ({ senderId, message }) => {
      setMessages((prev) => [...prev, { senderId, message }]);
    });

    return () => socket.off('privateMessage');
  }, [socket]);

  const sendMessage = () => {
    if (socket && message.trim()) {
      socket.emit('privateMessage', { senderId: userId, receiverId, message });
      setMessages((prev) => [...prev, { senderId: userId, message }]);
      setMessage('');
    }
  };

  return (
    <div className="p-4 border rounded shadow w-96">
      <h2 className="text-xl font-bold mb-2">Private Chat</h2>
      <div className="h-48 overflow-y-auto border p-2 mb-2 bg-white">
        {messages.map((msg, i) => (
          <p key={i} className={`text-sm ${msg.senderId === userId ? 'text-blue-500' : 'text-green-500'}`}>
            {msg.senderId === userId ? 'You' : 'Them'}: {msg.message}
          </p>
        ))}
      </div>
      <input
        className="border p-1 w-full mb-2"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <button className="bg-blue-500 text-white px-4 py-1 rounded" onClick={sendMessage}>
        Send
      </button>
    </div>
  );
};

export default Chat;
