import mongoose from 'mongoose';

const dietPlanSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    breakfast: {
      type: String,
      required: true,
    },
    lunch: {
      type: String,
      required: true,
    },
    dinner: {
      type: String,
      required: true,
    },
    snacks: {
      type: String,
      default: '',
    },
    calories: {
      type: Number,
      required: true,
    },
    protein: {
      type: Number, // grams
      required: true,
    },
    carbs: {
      type: Number, // grams
      required: true,
    },
    fat: {
      type: Number, // grams
      required: true,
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

const DietPlan = mongoose.model('DietPlan', dietPlanSchema);
export default DietPlan;
