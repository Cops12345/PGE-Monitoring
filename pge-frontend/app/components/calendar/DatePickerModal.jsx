'use client';
import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SHORT_DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function calendarDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const days = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({ date: new Date(year, month - 1, daysInPrevMonth - i), inCurrentMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({ date: new Date(year, month, d), inCurrentMonth: true });
  }
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({ date: new Date(year, month + 1, d), inCurrentMonth: false });
  }
  return days;
}

function isSameDay(a, b) {
  return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
}

export default function DatePickerModal({ value, onCancel, onConfirm }) {
  const initial = value instanceof Date && !isNaN(value) ? value : new Date();
  const [selected, setSelected] = useState(initial);
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [manualMode, setManualMode] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const days = calendarDays(viewYear, viewMonth);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onCancel();
  }, [onCancel]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const formatHeader = (d) => `${SHORT_DAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;

  return (
    <div className="picker-backdrop" onClick={onCancel}>
      <div className="picker-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="picker-header">
          <p className="picker-header-sub">{selected.getFullYear()}</p>
          <div className="picker-header-main">
            <h3 className="picker-header-title">{formatHeader(selected)}</h3>
            <button
              className="picker-edit-btn"
              onClick={() => {
                setManualMode(!manualMode);
                if (!manualMode) {
                  const mm = String(selected.getMonth() + 1).padStart(2, '0');
                  const dd = String(selected.getDate()).padStart(2, '0');
                  setManualInput(`${mm}/${dd}/${selected.getFullYear()}`);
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
            <label className="picker-manual-label">Enter date (MM/DD/YYYY)</label>
            <input
              className="picker-manual-input"
              value={manualInput}
              onChange={e => setManualInput(e.target.value)}
              placeholder="MM/DD/YYYY"
              autoFocus
            />
          </div>
        ) : (
          <>
            {/* Month navigation */}
            <div className="picker-nav">
              <span className="picker-nav-label">{MONTHS[viewMonth]} {viewYear}</span>
              <div className="picker-nav-btns">
                <button className="picker-nav-btn" onClick={prevMonth}><ChevronLeft size={18} /></button>
                <button className="picker-nav-btn" onClick={nextMonth}><ChevronRight size={18} /></button>
              </div>
            </div>

            {/* Day headers */}
            <div className="picker-grid">
              {DAYS.map((d, i) => (
                <span key={i} className="picker-day-header">{d}</span>
              ))}
              {days.map((day, i) => {
                const isSelected = day.inCurrentMonth && isSameDay(day.date, selected);
                const isToday = day.inCurrentMonth && isSameDay(day.date, new Date());
                return (
                  <button
                    key={i}
                    disabled={!day.inCurrentMonth}
                    onClick={() => setSelected(day.date)}
                    className={`picker-day${isSelected ? ' picker-day-selected' : ''}${isToday && !isSelected ? ' picker-day-today' : ''}${!day.inCurrentMonth ? ' picker-day-outside' : ''}`}
                  >
                    {day.date.getDate()}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Footer */}
        <div className="picker-footer">
          <button className="picker-footer-btn" onClick={onCancel}>CANCEL</button>
          <button
            className="picker-footer-btn"
            onClick={() => {
              if (manualMode) {
                const parts = manualInput.split('/');
                if (parts.length === 3) {
                  const d = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
                  if (!isNaN(d.getTime())) { onConfirm(d); return; }
                }
                alert('Format tanggal tidak valid. Gunakan MM/DD/YYYY');
                return;
              }
              onConfirm(selected);
            }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
