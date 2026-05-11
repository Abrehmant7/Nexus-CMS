import mongoose from 'mongoose';

const TagSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }
}, { timestamps: true });

export const Tag = mongoose.models.Tag || mongoose.model('Tag', TagSchema);
