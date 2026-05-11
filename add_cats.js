import mongoose from 'mongoose';
import { Category } from './src/models/Category.js';
import connectDB from './src/lib/db.js';

async function updateCats() {
    await connectDB();

    console.log("Updating AI and Web Dev to be Top-Level...");
    await Category.updateOne({ name: 'Artificial Intelligence' }, { $set: { parent_id: null } });
    await Category.updateOne({ name: 'Web Development' }, { $set: { parent_id: null } });

    console.log("Adding new categories...");
    const newCats = ['Travel', 'Education', 'Self Help'];
    for (const name of newCats) {
        const exists = await Category.findOne({ name });
        if (!exists) {
            await Category.create({ name });
            console.log(`Created: ${name}`);
        }
    }

    console.log("Done!");
    process.exit(0);
}

updateCats().catch(console.error);
