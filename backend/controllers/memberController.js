import User from '../models/User.js';
import Membership from '../models/Membership.js';
import Attendance from '../models/Attendance.js';
import WorkoutPlan from '../models/WorkoutPlan.js';
import DietPlan from '../models/DietPlan.js';
import Progress from '../models/Progress.js';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';

// @desc    Get all members (Admin only)
// @route   GET /api/members
// @access  Private/Admin
export const getMembers = async (req, res) => {
  try {
    const members = await User.find({ role: 'member' })
      .populate('trainer', 'name email phone')
      .sort({ createdAt: -1 });

    // Attach active membership status to each member in the list
    const enrichedMembers = await Promise.all(
      members.map(async (member) => {
        const activeMembership = await Membership.findOne({
          member: member._id,
          status: 'Active',
        });
        return {
          ...member._doc,
          membershipStatus: activeMembership ? 'Active' : 'No Active Membership',
          membershipType: activeMembership ? activeMembership.type : 'N/A',
        };
      })
    );

    res.json({ success: true, count: enrichedMembers.length, members: enrichedMembers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get member details & Lifetime History
// @route   GET /api/members/:id/history
// @access  Private (Admin, Trainer, or the Member themselves)
export const getMemberLifetimeHistory = async (req, res) => {
  try {
    const memberId = req.params.id;

    // Check permissions
    if (req.user.role === 'member' && req.user._id.toString() !== memberId) {
      return res.status(403).json({ success: false, message: 'Access denied: You can only view your own history' });
    }

    const member = await User.findById(memberId).populate('trainer', 'name email phone');
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    // Retrieve all historical components in parallel
    const [
      memberships,
      attendance,
      workouts,
      diets,
      progressLogs,
      payments,
      bookings,
    ] = await Promise.all([
      Membership.find({ member: memberId }).sort({ startDate: -1 }),
      Attendance.find({ member: memberId }).sort({ checkInTime: -1 }),
      WorkoutPlan.find({ member: memberId }).populate('trainer', 'name email').sort({ date: -1 }),
      DietPlan.find({ member: memberId }).populate('trainer', 'name email').sort({ date: -1 }),
      Progress.find({ member: memberId }).sort({ date: -1 }),
      Payment.find({ member: memberId }).sort({ date: -1 }),
      Booking.find({ member: memberId }).populate('trainer', 'name email').sort({ dateTime: -1 }),
    ]);

    // Aggregate into lifetime history object
    const lifetimeHistory = {
      profile: {
        id: member._id,
        name: member.name,
        email: member.email,
        phone: member.phone,
        gender: member.gender,
        dob: member.dob,
        address: member.address,
        emergencyContact: member.emergencyContact,
        profilePicture: member.profilePicture,
        status: member.status,
        trainer: member.trainer,
        createdAt: member.createdAt,
      },
      memberships,
      attendance,
      workouts,
      diets,
      progressLogs,
      payments,
      bookings,
    };

    res.json({ success: true, lifetimeHistory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a member (Admin only)
// @route   POST /api/members
// @access  Private/Admin
export const createMember = async (req, res) => {
  try {
    const { name, email, password, phone, gender, dob, address, trainerId } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const member = await User.create({
      name,
      email,
      password,
      role: 'member',
      phone,
      gender,
      dob,
      address,
      trainer: trainerId || null,
    });

    await Notification.create({
      user: member._id,
      title: 'Welcome!',
      message: 'Your account was created by the administrator. Welcome to the gym!',
      type: 'Success',
    });

    res.status(201).json({ success: true, member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update member details (Admin only)
// @route   PUT /api/members/:id
// @access  Private/Admin
export const updateMember = async (req, res) => {
  try {
    const { name, email, phone, gender, dob, address, trainerId, status } = req.body;
    const member = await User.findById(req.params.id);

    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    // Update fields
    member.name = name || member.name;
    member.email = email || member.email;
    member.phone = phone !== undefined ? phone : member.phone;
    member.gender = gender || member.gender;
    member.dob = dob || member.dob;
    member.address = address !== undefined ? address : member.address;
    member.trainer = trainerId === '' ? null : (trainerId || member.trainer);
    member.status = status || member.status;

    const updatedMember = await member.save();

    res.json({ success: true, member: updatedMember });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete/Deactivate member (Admin only)
// @route   DELETE /api/members/:id
// @access  Private/Admin
export const deleteMember = async (req, res) => {
  try {
    const member = await User.findById(req.params.id);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    // We can either deactivate or delete. Let's toggle their status to inactive or delete.
    // Deactivating is safer in real-world systems so we don't break foreign key records.
    member.status = 'inactive';
    await member.save();

    res.json({ success: true, message: 'Member account deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
