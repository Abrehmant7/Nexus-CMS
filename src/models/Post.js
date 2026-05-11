import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  blog_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Blog', required: true },
  post_type: { type: String, enum: ['TEXT', 'MULTIMEDIA'], required: true },
  author_summary: {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String
  },
  text_content: {
    headline: String,
    body: String,
    word_count: Number
  },
  multimedia_content: {
    url: String,
    format: String,
    duration_seconds: Number
  },
  tag_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }]
}, { timestamps: true });

PostSchema.index({ "text_content.headline": "text", "text_content.body": "text" }, { name: "post_text_search" });

export const Post = mongoose.models.Post || mongoose.model('Post', PostSchema);
