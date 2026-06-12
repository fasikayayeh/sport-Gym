import WorkoutPlan from '../models/WorkoutPlan.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Create a new workout plan
// @route   POST /api/workouts
// @access  Private/Trainer
export const createWorkoutPlan = async (req, res) => {
  try {
    const { memberId, exercises, notes } = req.body;
    const trainerId = req.user._id;

    // Verify member exists
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const plan = await WorkoutPlan.create({
      member: memberId,
      trainer: trainerId,
      exercises,
      notes,
    });

    // Notify member
    await Notification.create({
      user: memberId,
      title: 'New Workout Plan!',
      message: `Your trainer, ${req.user.name}, has updated your workout routine. Click to view details.`,
      type: 'Info',
    });

    res.status(201).json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get workout plans for a member
// @route   GET /api/workouts/member/:memberId
// @access  Private
export const getMemberWorkoutPlans = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Verify permission (Admin, Trainer, or the Member themselves)
    if (req.user.role === 'member' && req.user._id.toString() !== memberId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this workout plan' });
    }

    const plans = await WorkoutPlan.find({ member: memberId })
      .populate('trainer', 'name email')
      .sort({ date: -1 });

    res.json({ success: true, count: plans.length, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my workout plans (Member only)
// @route   GET /api/workouts/my
// @access  Private/Member
export const getMyWorkoutPlans = async (req, res) => {
  try {
    const plans = await WorkoutPlan.find({ member: req.user._id })
      .populate('trainer', 'name email')
      .sort({ date: -1 });

    res.json({ success: true, count: plans.length, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a workout plan
// @route   DELETE /api/workouts/:id
// @access  Private/Trainer
export const deleteWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ success: false, message: 'Workout plan not found' });
    }

    // Only trainer who created the plan can delete it (or Admin)
    if (req.user.role !== 'admin' && plan.trainer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this plan' });
    }

    await plan.deleteOne();
    res.json({ success: true, message: 'Workout plan removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
