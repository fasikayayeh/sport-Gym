import Membership from '../models/Membership.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Request/Assign a membership subscription
// @route   POST /api/memberships
// @access  Private
export const createMembership = async (req, res) => {
  try {
    const { memberId, type, startDate, endDate, price } = req.body;
    
    // Determine target member
    const targetMemberId = req.user.role === 'member' ? req.user._id : memberId;
    if (!targetMemberId) {
      return res.status(400).json({ success: false, message: 'Please specify member ID' });
    }

    // Check if member already has an active membership
    const activeExists = await Membership.findOne({
      member: targetMemberId,
      status: 'Active',
      endDate: { $gte: new Date() },
    });

    if (activeExists && req.user.role === 'member') {
      return res.status(400).json({
        success: false,
        message: 'You already have an active subscription package. Renew when expired.',
      });
    }

    // Default status: Admin can create active directly, Member requests are Pending
    const status = req.user.role === 'admin' ? 'Active' : 'Pending';

    const membership = await Membership.create({
      member: targetMemberId,
      type,
      startDate: startDate || new Date(),
      endDate,
      price,
      status,
    });

    // Notify member if Admin assigned it
    if (req.user.role === 'admin') {
      await Notification.create({
        user: targetMemberId,
        title: 'New Subscription Assigned',
        message: `Admin assigned you a ${type} package starting ${new Date(startDate).toLocaleDateString()}.`,
        type: 'Success',
      });
    } else {
      await Notification.create({
        user: targetMemberId,
        title: 'Membership Requested',
        message: `Your request for a ${type} membership was received. Please complete payment to activate.`,
        type: 'Info',
      });
    }

    res.status(201).json({ success: true, membership });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all memberships (Admin only)
// @route   GET /api/memberships
// @access  Private/Admin
export const getAllMemberships = async (req, res) => {
  try {
    const list = await Membership.find()
      .populate('member', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: list.length, memberships: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get member's own membership status & history
// @route   GET /api/memberships/my
// @access  Private/Member
export const getMyMemberships = async (req, res) => {
  try {
    const history = await Membership.find({ member: req.user._id }).sort({ startDate: -1 });
    res.json({ success: true, count: history.length, memberships: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update membership status or details (Admin only)
// @route   PUT /api/memberships/:id
// @access  Private/Admin
export const updateMembershipDetails = async (req, res) => {
  try {
    const { type, startDate, endDate, price, status } = req.body;
    const membership = await Membership.findById(req.params.id);

    if (!membership) {
      return res.status(404).json({ success: false, message: 'Membership record not found' });
    }

    membership.type = type || membership.type;
    membership.startDate = startDate || membership.startDate;
    membership.endDate = endDate || membership.endDate;
    membership.price = price !== undefined ? price : membership.price;
    membership.status = status || membership.status;

    await membership.save();

    // Send Alert Notification if updated by Admin
    await Notification.create({
      user: membership.member,
      title: 'Membership Updated',
      message: `Your ${membership.type} membership has been updated to status: ${membership.status}.`,
      type: 'Info',
    });

    res.json({ success: true, membership });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
