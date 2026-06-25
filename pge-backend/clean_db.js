const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function cleanDatabase() {
    try {
        const pool = await mysql.createPool({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to DB. Dropping old tables...');
        
        await pool.query('DROP TABLE IF EXISTS media_articles');
        console.log('Dropped media_articles');
        
        await pool.query('DROP TABLE IF EXISTS operational_schedules');
        console.log('Dropped operational_schedules');
        
        await pool.query('DROP TABLE IF EXISTS smart_calendar');
        console.log('Dropped smart_calendar');

        console.log('Done! Please restart your backend server so db.js can recreate smart_calendar with the new columns.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

cleanDatabase();
