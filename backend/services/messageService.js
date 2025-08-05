const Message = require('../models/messageModel');
const NotificationService = require('./notificationService');
const Booking = require('../models/bookingModel');

class MessageService {
  constructor() {
    this.io = null;
  }

  // Set Socket.io instance
  setSocketIO(io) {
    this.io = io;
  }

  // Send message
  async sendMessage(messageData) {
    try {
      // Create message in database
      const message = await Message.create(messageData);

      // Get booking details for notification
      const booking = await Booking.findById(messageData.booking_id);
      
      // Send push notification to receiver
      await NotificationService.sendNotification(messageData.receiver_id, {
        title: 'New Message',
        message: `You have a new message regarding ${booking.product_title}`,
        type: 'new_message',
        action_url: `/bookings/${messageData.booking_id}/messages`
      });

      // Get message with sender details
      const messageWithDetails = await Message.findByIdWithDetails(message.id);

      // Send real-time message via Socket.io
      if (this.io) {
        this.io.to(`user_${messageData.receiver_id}`).emit('new_message', messageWithDetails);
        this.io.to(`booking_${messageData.booking_id}`).emit('new_message', messageWithDetails);
      }

      return messageWithDetails;
    } catch (error) {
      throw new Error(`Failed to send message: ${error.message}`);
    }
  }

  // Get conversation history
  async getConversation(bookingId, userId, options = {}) {
    try {
      // Verify user has access to this booking's messages
      const booking = await Booking.findById(bookingId);
      if (!booking || (booking.renter_id !== userId && booking.owner_id !== userId)) {
        throw new Error('Not authorized to view this conversation');
      }

      // Get messages
      const messages = await Message.findByBooking(bookingId, options);

      // Mark messages as read
      if (options.markAsRead !== false) {
        await Message.markAsRead(bookingId, userId);
      }

      return messages;
    } catch (error) {
      throw new Error(`Failed to get conversation: ${error.message}`);
    }
  }

  // Get user conversations list
  async getUserConversations(userId) {
    try {
      const conversations = await Message.getConversations(userId);
      
      // Add unread counts
      for (const conv of conversations) {
        conv.unread_count = await Message.getUnreadCount(userId, conv.booking_id);
      }

      return conversations;
    } catch (error) {
      throw new Error(`Failed to get user conversations: ${error.message}`);
    }
  }

  // Mark messages as read
  async markMessagesAsRead(bookingId, userId) {
    try {
      await Message.markAsRead(bookingId, userId);
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to mark messages as read: ${error.message}`);
    }
  }

  // Get unread message count for user
  async getUnreadMessageCount(userId) {
    try {
      return await Message.getUnreadCount(userId);
    } catch (error) {
      throw new Error(`Failed to get unread count: ${error.message}`);
    }
  }
}

module.exports = new MessageService();