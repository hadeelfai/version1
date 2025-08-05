const Notification = require('../models/notificationModel');
const EmailService = require('./emailService');

class NotificationService {
  constructor() {
    this.io = null; // Will be set by socket initialization
  }

  // Set Socket.io instance
  setSocketIO(io) {
    this.io = io;
  }

  // Send notification to user
  async sendNotification(userId, notificationData) {
    try {
      // Save to database
      const notification = await Notification.create({
        user_id: userId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        action_url: notificationData.action_url
      });

      // Send real-time notification via Socket.io
      if (this.io) {
        this.io.to(`user_${userId}`).emit('notification', notification);
      }

      // Send email notification for important events
      if (this.shouldSendEmail(notificationData.type)) {
        await this.sendEmailNotification(userId, notificationData);
      }

      return notification;
    } catch (error) {
      console.error('Notification sending failed:', error);
    }
  }

  // Send bulk notifications
  async sendBulkNotifications(userIds, notificationData) {
    const promises = userIds.map(userId => 
      this.sendNotification(userId, notificationData)
    );

    return Promise.allSettled(promises);
  }

  // Mark notification as read
  async markAsRead(notificationId, userId) {
    return Notification.markAsRead(notificationId, userId);
  }

  // Mark all notifications as read
  async markAllAsRead(userId) {
    return Notification.markAllAsRead(userId);
  }

  // Get user notifications
  async getUserNotifications(userId, options = {}) {
    return Notification.findByUser(userId, options);
  }

  // Get unread count
  async getUnreadCount(userId) {
    return Notification.getUnreadCount(userId);
  }

  // Send email notification
  async sendEmailNotification(userId, notificationData) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.email) return;

      const emailData = {
        to: user.email,
        subject: notificationData.title,
        template: this.getEmailTemplate(notificationData.type),
        data: {
          user_name: user.full_name,
          message: notificationData.message,
          action_url: notificationData.action_url
        }
      };

      await EmailService.sendEmail(emailData);
    } catch (error) {
      console.error('Email notification failed:', error);
    }
  }

  // Check if email should be sent
  shouldSendEmail(type) {
    const emailTypes = [
      'booking_request',
      'booking_approved',
      'booking_rejected',
      'payment_received',
      'review_received'
    ];

    return emailTypes.includes(type);
  }

  // Get email template based on notification type
  getEmailTemplate(type) {
    const templates = {
      'booking_request': 'booking-request',
      'booking_approved': 'booking-approved',
      'booking_rejected': 'booking-rejected',
      'payment_received': 'payment-received',
      'review_received': 'review-received'
    };

    return templates[type] || 'general-notification';
  }

  // Send push notification (for mobile apps)
  async sendPushNotification(userId, notificationData) {
    // Implementation for push notifications
    // This would integrate with FCM or similar service
    try {
      // Get user's device tokens
      const deviceTokens = await UserDevice.findByUser(userId);
      
      if (deviceTokens.length === 0) return;

      // Send via FCM or similar service
      // Implementation depends on chosen push notification service
      
    } catch (error) {
      console.error('Push notification failed:', error);
    }
  }
}

module.exports = new NotificationService();