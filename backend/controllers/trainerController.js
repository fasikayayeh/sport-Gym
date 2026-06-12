import User from '../models/User.js';
import Trainer from '../models/Trainer.js';

// @desc    Get all trainers
// @route   GET /api/trainers
// @access  Private
export const getTrainers = async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer', status: 'active' }).sort({ name: 1 });
    
    // Enrich with Trainer profiles
    const enrichedTrainers = await Promise.all(
      trainers.map(async (trainer) => {
        const profile = await Trainer.findOne({ user: trainer._id });
        return {
          _id: trainer._id,
          name: trainer.name,
          email: trainer.email,
          phone: trainer.phone,
          gender: trainer.gender,
          profilePicture: trainer.profilePicture,
          specialties: profile ? profile.specialties : [],
          bio: profile ? profile.bio : '',
          experienceYears: profile ? profile.experienceYears : 0,
          rating: profile ? profile.rating : 5.0,
          availability: profile ? profile.availability : [],
        };
      })
    );

    res.json({ success: true, count: enrichedTrainers.length, trainers: enrichedTrainers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get members assigned to the logged-in trainer
// @route   GET /api/trainers/members
// @access  Private/Trainer
export const getAssignedMembers = async (req, res) => {
  try {
    const trainerId = req.user._id;

    // Find all users who are members and have this trainer assigned
    const members = await User.find({ role: 'member', trainer: trainerId, status: 'active' })
      .sort({ name: 1 });

    res.json({ success: true, count: members.length, members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update trainer details (Admin only)
// @route   PUT /api/trainers/:id
// @access  Private/Admin
export const updateTrainerByAdmin = async (req, res) => {
  try {
    const { name, email, phone, gender, status, specialties, bio, experienceYears, availability } = req.body;
    const trainerUser = await User.findById(req.params.id);

    if (!trainerUser || trainerUser.role !== 'trainer') {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    trainerUser.name = name || trainerUser.name;
    trainerUser.email = email || trainerUser.email;
    trainerUser.phone = phone !== undefined ? phone : trainerUser.phone;
    trainerUser.gender = gender || trainerUser.gender;
    trainerUser.status = status || trainerUser.status;
    await trainerUser.save();

    let trainerProfile = await Trainer.findOne({ user: trainerUser._id });
    if (!trainerProfile) {
      trainerProfile = new Trainer({ user: trainerUser._id });
    }

    if (specialties) {
      trainerProfile.specialties = typeof specialties === 'string'
        ? specialties.split(',').map((s) => s.trim())
        : specialties;
    }
    if (bio !== undefined) trainerProfile.bio = bio;
    if (experienceYears !== undefined) trainerProfile.experienceYears = experienceYears;
    if (availability) {
      trainerProfile.availability = typeof availability === 'string'
        ? availability.split(',').map((a) => a.trim())
        : availability;
    }

    await trainerProfile.save();

    res.json({
      success: true,
      trainer: {
        _id: trainerUser._id,
        name: trainerUser.name,
        email: trainerUser.email,
        phone: trainerUser.phone,
        status: trainerUser.status,
        specialties: trainerProfile.specialties,
        bio: trainerProfile.bio,
        experienceYears: trainerProfile.experienceYears,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
