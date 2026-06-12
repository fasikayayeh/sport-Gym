import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['Basic', 'Standard', 'Premium', 'VIP'],
      required: [true, 'Please specify membership type'],
    },
    startDate: {
      type: Date,
      required: [true, 'Please add a start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please add an end date'],
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
    },
    status: {
      type: String,
      enum: ['Active', 'Expired', 'Pending', 'Cancelled'],
      default: 'Pending',
    },
    renewalHistory: [
      {
        startDate: { type: Date },
        endDate: { type: Date },
        price: { type: Number },
        paidAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Membership = mongoose.model('Membership', membershipSchema);
export default Membership;
