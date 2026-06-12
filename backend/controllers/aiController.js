import { generateAIWorkoutPlan, generateAIDietPlan } from '../services/aiService.js';
import Progress from '../models/Progress.js';
import User from '../models/User.js';

// Helper to calculate age from Date of Birth
const calculateAge = (dob) => {
  if (!dob) return 25; // Default age fallback
  const diffMs = Date.now() - new Date(dob).getTime();
  const ageDate = new Date(diffMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

// Helper to compile member metrics
const getMemberMetrics = async (memberId) => {
  const member = await User.findById(memberId);
  if (!member) throw new Error('Member not found');

  const latestProgress = await Progress.findOne({ member: memberId }).sort({ date: -1 });

  // Get goal from progress, else check memberships, or default to general fitness
  let goal = 'General Fitness';
  if (latestProgress && latestProgress.trainerNotes && latestProgress.trainerNotes.toLowerCase().includes('loss')) {
    goal = 'Weight Loss';
  } else if (latestProgress && latestProgress.trainerNotes && latestProgress.trainerNotes.toLowerCase().includes('gain')) {
    goal = 'Muscle Gain';
  }

  // Compile full set of metrics
  return {
    weight: latestProgress ? latestProgress.weight : 70, // kg fallback
    height: latestProgress ? latestProgress.height : 175, // cm fallback
    age: calculateAge(member.dob),
    gender: member.gender || 'Male',
    goal: latestProgress?.trainerNotes?.includes('Loss') ? 'Weight Loss' : 
          latestProgress?.trainerNotes?.includes('Gain') ? 'Muscle Gain' : 'General Fitness',
    hasProgressRecord: !!latestProgress,
  };
};

// @desc    Get AI recommended workout plan
// @route   GET /api/ai/workout/:memberId
// @access  Private
export const getAIWorkoutRecommendation = async (req, res) => {
  try {
    const memberId = req.params.memberId || req.user._id;

    // Permissions check
    if (req.user.role === 'member' && req.user._id.toString() !== memberId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const metrics = await getMemberMetrics(memberId);
    const recommendation = generateAIWorkoutPlan(metrics);

    res.json({
      success: true,
      recommendation,
      inputMetrics: metrics,
      message: metrics.hasProgressRecord 
        ? 'Successfully generated recommendation based on latest progress.' 
        : 'Generated recommendation using default metrics. Please log your progress for tailored results.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get AI recommended diet plan
// @route   GET /api/ai/diet/:memberId
// @access  Private
export const getAIDietRecommendation = async (req, res) => {
  try {
    const memberId = req.params.memberId || req.user._id;

    // Permissions check
    if (req.user.role === 'member' && req.user._id.toString() !== memberId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const metrics = await getMemberMetrics(memberId);
    const recommendation = generateAIDietPlan(metrics);

    res.json({
      success: true,
      recommendation,
      inputMetrics: metrics,
      message: metrics.hasProgressRecord 
        ? 'Successfully generated diet plan based on latest progress.' 
        : 'Generated recommendation using default metrics. Please log your progress for tailored results.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
