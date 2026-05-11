import mongoose from 'mongoose';
import { User } from './src/models/User.js';
import { Category } from './src/models/Category.js';
import { Blog } from './src/models/Blog.js';
import { Post } from './src/models/Post.js';
import { Tag } from './src/models/Tag.js';
import connectDB from './src/lib/db.js';

async function seed() {
    await connectDB();

    console.log("Clearing DB...");
    await User.deleteMany({});
    await Category.deleteMany({});
    await Blog.deleteMany({});
    await Post.deleteMany({});
    await Tag.deleteMany({});

    console.log("Inserting User...");
    const user = await User.create({
        username: 'AdminUser',
        email: 'admin@nexuscms.local',
        is_creator: true,
        creator_data: { pen_name: 'The Admin', total_earnings_usd: 0 }
    });

    console.log("Inserting Categories...");
    const techCat = await Category.create({ name: 'Technology' });
    const aiCat = await Category.create({ name: 'Artificial Intelligence', parent_id: techCat._id });
    const webCat = await Category.create({ name: 'Web Development', parent_id: techCat._id });

    console.log("Inserting Blog...");
    const blog1 = await Blog.create({
        owner_id: user._id,
        name: 'The Future of AI',
        tagline: 'Exploring the boundaries of artificial intelligence.',
        category_id: aiCat._id
    });

    const blog2 = await Blog.create({
        owner_id: user._id,
        name: 'Frontend Mastery',
        tagline: 'Modern tools for modern developers.',
        category_id: webCat._id
    });

    console.log("Inserting Tags...");
    const tag1 = await Tag.create({ name: '#React' });
    const tag2 = await Tag.create({ name: '#Astro' });

    console.log("Inserting Posts...");
    await Post.create({
        blog_id: blog2._id,
        post_type: 'TEXT',
        author_summary: { user_id: user._id, name: user.creator_data.pen_name },
        text_content: { headline: 'Why Astro is the future', body: 'Astro provides zero-js by default and an amazing developer experience.', word_count: 500 },
        tag_ids: [tag2._id]
    });

    await Post.create({
        blog_id: blog1._id,
        post_type: 'TEXT',
        author_summary: { user_id: user._id, name: user.creator_data.pen_name },
        text_content: { headline: 'Understanding LLMs', body: 'Large Language Models are revolutionizing how we write code.', word_count: 800 }
    });

    console.log("Seeding Complete!");
    process.exit(0);
}

seed().catch(console.error);
