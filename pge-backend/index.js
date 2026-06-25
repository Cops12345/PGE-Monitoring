const express = require('express');
const cors = require('cors');
const initializeDatabase = require('./db');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const JWT_SECRET = process.env.JWT_SECRET || 'pge_secret_key_2026';

// Konfigurasi pool database dinamis ke Laragon
const getDbPool = async () => {
    return await mysql.createPool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
};

// Middleware Otentikasi
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'Akses ditolak. Token tidak ditemukan.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ success: false, message: 'Token tidak valid atau sudah kadaluarsa.' });
        req.user = user;
        next();
    });
};

// Fungsi helper untuk Audit Logs
const logAktivitas = async (pool, req, aktivitas) => {
    try {
        const userId = req.user ? (req.user.id || req.user.username) : null;
        await pool.query(
            'INSERT INTO audit_logs (user_id, aktivitas, ip_address) VALUES (?, ?, ?)',
            [userId || null, aktivitas, req.ip]
        );
    } catch (err) {
        console.error('Gagal mencatat audit log:', err.message);
    }
};

// ==========================================
// 1. FITUR AUTHENTICATION (USER)
// ==========================================

app.post('/api/auth/register', async (req, res) => {
    try {
        const { nama, email, password, role } = req.body;
        const pool = await getDbPool();

        const [result] = await pool.query(
            'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
            [nama, email, password, role || 'Viewer']
        );

        req.user = { id: result.insertId };
        await logAktivitas(pool, req, `Registrasi user baru: ${email}`);

        res.status(201).json({
            success: true,
            message: 'User baru standar Pertamina PGE berhasil didaftarkan!',
            userId: result.insertId
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST: Login User
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const pool = await getDbPool();

        const [users] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);

        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Email atau password salah' });
        }

        const user = users[0];
        const token = jwt.sign({ id: user.id, email: user.email, role: user.role, nama: user.nama }, JWT_SECRET, { expiresIn: '8h' });

        req.user = { id: user.id };
        await logAktivitas(pool, req, `User login: ${email}`);

        res.status(200).json({ success: true, token, user: { id: user.id, nama: user.nama, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/users', authenticateToken, async (req, res) => {
    try {
        const pool = await getDbPool();
        const [users] = await pool.query('SELECT id, nama, email, role, created_at FROM users');
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// PUT: Update User
app.put('/api/users/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, email, role } = req.body;
        const pool = await getDbPool();

        const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });

        await pool.query('UPDATE users SET nama = ?, email = ?, role = ? WHERE id = ?', [nama, email, role, id]);
        await logAktivitas(pool, req, `Update user (ID: ${id})`);

        res.status(200).json({ success: true, message: 'User berhasil diperbarui' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE: Hapus User
app.delete('/api/users/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await getDbPool();

        const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });

        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        await logAktivitas(pool, req, `Hapus user (ID: ${id})`);

        res.status(200).json({ success: true, message: 'User berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 2. FITUR MEDIA MONITORING & SENTIMEN AI
// ==========================================

app.post('/api/media/monitoring', authenticateToken, async (req, res) => {
    try {
        const { source, url, konten_teks, sentiment_label, engagement_score, tanggal_publikasi } = req.body;
        const pool = await getDbPool();

        const [result] = await pool.query(
            'INSERT INTO media_monitoring (source, url, konten_teks, sentiment_label, engagement_score, tanggal_publikasi) VALUES (?, ?, ?, ?, ?, ?)',
            [source, url, konten_teks, sentiment_label || 'Netral', engagement_score || 0, tanggal_publikasi]
        );

        await logAktivitas(pool, req, `Menambahkan data monitoring media ID: ${result.insertId} (${source})`);

        res.status(201).json({ success: true, message: 'Data monitoring sentimen media berhasil disimpan!', mediaId: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/media/monitoring', authenticateToken, async (req, res) => {
    try {
        const pool = await getDbPool();
        const [mediaData] = await pool.query('SELECT * FROM media_monitoring ORDER BY created_at DESC');
        res.status(200).json({ success: true, data: mediaData });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST: Ingestion API for external AI script
app.post('/api/media/articles', async (req, res) => {
    try {
        const { title, source, url, content, sentiment_score, sentiment_label } = req.body;
        const pool = await getDbPool();

        const [result] = await pool.query(
            'INSERT INTO media_articles (title, source, url, content, sentiment_score, sentiment_label) VALUES (?, ?, ?, ?, ?, ?)',
            [title, source, url, content, sentiment_score || null, sentiment_label || 'pending']
        );

        res.status(201).json({ success: true, message: 'Article ingested successfully!', articleId: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET: Ambil Agregasi Sentimen (Untuk Grafik Recharts) dari media_monitoring
app.get('/api/media/analytics', authenticateToken, async (req, res) => {
    try {
        const pool = await getDbPool();
        const [rows] = await pool.query(`
            SELECT 
                DATE_FORMAT(created_at, '%e %b') as day,
                SUM(CASE WHEN sentiment_label = 'Positif' THEN 1 ELSE 0 END) as positive,
                SUM(CASE WHEN sentiment_label = 'Netral' THEN 1 ELSE 0 END) as neutral,
                SUM(CASE WHEN sentiment_label = 'Negatif' THEN 1 ELSE 0 END) as negative
            FROM media_monitoring
            GROUP BY DATE(created_at)
            ORDER BY DATE(created_at) ASC LIMIT 10
        `);
        
        const defaultData = [
            { day: '1 May', positive: 3000, neutral: 1500, negative: 500 },
            { day: '8 May', positive: 3500, neutral: 1800, negative: 800 },
            { day: '15 May', positive: 3200, neutral: 2200, negative: 600 }
        ];

        res.status(200).json({ success: true, data: rows.length > 0 ? rows : defaultData });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 3. FITUR SMART CALENDAR & DETEKSI OVERLAP
// ==========================================

// POST: Buat Jadwal Baru (+ Deteksi Bentrok)
app.post('/api/calendar/event', authenticateToken, async (req, res) => {
    try {
        const { title, location, activity_type, start_time, end_time, status } = req.body;
        
        if (new Date(end_time) <= new Date(start_time)) {
            return res.status(400).json({ success: false, message: 'Waktu selesai harus lebih lambat dari waktu mulai' });
        }

        const pool = await getDbPool();

        // Cek bentrok
        const [existing] = await pool.query(
            'SELECT * FROM smart_calendar WHERE location = ? AND (? < tanggal_selesai AND ? > tanggal_mulai)',
            [location || '', start_time, end_time]
        );

        const isOverlapping = existing.length > 0;

        const [result] = await pool.query(
            'INSERT INTO smart_calendar (judul_kegiatan, location, activity_type, tanggal_mulai, tanggal_selesai, status, is_overlapping) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, location || '', activity_type || 'General', start_time, end_time, status || 'pending', isOverlapping]
        );

        await logAktivitas(pool, req, `Membuat jadwal kegiatan: ${title} (Bentrok: ${isOverlapping})`);

        res.status(201).json({
            success: true,
            message: isOverlapping 
                ? 'Jadwal tersimpan, namun terdeteksi BENTROK dengan jadwal lain pada lokasi dan jam tersebut!' 
                : 'Jadwal kegiatan baru berhasil disimpan tanpa konflik.',
            eventId: result.insertId,
            isOverlapping: isOverlapping,
            conflicts: existing
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET: Ambil Semua Jadwal Kalender Kerja
app.get('/api/calendar/events', authenticateToken, async (req, res) => {
    try {
        const pool = await getDbPool();
        // Alias kolom agar sesuai dengan yg dibutuhkan frontend
        const [events] = await pool.query(`
            SELECT id, judul_kegiatan as title, location, activity_type, 
                   tanggal_mulai as start_time, tanggal_selesai as end_time, status 
            FROM smart_calendar 
            ORDER BY tanggal_mulai ASC
        `);
        res.status(200).json({ success: true, data: events });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// PUT: Update Jadwal / Ubah Status
app.put('/api/calendar/event/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, location, activity_type, start_time, end_time, status } = req.body;
        
        if (start_time && end_time && new Date(end_time) <= new Date(start_time)) {
            return res.status(400).json({ success: false, message: 'Waktu selesai harus lebih lambat dari waktu mulai' });
        }

        const pool = await getDbPool();

        // Update data jika dikirim, atau pertahankan yang lama (untuk request toggle status saja)
        const [existing] = await pool.query('SELECT * FROM smart_calendar WHERE id = ?', [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: 'Event tidak ditemukan' });

        const ev = existing[0];
        const newTitle = title !== undefined ? title : ev.judul_kegiatan;
        const newLocation = location !== undefined ? location : ev.location;
        const newActivity = activity_type !== undefined ? activity_type : ev.activity_type;
        const newStart = start_time !== undefined ? start_time : ev.tanggal_mulai;
        const newEnd = end_time !== undefined ? end_time : ev.tanggal_selesai;
        const newStatus = status !== undefined ? status : ev.status;

        if (new Date(newEnd) <= new Date(newStart)) {
            return res.status(400).json({ success: false, message: 'Waktu selesai harus lebih lambat dari waktu mulai' });
        }

        await pool.query(
            'UPDATE smart_calendar SET judul_kegiatan = ?, location = ?, activity_type = ?, tanggal_mulai = ?, tanggal_selesai = ?, status = ? WHERE id = ?',
            [newTitle, newLocation, newActivity, newStart, newEnd, newStatus, id]
        );

        await logAktivitas(pool, req, `Update jadwal (ID: ${id}) - Status: ${newStatus}`);

        res.status(200).json({ success: true, message: 'Jadwal berhasil diperbarui' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE: Hapus Jadwal
app.delete('/api/calendar/event/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await getDbPool();

        // Cek apakah event ada
        const [existing] = await pool.query('SELECT * FROM smart_calendar WHERE id = ?', [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: 'Event tidak ditemukan' });

        await pool.query('DELETE FROM smart_calendar WHERE id = ?', [id]);

        await logAktivitas(pool, req, `Hapus jadwal (ID: ${id})`);

        res.status(200).json({ success: true, message: 'Jadwal berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 4. FITUR GET AUDIT LOGS (MONITORING KEAMANAN IT)
// ==========================================
app.get('/api/audit/logs', authenticateToken, async (req, res) => {
    try {
        const pool = await getDbPool();
        const [logs] = await pool.query(`
            SELECT al.id, al.aktivitas, al.ip_address, al.timestamp, u.nama as nama_user 
            FROM audit_logs al 
            LEFT JOIN users u ON al.user_id = u.id 
            ORDER BY al.timestamp DESC
        `);

        res.status(200).json({
            success: true,
            data: logs
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Server Listener
initializeDatabase().then(() => {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server Back-End PGE Aktif di Port http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Inisialisasi aplikasi gagal:', err);
});