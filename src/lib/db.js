import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
dotenv.config();

// Pre-register all models to prevent MissingSchemaError when using populate()
import '../models/User.js';
import '../models/Category.js';
import '../models/Tag.js';
import '../models/Blog.js';
import '../models/Post.js';
import '../models/Comment.js';
import '../models/Reaction.js';
import '../models/ModerationAction.js';
import '../models/CreatorPayout.js';

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    return;
  }
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blog_details_advanced_db';
    await mongoose.connect(uri);
    console.log("MongoDB Connected to:", uri);
  } catch (error) {
    console.error("MongoDB Connection Error:", error);
  }
};

export default connectDB;
