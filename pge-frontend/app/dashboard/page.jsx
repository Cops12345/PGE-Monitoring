'use client';

import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, TrendingUp, Users, Activity, HardDrive, MessageSquare, Flame } from 'lucide-react';

const trendData = [
  { time: '08:00', positive: 20, neutral: 30, negative: 10 },
  { time: '10:00', positive: 40, neutral: 45, negative: 15 },
  { time: '12:00', positive: 80, neutral: 40, negative: 35 },
  { time: '14:00', positive: 65, neutral: 30, negative: 50 },
  { time: '16:00', positive: 50, neutral: 80, negative: 20 },
  { time: '18:00', positive: 120, neutral: 60, negative: 15 },
  { time: '20:00', positive: 95, neutral: 40, negative: 25 }
];

export default function Dashboard() {
  const [filter, setFilter] = useState('Last 24 Hours');

  return (
    <>
      <div className="alert-banner">
        <div className="alert-content">
          <AlertTriangle size={20} />
          <span>Negative Sentiment Alert: 3 negative mentions detected from TikTok and Facebook in the last hour.</span>
        </div>
        <button className="btn-danger" style={{ padding: '0.25rem 1rem', borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
          View Details
        </button>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Monitored Posts</span>
            <div className="stat-icon-wrapper" style={{ backgroundColor: '#E0F2FE', color: '#0369A1' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="stat-value">
            12,450 <span className="stat-trend trend-up">+5.2%</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Active Users</span>
            <div className="stat-icon-wrapper" style={{ backgroundColor: '#FEE2E2', color: '#B91C1C' }}>
              <Users size={20} />
            </div>
          </div>
          <div className="stat-value">
            1,304 <span className="stat-trend trend-up">+1.1%</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Avg Sentiment Score</span>
            <div className="stat-icon-wrapper" style={{ backgroundColor: '#F3F4F6', color: '#4B5563' }}>
              <Activity size={20} />
            </div>
          </div>
          <div className="stat-value">
            7.8 <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/10</span>
            <span className="stat-trend trend-down">-0.4%</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">System Load</span>
            <div className="stat-icon-wrapper" style={{ backgroundColor: '#F3F4F6', color: '#4B5563' }}>
              <HardDrive size={20} />
            </div>
          </div>
          <div className="stat-value">
            42% <span className="stat-trend trend-up" style={{ color: 'var(--primary)' }}>Stable</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Viral Feed */}
        <div className="card">
          <div className="card-title">
            Viral Feed
            <Flame size={18} color="var(--primary)" />
          </div>
          <div className="feed-list">
            <div className="feed-item">
              <div className="feed-header">
                <div className="feed-author">
                  <div className="feed-author-avatar">TK</div>
                  <span className="feed-author-name">Tomohon_Kita</span>
                </div>
                <span className="feed-badge badge-positive">Positif</span>
              </div>
              <p className="feed-content">
                "Luar biasa aksi nyata PGE Lahendong kasih bantuan buat warga Tomohon yang..."
              </p>
              <div className="feed-footer">
                <span><MessageSquare size={14} /> 45.2k</span>
              </div>
            </div>
            <div className="feed-item">
              <div className="feed-header">
                <div className="feed-author">
                  <div className="feed-author-avatar" style={{ color: 'var(--success)' }}>MN</div>
                  <span className="feed-author-name">Minahasa News</span>
                </div>
                <span className="feed-badge badge-neutral">Netral</span>
              </div>
              <p className="feed-content">
                "PGE Lahendong kembali resmikan program beasiswa untuk 50 siswa berprestasi..."
              </p>
              <div className="feed-footer">
                <span><MessageSquare size={14} /> 12.8k</span>
              </div>
            </div>
            <div className="feed-item">
              <div className="feed-header">
                <div className="feed-author">
                  <div className="feed-author-avatar" style={{ color: 'var(--danger)' }}>US</div>
                  <span className="feed-author-name">User9921_Sulut</span>
                </div>
                <span className="feed-badge badge-negative">Negatif</span>
              </div>
              <p className="feed-content">
                "Asap putih di sekitar area geothermal lagi tebal banget pagi ini, warga..."
              </p>
              <div className="feed-footer">
                <span><MessageSquare size={14} /> 28.5k</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column: Chart */}
        <div className="card">
          <div className="card-title">Trend Velocity</div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Real-time sentiment volume by hour
          </p>
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <Line type="monotone" dataKey="positive" stroke="var(--positive)" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="neutral" stroke="var(--success)" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="negative" stroke="var(--danger)" strokeWidth={3} strokeDasharray="5 5" dot={false} />
                <CartesianGrid stroke="#ccc" strokeDasharray="5 5" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '1.5rem', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PEAK HOUR</div>
              <div style={{ fontWeight: 600 }}>14:00 - 15:00</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>VELOCITY</div>
              <div style={{ fontWeight: 600, color: 'var(--positive)' }}>High (+12%)</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DOMINANT CH.</div>
              <div style={{ fontWeight: 600 }}>TikTok</div>
            </div>
          </div>
        </div>

        {/* Right Column: Trending & Top Voices */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-title" style={{ fontSize: '0.9rem' }}>TRENDING KEYWORDS</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>PGE Lahendong</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>CSR</span>
              <span style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--positive)' }}>Tomohon</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>Energy Hijau</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--danger)' }}>Bantuan</span>
              <span style={{ fontSize: '1rem', color: 'var(--text-main)' }}>Geothermal</span>
              <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary-hover)' }}>Sustainability</span>
            </div>
          </div>

          <div className="card" style={{ flex: 1 }}>
            <div className="card-title" style={{ fontSize: '0.9rem' }}>TOP VOICES<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>(TOMOHON-MINAHASA)</span></div>
            <div className="feed-list" style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="feed-author-avatar" style={{ backgroundColor: '#111', color: '#fff' }}>PT</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Portal Tomohon</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>News Account</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: 'var(--positive)' }}>9.2k<br/><span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 400 }}>REACH</span></div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="feed-author-avatar" style={{ backgroundColor: '#005A9C', color: '#fff' }}>MU</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Minahasa Update</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Influencer</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: 'var(--positive)' }}>7.8k<br/><span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 400 }}>REACH</span></div>
              </div>
            </div>
            <button className="btn-outline" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}>Full Leaderboard</button>
          </div>
        </div>
      </div>
    </>
  );
}
