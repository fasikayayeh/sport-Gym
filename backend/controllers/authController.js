import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Trainer from '../models/Trainer.js';
import Notification from '../models/Notification.js';

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, gender, dob, address } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'member',
      phone,
      gender,
      dob,
      address,
    });

    if (user) {
      // If user is a trainer, initialize a Trainer profile
      if (user.role === 'trainer') {
        await Trainer.create({
          user: user._id,
        });
      }

      // Send Welcome Notification
      await Notification.create({
        user: user._id,
        title: 'Welcome!',
        message: `Welcome to Smart Sports Gym, ${user.name}! Let's reach your fitness goals together.`,
        type: 'Success',
      });

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      if (user.status === 'inactive') {
        return res.status(403).json({ success: false, message: 'Your account is deactivated' });
      }

      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('trainer', 'name email phone');
    
    if (user) {
      let profileData = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        gender: user.gender,
        dob: user.dob,
        address: user.address,
        emergencyContact: user.emergencyContact,
        profilePicture: user.profilePicture,
        trainer: user.trainer,
        status: user.status,
      };

      // If user is a trainer, attach specialty/bio info
      if (user.role === 'trainer') {
        const trainerDetails = await Trainer.findOne({ user: user._id });
        if (trainerDetails) {
          profileData.trainerDetails = trainerDetails;
        }
      }

      res.json({ success: true, user: profileData });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
      user.gender = req.body.gender || user.gender;
      user.dob = req.body.dob || user.dob;
      user.address = req.body.address !== undefined ? req.body.address : user.address;
      
      if (req.body.emergencyContact) {
        user.emergencyContact = {
          name: req.body.emergencyContact.name || user.emergencyContact.name,
          phone: req.body.emergencyContact.phone || user.emergencyContact.phone,
          relationship: req.body.emergencyContact.relationship || user.emergencyContact.relationship,
        };
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      // If profile photo uploaded in multer
      if (req.file) {
        user.profilePicture = `/uploads/${req.file.filename}`;
      }

      const updatedUser = await user.save();

      // If user is a trainer, also update trainer bio/specialties
      if (user.role === 'trainer') {
        const trainer = await Trainer.findOne({ user: user._id });
        if (trainer) {
          if (req.body.specialties) {
            trainer.specialties = typeof req.body.specialties === 'string' 
              ? req.body.specialties.split(',').map(s => s.trim())
              : req.body.specialties;
          }
          if (req.body.bio) trainer.bio = req.body.bio;
          if (req.body.experienceYears) trainer.experienceYears = req.body.experienceYears;
          if (req.body.availability) {
            trainer.availability = typeof req.body.availability === 'string'
              ? req.body.availability.split(',').map(a => a.trim())
              : req.body.availability;
          }
          await trainer.save();
        }
      }

      res.json({
        success: true,
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user notifications
// @route   GET /api/auth/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/auth/notifications/read
// @access  Private
export const markNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
