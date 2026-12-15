import mongoose from 'mongoose';

const weightLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  weight: { type: Number, required: true, min: 10, max: 350 },
  note: { type: String, default: '', trim: true, maxlength: 500 }
}, { timestamps: true, versionKey: false });
weightLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('WeightLog', weightLogSchema);
