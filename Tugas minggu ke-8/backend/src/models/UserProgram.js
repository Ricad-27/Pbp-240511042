import mongoose from 'mongoose';

const userProgramSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['diet', 'gemuk'], required: true },
  startedAt: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  status: { type: String, enum: ['active', 'stopped', 'completed'], default: 'active', index: true }
}, { timestamps: true, versionKey: false });
userProgramSchema.index({ userId: 1, status: 1 });

export default mongoose.model('UserProgram', userProgramSchema);
