import Attendance from '../models/Attendance.js';
import User from '../models/User.js';
import Membership from '../models/Membership.js';
import Notification from '../models/Notification.js';

// @desc    Scan QR Code to Check In or Check Out
// @route   POST /api/attendance/scan
// @access  Private (Admin or Reception)
export const scanAttendance = async (req, res) => {
  try {
    const { memberId } = req.body;

    // Verify member exists
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Invalid member ID' });
    }

    if (member.status === 'inactive') {
      return res.status(400).json({ success: false, message: 'Member account is deactivated' });
    }

    // Verify active membership
    const activeMembership = await Membership.findOne({
      member: memberId,
      status: 'Active',
      endDate: { $gte: new Date() },
    });

    if (!activeMembership) {
      return res.status(400).json({
        success: false,
        message: 'Access Denied: Member does not have an active subscription package',
      });
    }

    // Check if member already checked in today (and hasn't checked out yet)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const activeAttendance = await Attendance.findOne({
      member: memberId,
      checkInTime: { $gte: todayStart, $lte: todayEnd },
      checkOutTime: { $exists: false },
    });

    if (activeAttendance) {
      // Check Out
      activeAttendance.checkOutTime = new Date();
      await activeAttendance.save();

      // Notify member
      await Notification.create({
        user: memberId,
        title: 'Check Out Success',
        message: `You successfully checked out at ${activeAttendance.checkOutTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Have a great day!`,
        type: 'Info',
      });

      return res.json({
        success: true,
        type: 'check-out',
        message: `Successfully Checked Out ${member.name}`,
        attendance: activeAttendance,
      });
    } else {
      // Check In
      const attendance = await Attendance.create({
        member: memberId,
        checkInTime: new Date(),
        date: todayStart,
      });

      // Notify member
      await Notification.create({
        user: memberId,
        title: 'Check In Success',
        message: `Welcome! Checked in successfully at ${attendance.checkInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
        type: 'Success',
      });

      return res.status(201).json({
        success: true,
        type: 'check-in',
        message: `Successfully Checked In ${member.name}`,
        attendance,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all attendance logs (Admin/Trainer)
// @route   GET /api/attendance
// @access  Private (Admin or Trainer)
export const getAllAttendance = async (req, res) => {
  try {
    const logs = await Attendance.find()
      .populate('member', 'name email phone profilePicture')
      .sort({ checkInTime: -1 });

    res.json({ success: true, count: logs.length, attendance: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get member's own attendance logs
// @route   GET /api/attendance/my
// @access  Private (Member)
export const getMyAttendance = async (req, res) => {
  try {
    const logs = await Attendance.find({ member: req.user._id }).sort({ checkInTime: -1 });
    res.json({ success: true, count: logs.length, attendance: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
