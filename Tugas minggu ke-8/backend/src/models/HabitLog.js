import mongoose from 'mongoose';

const habitLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  habitKey: { type: String, required: true, trim: true, maxlength: 80 },
  checked: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });
habitLogSchema.index({ userId: 1, date: 1, habitKey: 1 }, { unique: true });

export default mongoose.model('HabitLog', habitLogSchema);
