import Payment from '../models/Payment.js';
import Membership from '../models/Membership.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Submit a new payment (Member or Admin)
// @route   POST /api/payments
// @access  Private
export const submitPayment = async (req, res) => {
  try {
    const { memberId, membershipId, amount, paymentMethod, transactionId } = req.body;

    const targetMemberId = req.user.role === 'member' ? req.user._id : memberId;
    if (!targetMemberId) {
      return res.status(400).json({ success: false, message: 'Please provide member ID' });
    }

    // Check if transaction ID already exists
    const txExists = await Payment.findOne({ transactionId });
    if (txExists) {
      return res.status(400).json({ success: false, message: 'Transaction ID already recorded' });
    }

    // If Admin submits, it can be set directly to Completed. If Member, defaults to Pending.
    const status = req.user.role === 'admin' ? 'Completed' : 'Pending';

    const payment = await Payment.create({
      member: targetMemberId,
      membership: membershipId,
      amount,
      paymentMethod,
      transactionId,
      status,
    });

    // If Completed, automatically activate membership
    if (status === 'Completed' && membershipId) {
      const membership = await Membership.findById(membershipId);
      if (membership) {
        membership.status = 'Active';
        membership.renewalHistory.push({
          startDate: membership.startDate,
          endDate: membership.endDate,
          price: membership.price,
          paidAt: new Date(),
        });
        await membership.save();
      }
    }

    // Notify Admins (if Member submitted) or Member (if Admin submitted)
    if (req.user.role === 'member') {
      await Notification.create({
        user: req.user._id,
        title: 'Payment Submitted',
        message: `Your payment of $${amount} via ${paymentMethod} is pending review.`,
        type: 'Info',
      });
    } else {
      await Notification.create({
        user: targetMemberId,
        title: 'Payment Completed',
        message: `Your payment of $${amount} has been logged and approved by the admin.`,
        type: 'Success',
      });
    }

    res.status(201).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/Reject pending payment (Admin only)
// @route   PUT /api/payments/:id/status
// @access  Private/Admin
export const verifyPayment = async (req, res) => {
  try {
    const { status } = req.body; // 'Completed' or 'Failed'
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    payment.status = status;
    await payment.save();

    // If approved, activate membership
    if (status === 'Completed' && payment.membership) {
      const membership = await Membership.findById(payment.membership);
      if (membership) {
        membership.status = 'Active';
        membership.renewalHistory.push({
          startDate: membership.startDate,
          endDate: membership.endDate,
          price: membership.price,
          paidAt: new Date(),
        });
        await membership.save();

        // Notify member
        await Notification.create({
          user: payment.member,
          title: 'Membership Activated!',
          message: `Your payment of $${payment.amount} has been verified. Your ${membership.type} membership is now ACTIVE.`,
          type: 'Success',
        });
      }
    } else if (status === 'Failed') {
      await Notification.create({
        user: payment.member,
        title: 'Payment Verification Failed',
        message: `The payment transaction of $${payment.amount} was rejected. Please contact support.`,
        type: 'Alert',
      });
    }

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all payments (Admin only)
// @route   GET /api/payments
// @access  Private/Admin
export const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('member', 'name email phone')
      .populate('membership', 'type')
      .sort({ date: -1 });

    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my payment history (Member only)
// @route   GET /api/payments/my
// @access  Private/Member
export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ member: req.user._id })
      .populate('membership', 'type')
      .sort({ date: -1 });

    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get financial summary (Admin only)
// @route   GET /api/payments/reports/revenue
// @access  Private/Admin
export const getRevenueReport = async (req, res) => {
  try {
    const payments = await Payment.find({ status: 'Completed' });
    const totalRevenue = payments.reduce((acc, curr) => acc + curr.amount, 0);

    // Group by method
    const methodSummary = payments.reduce((acc, curr) => {
      acc[curr.paymentMethod] = (acc[curr.paymentMethod] || 0) + curr.amount;
      return acc;
    }, {});

    res.json({
      success: true,
      totalRevenue,
      methodSummary,
      completedPaymentsCount: payments.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
