import mongoose from 'mongoose';

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add equipment name'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Please add quantity'],
      min: [1, 'Quantity must be at least 1'],
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    maintenanceDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Active', 'Under Maintenance', 'Retired'],
      default: 'Active',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Equipment = mongoose.model('Equipment', equipmentSchema);
export default Equipment;
