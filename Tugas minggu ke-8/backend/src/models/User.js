import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 190, index: true },
  passwordHash: { type: String, required: true, select: false },
  birthDate: { type: String, default: '', trim: true },
  gender: { type: String, enum: ['', 'L', 'P'], default: '' },
  heightCm: { type: Number, required: true, min: 50, max: 250 },
  startWeight: { type: Number, required: true, min: 10, max: 350 },
  targetWeight: { type: Number, required: true, min: 10, max: 350 },
  bio: { type: String, default: '', maxlength: 500 },
  calorieTarget: { type: Number, default: null, min: 800, max: 6000 }
}, { timestamps: true, versionKey: false });

export default mongoose.model('User', userSchema);
