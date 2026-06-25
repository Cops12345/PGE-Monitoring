const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

async function initializeDatabase() {
    try {
        const pool = await mysql.createPool(dbConfig);
        console.log('=== Berhasil Terhubung ke MySQL Laragon PGE Lahendong ===');

        // 1. Tabel Users
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nama VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('Admin', 'Viewer') NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('[Tabel] "users" siap/berhasil diverifikasi.');

        // 2. Tabel Media Monitoring
        await pool.query(`
            CREATE TABLE IF NOT EXISTS media_monitoring (
                id INT AUTO_INCREMENT PRIMARY KEY,
                source ENUM('Facebook', 'Instagram', 'TikTok', 'CNN') NOT NULL,
                url TEXT NOT NULL,
                konten_teks LONGTEXT NOT NULL,
                sentiment_label ENUM('Positif', 'Netral', 'Negatif') NOT NULL,
                engagement_score INT DEFAULT 0,
                tanggal_publikasi DATETIME NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('[Tabel] "media_monitoring" siap/berhasil diverifikasi.');

        // 3. Tabel Smart Calendar
        await pool.query(`
            CREATE TABLE IF NOT EXISTS smart_calendar (
                id INT AUTO_INCREMENT PRIMARY KEY,
                judul_kegiatan VARCHAR(255) NOT NULL,
                location VARCHAR(255),
                activity_type VARCHAR(100),
                tanggal_mulai DATETIME NOT NULL,
                tanggal_selesai DATETIME NOT NULL,
                status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
                reminder_time VARCHAR(50) DEFAULT '1_day_before',
                is_overlapping BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('[Tabel] "smart_calendar" siap/berhasil diverifikasi.');

        // 4. Tabel Audit Logs
        await pool.query(`
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                aktivitas VARCHAR(255) NOT NULL,
                ip_address VARCHAR(45) NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('[Tabel] "audit_logs" siap/berhasil diverifikasi.');

        // 5. Tabel Media Articles (AI Ingestion)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS media_articles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                source VARCHAR(100) NOT NULL,
                url TEXT NOT NULL,
                content LONGTEXT NOT NULL,
                sentiment_score FLOAT DEFAULT NULL,
                sentiment_label VARCHAR(50) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('[Tabel] "media_articles" siap/berhasil diverifikasi.');


        console.log('===========================================================');

        return pool;
    } catch (error) {
        console.error('Gagal menginisialisasi database lokal:', error.message);
        process.exit(1);
    }
}

module.exports = initializeDatabase;