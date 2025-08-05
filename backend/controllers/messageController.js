const Message = require('../models/messageModel');
const Booking = require('../models/bookingModel');

class MessageController {
  // Get messages for a booking
  async getMessages(req, res) {
    try {
      const { booking_id } = req.params;
      const { page = 1, limit = 50 } = req.query;
      
      // Verify user is part of this booking
      const booking = await Booking.findById(booking_id);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      if (booking.renter_id !== req.userId && booking.owner_id !== req.userId) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const messages = await Message.findByBooking(booking_id, {
        page: parseInt(page),
        limit: parseInt(limit)
      });

      // Mark messages as read
      await Message.markAsRead(booking_id, req.userId);

      res.json({ messages });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Send a message
  async sendMessage(req, res) {
    try {
      const { booking_id, content, message_type = 'text' } = req.body;
      
      const booking = await Booking.findById(booking_id);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      if (booking.renter_id !== req.userId && booking.owner_id !== req.userId) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const receiver_id = booking.renter_id === req.userId ? 
                         booking.owner_id : booking.renter_id;

      const message = await Message.create({
        sender_id: req.userId,
        receiver_id,
        booking_id,
        content,
        message_type
      });

      res.status(201).json({
        message: 'Message sent successfully',
        data: message
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

module.exports = new MessageController();