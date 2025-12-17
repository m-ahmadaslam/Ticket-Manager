const { sequelize } = require('../models');

async function fixDb() {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB');

        // Add 'likes' column to Comments table if it doesn't exist
        try {
            await sequelize.query('ALTER TABLE "Comments" ADD COLUMN IF NOT EXISTS "likes" INTEGER DEFAULT 0;');
            console.log('Added likes column to Comments');
        } catch (e) {
            console.log('Error adding likes column (ignoring if exists):', e.message);
        }

        console.log('DB Fix complete');
        process.exit(0);
    } catch (e) {
        console.error('Fatal error:', e);
        process.exit(1);
    }
}

fixDb();
