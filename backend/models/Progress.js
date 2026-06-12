import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    weight: {
      type: Number, // kg
      required: true,
    },
    height: {
      type: Number, // cm
      required: true,
    },
    bmi: {
      type: Number,
      required: true,
    },
    bodyFat: {
      type: Number, // percentage
      default: null,
    },
    muscleMass: {
      type: Number, // kg
      default: null,
    },
    progressPhoto: {
      type: String,
      default: '',
    },
    trainerNotes: {
      type: String,
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Progress = mongoose.model('Progress', progressSchema);
export default Progress;
