'use client';
import { useState, useEffect, useCallback } from 'react';
import { Edit2 } from 'lucide-react';

function polarPosition(index, total, radius, center) {
  const angle = (index / total) * 360 - 90;
  const rad = (angle * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(rad),
    y: center + radius * Math.sin(rad),
  };
}

function ClockHand({ angle }) {
  const center = 112;
  const radius = 80;
  const rad = (angle * Math.PI) / 180;
  const endX = center + radius * Math.cos(rad);
  const endY = center + radius * Math.sin(rad);

  return (
    <svg className="clock-hand-svg" width="224" height="224" style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
      {/* Center dot */}
      <circle cx={center} cy={center} r="4" fill="var(--primary)" />
      {/* Line */}
      <line x1={center} y1={center} x2={endX} y2={endY} stroke="var(--primary)" strokeWidth="2" />
      {/* End circle */}
      <circle cx={endX} cy={endY} r="16" fill="var(--primary)" opacity="0.15" />
    </svg>
  );
}

export default function TimePickerModal({ value, onCancel, onConfirm }) {
  const initial = value instanceof Date && !isNaN(value) ? value : new Date();
  const [hour, setHour] = useState(initial.getHours() % 12 || 12);
  const [minute, setMinute] = useState(initial.getMinutes());
  const [period, setPeriod] = useState(initial.getHours() >= 12 ? 'PM' : 'AM');
  const [mode, setMode] = useState('hour');
  const [manualMode, setManualMode] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onCancel();
  }, [onCancel]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const dialSize = 224;
  const center = dialSize / 2;
  const radius = 82;

  const hourNumbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minuteNumbers = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const getAngle = () => {
    if (mode === 'hour') {
      const h = hour === 12 ? 0 : hour;
      return (h / 12) * 360 - 90;
    } else {
      return (minute / 60) * 360 - 90;
    }
  };

  const handleConfirm = () => {
    if (manualMode) {
      const parts = manualInput.split(':');
      if (parts.length === 2) {
        let h = parseInt(parts[0]);
        const m = parseInt(parts[1]);
        if (!isNaN(h) && !isNaN(m) && h >= 1 && h <= 12 && m >= 0 && m <= 59) {
          if (period === 'PM' && h !== 12) h += 12;
          if (period === 'AM' && h === 12) h = 0;
          onConfirm({ hours: h, minutes: m });
          return;
        }
      }
      alert('Format waktu tidak valid. Gunakan HH:MM (contoh: 03:30)');
      return;
    }
    let h24 = hour;
    if (period === 'PM' && hour !== 12) h24 += 12;
    if (period === 'AM' && hour === 12) h24 = 0;
    onConfirm({ hours: h24, minutes: minute });
  };

  return (
    <div className="picker-backdrop" onClick={onCancel}>
      <div className="picker-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="picker-header">
          <p className="picker-header-sub">TIME</p>
          <div className="picker-header-main" style={{ alignItems: 'center' }}>
            <div className="time-display">
              <span
                className={`time-digit${mode === 'hour' ? ' time-digit-active' : ''}`}
                onClick={() => { setMode('hour'); setManualMode(false); }}
              >
                {String(hour).padStart(2, '0')}
              </span>
              <span className="time-colon">:</span>
              <span
                className={`time-digit${mode === 'minute' ? ' time-digit-active' : ''}`}
                onClick={() => { setMode('minute'); setManualMode(false); }}
              >
                {String(minute).padStart(2, '0')}
              </span>
            </div>
            <div className="ampm-toggle">
              <button
                className={`ampm-btn${period === 'AM' ? ' ampm-active' : ''}`}
                onClick={() => setPeriod('AM')}
              >
                AM
              </button>
              <button
                className={`ampm-btn${period === 'PM' ? ' ampm-active' : ''}`}
                onClick={() => setPeriod('PM')}
              >
                PM
              </button>
            </div>
            <button
              className="picker-edit-btn"
              onClick={() => {
                setManualMode(!manualMode);
                if (!manualMode) {
                  setManualInput(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
                }
              }}
              aria-label="Toggle manual input"
            >
              <Edit2 size={16} />
            </button>
          </div>
        </div>

        {manualMode ? (
          <div className="picker-manual">
            <label className="picker-manual-label">Enter time (HH:MM)</label>
            <input
              className="picker-manual-input"
              value={manualInput}
              onChange={e => setManualInput(e.target.value)}
              placeholder="HH:MM"
              autoFocus
            />
          </div>
        ) : (
          /* Clock dial */
          <div className="clock-dial-wrapper">
            <div className="clock-dial" style={{ width: dialSize, height: dialSize }}>
              <ClockHand angle={getAngle()} />
              {(mode === 'hour' ? hourNumbers : minuteNumbers).map((num, i) => {
                const pos = polarPosition(i, 12, radius, center);
                const isActive = mode === 'hour' ? num === hour : num === minute;
                return (
                  <button
                    key={num}
                    onClick={() => {
                      if (mode === 'hour') {
                        setHour(num);
                        setTimeout(() => setMode('minute'), 200);
                      } else {
                        setMinute(num);
                      }
                    }}
                    className={`clock-number${isActive ? ' clock-number-active' : ''}`}
                    style={{ left: pos.x, top: pos.y }}
                  >
                    {mode === 'minute' ? String(num).padStart(2, '0') : num}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="picker-footer">
          <button className="picker-footer-btn" onClick={onCancel}>CANCEL</button>
          <button className="picker-footer-btn" onClick={handleConfirm}>OK</button>
        </div>
      </div>
    </div>
  );
}
