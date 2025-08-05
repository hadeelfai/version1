module.exports = (io) => {
  const MessageService = require('../services/messageService');
  const NotificationService = require('../services/notificationService');
  
  MessageService.setSocketIO(io);
  NotificationService.setSocketIO(io);

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('authenticate', (token) => {
      try {
        const { verifyToken } = require('../utils/jwt');
        const decoded = verifyToken(token);
        socket.join(`user_${decoded.userId}`);
        console.log(`User ${decoded.userId} connected`);
      } catch (error) {
        console.error('Socket auth failed:', error);
      }
    });

    socket.on('join_booking', (bookingId) => {
      socket.join(`booking_${bookingId}`);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};