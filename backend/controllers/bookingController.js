import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Book a training session
// @route   POST /api/bookings
// @access  Private/Member
export const createBooking = async (req, res) => {
  try {
    const { trainerId, sessionType, dateTime, duration, notes } = req.body;
    const memberId = req.user._id;

    // Verify trainer exists and is actually a trainer
    const trainer = await User.findById(trainerId);
    if (!trainer || trainer.role !== 'trainer') {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    const booking = await Booking.create({
      member: memberId,
      trainer: trainerId,
      sessionType,
      dateTime,
      duration: duration || 60,
      notes,
    });

    // Notify trainer
    await Notification.create({
      user: trainerId,
      title: 'New Session Booked!',
      message: `Member ${req.user.name} booked a ${sessionType} session for ${new Date(dateTime).toLocaleString()}.`,
      type: 'Info',
    });

    // Notify member
    await Notification.create({
      user: memberId,
      title: 'Session Scheduled',
      message: `Your session for ${new Date(dateTime).toLocaleString()} is successfully booked.`,
      type: 'Success',
    });

    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings (Admin/Trainer)
// @route   GET /api/bookings
// @access  Private (Admin or Trainer)
export const getBookings = async (req, res) => {
  try {
    let query = {};

    // If Trainer, only show bookings assigned to them
    if (req.user.role === 'trainer') {
      query = { trainer: req.user._id };
    }

    const bookings = await Booking.find(query)
      .populate('member', 'name email phone profilePicture')
      .populate('trainer', 'name email phone')
      .sort({ dateTime: 1 }); // Sorted chronological

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my bookings (Member only)
// @route   GET /api/bookings/my
// @access  Private/Member
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ member: req.user._id })
      .populate('trainer', 'name email phone')
      .sort({ dateTime: 1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking status (Complete / Cancel)
// @route   PUT /api/bookings/:id/status
// @access  Private
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'Scheduled', 'Completed', 'Cancelled'
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Authorization checks
    // Members can cancel their own bookings.
    // Trainers and Admins can complete or cancel bookings.
    if (req.user.role === 'member') {
      if (booking.member.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to change this booking' });
      }
      if (status !== 'Cancelled') {
        return res.status(400).json({ success: false, message: 'Members can only cancel bookings' });
      }
    } else if (req.user.role === 'trainer') {
      if (booking.trainer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to change this booking' });
      }
    }

    booking.status = status;
    await booking.save();

    // Send notification
    const recipient = req.user.role === 'member' ? booking.trainer : booking.member;
    const modifierName = req.user.name;

    await Notification.create({
      user: recipient,
      title: `Booking ${status}`,
      message: `The booking for ${new Date(booking.dateTime).toLocaleString()} has been marked as ${status} by ${modifierName}.`,
      type: status === 'Completed' ? 'Success' : 'Warning',
    });

    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
