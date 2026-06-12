import mongoose from 'mongoose';

const trainerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialties: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      default: '',
    },
    experienceYears: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 5.0,
    },
    availability: {
      type: [String],
      enum: ['Morning', 'Afternoon', 'Evening', 'Weekend'],
      default: ['Morning', 'Afternoon', 'Evening'],
    },
  },
  {
    timestamps: true,
  }
);

const Trainer = mongoose.model('Trainer', trainerSchema);
export default Trainer;
