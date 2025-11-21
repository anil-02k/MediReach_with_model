import dotenv from 'dotenv';
import app from './app.js';
import cron from 'node-cron';
import { runDailyExpiryChecks } from './services/expiryCheckService.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    
    // Schedule daily expiry checks - runs every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
        console.log('🕐 Running scheduled daily expiry checks...');
        await runDailyExpiryChecks();
    }, {
        scheduled: true,
        timezone: "Asia/Kolkata" // Adjust to your timezone
    });

    // Also run expiry checks on server start (optional - remove if not needed)
    console.log('🔄 Running initial expiry check...');
    runDailyExpiryChecks().then(() => {
        console.log('✅ Initial expiry check completed');
    }).catch((error) => {
        console.error('❌ Initial expiry check failed:', error);
    });

    console.log('✅ Scheduled tasks initialized');
});