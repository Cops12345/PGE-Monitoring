'use client';

import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, User, Briefcase } from 'lucide-react';
import { useState } from 'react';
import AuthVisualPanel from '../components/AuthVisualPanel';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="auth-container">
      {/* Panel kiri — komponen yang sama dengan Login */}
      <AuthVisualPanel />

      {/* Panel kanan — form Create Account */}
      <div className="auth-form-section">
        {/* Logo mobile */}
        <div className="auth-header-mobile">
          <div className="auth-logo-mobile">
            <img src="/logo-pge.png" alt="Pertamina Geothermal Energy" className="pge-logo-img-mobile" />
          </div>
        </div>

        <div className="auth-form-wrapper" style={{ maxWidth: '450px' }}>
          <h2>Create Account</h2>
          <p>Join the PGE media monitoring ecosystem.</p>

          <form onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-icon-wrapper">
                <User size={18} className="input-icon" />
                <input type="text" className="input-field" placeholder="Enter your full name" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Corporate Email</label>
              <div className="input-icon-wrapper">
                <Mail size={18} className="input-icon" />
                <input type="email" className="input-field" placeholder="name@pertamina.com" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <div className="input-icon-wrapper">
                <Briefcase size={18} className="input-icon" />
                <select className="input-field" defaultValue="">
                  <option value="" disabled>Select department</option>
                  <option value="it">IT &amp; Infrastructure</option>
                  <option value="hr">Human Resources</option>
                  <option value="ops">Operations</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-icon-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>
                Must be at least 8 characters with one special symbol.
              </span>
            </div>

            <div className="checkbox-group" style={{ marginTop: '1.5rem' }}>
              <input type="checkbox" id="terms" />
              <label htmlFor="terms">
                I agree to the <a href="#">Terms of Service</a> and{' '}
                <a href="#">Privacy Policy</a> regarding media data handling.
              </label>
            </div>

            <Link href="/dashboard" style={{ textDecoration: 'none' }}>
              <button type="button" className="btn-primary" style={{ marginTop: '1rem' }}>
                Create Account
              </button>
            </Link>

            <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem' }}>
              Already have an account? <Link href="/login">Sign In</Link>
            </div>
          </form>
        </div>

        <div className="auth-footer">
          <span>&copy; 2026 Pertamina Geothermal Energy</span>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <a href="#" style={{ color: 'var(--text-muted)' }}>Support</a>
          </div>
        </div>
      </div>
    </div>
  );
}
