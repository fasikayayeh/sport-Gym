import Progress from '../models/Progress.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Add a new progress log
// @route   POST /api/progress
// @access  Private (Member or Trainer)
export const addProgressLog = async (req, res) => {
  try {
    const { memberId, weight, height, bodyFat, muscleMass, trainerNotes } = req.body;
    
    // Determine target member ID
    const targetMemberId = req.user.role === 'member' ? req.user._id : memberId;

    if (!targetMemberId) {
      return res.status(400).json({ success: false, message: 'Please specify member ID' });
    }

    // Verify member exists
    const member = await User.findById(targetMemberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    // Calculate BMI: weight (kg) / height (m)^2
    const heightInM = height / 100;
    const bmi = parseFloat((weight / (heightInM * heightInM)).toFixed(1));

    // Handle photo if uploaded
    let progressPhoto = '';
    if (req.file) {
      progressPhoto = `/uploads/${req.file.filename}`;
    }

    const log = await Progress.create({
      member: targetMemberId,
      weight,
      height,
      bmi,
      bodyFat: bodyFat || null,
      muscleMass: muscleMass || null,
      trainerNotes: trainerNotes || '',
      progressPhoto,
    });

    // Notify member if updated by trainer
    if (req.user.role === 'trainer') {
      await Notification.create({
        user: targetMemberId,
        title: 'New Progress Entry!',
        message: `Your trainer ${req.user.name} logged a new progress check for you. BMI: ${bmi}`,
        type: 'Success',
      });
    }

    res.status(201).json({ success: true, log });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get progress logs for a member
// @route   GET /api/progress/member/:memberId
// @access  Private
export const getMemberProgressLogs = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Verify permission
    if (req.user.role === 'member' && req.user._id.toString() !== memberId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view progress charts' });
    }

    const logs = await Progress.find({ member: memberId }).sort({ date: 1 }); // Sorted oldest to newest for charts!
    res.json({ success: true, count: logs.length, progress: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my progress logs (Member only)
// @route   GET /api/progress/my
// @access  Private/Member
export const getMyProgressLogs = async (req, res) => {
  try {
    const logs = await Progress.find({ member: req.user._id }).sort({ date: 1 }); // Sorted oldest to newest for charts
    res.json({ success: true, count: logs.length, progress: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
