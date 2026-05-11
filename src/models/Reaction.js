import mongoose from 'mongoose';

const ReactionSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['LIKE', 'HEART', 'LAUGH', 'SAD'], required: true },
  target_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  target_type: { type: String, enum: ['POST', 'COMMENT'], required: true }
}, { timestamps: true });

export const Reaction = mongoose.models.Reaction || mongoose.model('Reaction', ReactionSchema);
