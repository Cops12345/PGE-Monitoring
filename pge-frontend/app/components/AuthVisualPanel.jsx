'use client';

/**
 * AuthVisualPanel — panel kiri halaman Auth (Login & Create Account).
 * Dipakai bersama agar perubahan desain cukup di satu tempat.
 */
export default function AuthVisualPanel() {
  return (
    <div className="auth-image-section">
      {/* Background image */}
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#005A9C',
          backgroundImage: "url('/Bg_Login.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Badge logo — flush pojok kiri-atas, lengkung hanya di pojok kanan-bawah */}
      <div className="auth-logo-badge">
        <img
          src="/logo-pge.png"
          alt="Pertamina Geothermal Energy"
          className="auth-logo-img"
        />
      </div>

      {/* Floating info card — pojok kiri-bawah */}
      <div className="auth-quote-box">
        <h1>PGE Monitoring</h1>
        <p>
          Advanced media intelligence and smart reminder system for the Lahendong
          area. Secure your corporate access today.
        </p>
      </div>
    </div>
  );
}
