import mongoose from 'mongoose';

const calorieLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  mealTime: { type: String, required: true, trim: true, maxlength: 40 },
  foodName: { type: String, required: true, trim: true, maxlength: 120 },
  calories: { type: Number, required: true, min: 1, max: 5000 }
}, { timestamps: true, versionKey: false });
calorieLogSchema.index({ userId: 1, date: -1 });

export default mongoose.model('CalorieLog', calorieLogSchema);
