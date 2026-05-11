import mongoose from 'mongoose';

const ModerationActionSchema = new mongoose.Schema({
  moderator_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action_type: { type: String, required: true },
  target_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  reason: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

export const ModerationAction = mongoose.models.ModerationAction || mongoose.model('ModerationAction', ModerationActionSchema);
