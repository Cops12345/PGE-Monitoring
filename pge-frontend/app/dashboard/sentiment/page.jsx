'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchWithAuth } from '../../utils/api';

export default function SentimentData() {
  const [sentimentData, setSentimentData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWithAuth('http://localhost:5000/api/media/analytics')
      .then(res => res.json())
      .then(data => {
        if(data.success) {
          setSentimentData(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching analytics:', err);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <div className="page-header-flex">
        <div>
          <h1>Sentiment Data Analysis</h1>
          <p>Dashboard &gt; Sentiment Analysis</p>
        </div>
        <div className="header-actions">
          <select className="input-field" style={{ width: 'auto' }}>
            <option>Last 30 Days</option>
            <option>Last 7 Days</option>
          </select>
          <button className="btn-outline">CSV</button>
          <button className="btn-outline">PDF</button>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Mentions</span>
          </div>
          <div className="stat-value">
            12,458
          </div>
          <div className="stat-trend trend-up" style={{ marginTop: '0.5rem' }}>+14.2%</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Net Sentiment Score</span>
          </div>
          <div className="stat-value">
            6.8 <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 10</span>
          </div>
          <div style={{ width: '100%', height: '4px', display: 'flex', marginTop: '1rem', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: '60%', backgroundColor: 'var(--positive)' }}></div>
            <div style={{ width: '25%', backgroundColor: 'var(--success)' }}></div>
            <div style={{ width: '15%', backgroundColor: 'var(--danger)' }}></div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Positive Ratio</span>
          </div>
          <div className="stat-value">
            48.5%
          </div>
          <div className="stat-trend trend-up" style={{ marginTop: '0.5rem' }}>+2.1% improvement</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Trending Keyword</span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>
            #GeothermalEnergy
          </div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>2,104 occurrences</div>
        </div>
      </div>

      <div className="sentiment-grid">
        <div className="card">
          <div className="card-title">Sentiment Over Time</div>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 500 }}>
            <span style={{ color: 'var(--positive)' }}>● Positive</span>
            <span style={{ color: 'var(--success)' }}>● Neutral</span>
            <span style={{ color: 'var(--danger)' }}>● Negative</span>
          </div>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sentimentData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <Line type="monotone" dataKey="positive" stroke="var(--positive)" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="neutral" stroke="var(--success)" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="negative" stroke="var(--danger)" strokeWidth={3} dot={{ r: 4 }} />
                <CartesianGrid stroke="#ccc" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Platform Breakdown</div>
          
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
              <span>News Media</span>
              <span>35%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: '35%', height: '100%', backgroundColor: 'var(--primary)' }}></div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
              <span>Facebook</span>
              <span>28%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: '28%', height: '100%', backgroundColor: 'var(--positive)' }}></div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
              <span>Instagram</span>
              <span>22%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: '22%', height: '100%', backgroundColor: 'var(--warning)' }}></div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>
              <span>TikTok</span>
              <span>15%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: '15%', height: '100%', backgroundColor: 'var(--danger)' }}></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
