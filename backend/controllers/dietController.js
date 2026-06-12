import DietPlan from '../models/DietPlan.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Create a new diet plan
// @route   POST /api/diets
// @access  Private/Trainer
export const createDietPlan = async (req, res) => {
  try {
    const { memberId, breakfast, lunch, dinner, snacks, calories, protein, carbs, fat } = req.body;
    const trainerId = req.user._id;

    // Verify member exists
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const plan = await DietPlan.create({
      member: memberId,
      trainer: trainerId,
      breakfast,
      lunch,
      dinner,
      snacks,
      calories,
      protein,
      carbs,
      fat,
    });

    // Notify member
    await Notification.create({
      user: memberId,
      title: 'New Diet Plan!',
      message: `Your trainer, ${req.user.name}, has updated your nutrition plan. Click to view details.`,
      type: 'Info',
    });

    res.status(201).json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get diet plans for a member
// @route   GET /api/diets/member/:memberId
// @access  Private
export const getMemberDietPlans = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Verify permission (Admin, Trainer, or the Member themselves)
    if (req.user.role === 'member' && req.user._id.toString() !== memberId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this diet plan' });
    }

    const plans = await DietPlan.find({ member: memberId })
      .populate('trainer', 'name email')
      .sort({ date: -1 });

    res.json({ success: true, count: plans.length, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my diet plans (Member only)
// @route   GET /api/diets/my
// @access  Private/Member
export const getMyDietPlans = async (req, res) => {
  try {
    const plans = await DietPlan.find({ member: req.user._id })
      .populate('trainer', 'name email')
      .sort({ date: -1 });

    res.json({ success: true, count: plans.length, plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a diet plan
// @route   DELETE /api/diets/:id
// @access  Private/Trainer
export const deleteDietPlan = async (req, res) => {
  try {
    const plan = await DietPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ success: false, message: 'Diet plan not found' });
    }

    // Only trainer who created the plan can delete it (or Admin)
    if (req.user.role !== 'admin' && plan.trainer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this plan' });
    }

    await plan.deleteOne();
    res.json({ success: true, message: 'Diet plan removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
