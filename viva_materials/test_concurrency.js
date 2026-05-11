import mongoose from 'mongoose';

const URI = 'mongodb://127.0.0.1:27017/blog_details_advanced_db';

const CreatorPayoutSchema = new mongoose.Schema({
  amount_usd: { type: Number },
  status: { type: String }
}, { timestamps: true, optimisticConcurrency: true });

// Using a separate test model so we don't interfere with real code
const TestPayout = mongoose.models.TestPayout || mongoose.model('TestPayout', CreatorPayoutSchema);

async function runConcurrencyTest() {
    console.log("-------------------------------------------------");
    console.log("🧪 ADVANCED DATABASE TEST: CONCURRENCY CONTROL");
    console.log("-------------------------------------------------\n");
    
    await mongoose.connect(URI);
    
    console.log("1. Creating a new mock Payout document...");
    const payout = await TestPayout.create({ amount_usd: 100, status: 'PROCESSING' });
    console.log(`   Created payout! Initial Version Key (__v): ${payout.__v}\n`);

    console.log("2. SIMULATING A RACE CONDITION...");
    console.log("   -> Admin A fetches the document...");
    const adminADoc = await TestPayout.findById(payout._id);
    
    console.log("   -> Admin B fetches the SAME document at the exact same time...");
    const adminBDoc = await TestPayout.findById(payout._id);
    
    console.log("\n3. Admins make conflicting updates in memory...");
    adminADoc.status = 'PAID';
    adminBDoc.status = 'FAILED';
    
    console.log("4. Admin A clicks 'Save'...");
    await adminADoc.save();
    console.log("   [SUCCESS] Admin A's save worked! Status is now PAID.");
    
    console.log("\n5. Admin B clicks 'Save' (unaware that Admin A already updated it)...");
    try {
        await adminBDoc.save();
        console.log("   [FAILURE] Oh no! Admin B's save worked and overwrote Admin A! OCC failed!");
    } catch (err) {
        if (err.name === 'VersionError') {
            console.log(`   [SECURITY BLOCK] Mongoose threw a VersionError!`);
            console.log(`   [SUCCESS] The database recognized that Admin B was trying to save outdated data and blocked the transaction! No lost updates!`);
        } else {
            console.error("   Unexpected error:", err);
        }
    }
    
    // Cleanup
    await TestPayout.deleteMany({});
    await mongoose.disconnect();
    console.log("\nTest complete! Disconnected.");
}

runConcurrencyTest();
