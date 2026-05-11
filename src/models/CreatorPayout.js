import mongoose from 'mongoose';

const CreatorPayoutSchema = new mongoose.Schema({
  creator_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount_usd: { type: Number, required: true },
  status: { type: String, enum: ['PROCESSING', 'PAID', 'FAILED'], required: true },
  period_start: { type: Date, required: true },
    period_end: { type: Date, required: true }
}, { timestamps: true, optimisticConcurrency: true });

export const CreatorPayout = mongoose.models.CreatorPayout || mongoose.model('CreatorPayout', CreatorPayoutSchema);
