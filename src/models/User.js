import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String },
  wallet_balance_usd: { type: Number, default: 100.00 }, // Mock wallet for tipping
  base_profile: {
    bio: String,
    website: String
  },
  is_creator: { type: Boolean, default: false },
  creator_data: {
    pen_name: String,
    total_earnings_usd: { type: Number, default: 0.0 }
  },
  is_moderator: { type: Boolean, default: false },
  moderator_data: {
    clearance_level: Number,
    region: String
  }
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
