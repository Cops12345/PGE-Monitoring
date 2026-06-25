'use client';

import { ChevronLeft, ChevronRight, UploadCloud, Calendar as CalendarIcon, Clock, Settings, AlertTriangle, CheckCircle, XCircle, Edit2, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchWithAuth } from '../../utils/api';
import DatePickerModal from '../../components/calendar/DatePickerModal';
import TimePickerModal from '../../components/calendar/TimePickerModal';

export default function SmartCalendar() {
  const [events, setEvents] = useState([]);
  const [viewMode, setViewMode] = useState('month'); // 'month' atau 'week'

  const today = new Date();
  const formatForDateInput = (date) => {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
  };

  const formatForTimeInput = (date) => {
    const d = new Date(date);
    let hours = '' + d.getHours();
    let minutes = '' + d.getMinutes();

    if (hours.length < 2) hours = '0' + hours;
    if (minutes.length < 2) minutes = '0' + minutes;

    return [hours, minutes].join(':');
  };

  const [formData, setFormData] = useState({
    title: '',
    date: formatForDateInput(today),
    time: formatForTimeInput(today),
    endTime: formatForTimeInput(new Date(today.getTime() + 60 * 60 * 1000))
  });

  const [conflictAlert, setConflictAlert] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editingEventId, setEditingEventId] = useState(null);

  const handleToggleStatus = async (eventId, newStatus) => {
    try {
      const res = await fetchWithAuth(`http://localhost:5000/api/calendar/event/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setEvents(events.map(e => e.id === eventId ? { ...e, status: newStatus } : e));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditEvent = (eventToEdit) => {
    const d = new Date(eventToEdit.start_time);
    const endD = new Date(eventToEdit.end_time);
    setFormData({
      title: eventToEdit.title,
      date: formatForDateInput(d),
      time: formatForTimeInput(d),
      endTime: formatForTimeInput(endD)
    });
    setEditingEventId(eventToEdit.id);
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus jadwal ini?')) return;
    try {
      const res = await fetchWithAuth(`http://localhost:5000/api/calendar/event/${eventId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setEvents(events.filter(e => e.id !== eventId));
        alert('Jadwal berhasil dihapus!');
      } else {
        alert('Gagal menghapus: ' + (data.message || 'Error server'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = () => {
    fetchWithAuth('http://localhost:5000/api/calendar/events')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const eventsWithStatus = data.data.map(e => ({ ...e, status: e.status || 'pending' }));
          setEvents(eventsWithStatus);
        }
      })
      .catch(err => console.error('Error fetching schedules:', err));
  };

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => {
    let day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthName = currentMonth.toLocaleString('default', { month: 'long' });

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    if (!formData.title) {
      alert('Event Name cannot be empty');
      return;
    }

    const startDateTime = new Date(`${formData.date}T${formData.time}`);
    const endDateTime = new Date(`${formData.date}T${formData.endTime}`);

    if (endDateTime <= startDateTime) {
      alert("Waktu selesai harus lebih lambat dari waktu mulai");
      return;
    }

    const formatMySQLDate = (d) => {
      const pad = (n) => n < 10 ? '0' + n : n;
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };

    const payload = {
      title: formData.title,
      location: 'Meeting Room A',
      activity_type: 'Meeting',
      start_time: formatMySQLDate(startDateTime),
      end_time: formatMySQLDate(endDateTime)
    };

    if (editingEventId) {
      try {
        const res = await fetchWithAuth(`http://localhost:5000/api/calendar/event/${editingEventId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          alert('Jadwal berhasil diperbarui!');
          setFormData({ title: '', date: formatForDateInput(new Date()), time: formatForTimeInput(new Date()), endTime: formatForTimeInput(new Date(new Date().getTime() + 60 * 60 * 1000)) });
          setEditingEventId(null);
          setSelectedDate(new Date(startDateTime));
          setCurrentMonth(new Date(startDateTime.getFullYear(), startDateTime.getMonth(), 1));
          fetchSchedules();
        }
      } catch (err) {
        console.error(err);
      }
      return;
    }

    fetchWithAuth('http://localhost:5000/api/calendar/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          if (data.isOverlapping) {
            setConflictAlert({ msg: data.message, conflicts: data.conflicts });
          } else {
            setConflictAlert(null);
            alert('Jadwal berhasil ditambahkan!');
            setFormData({ title: '', date: formatForDateInput(new Date()), time: formatForTimeInput(new Date()), endTime: formatForTimeInput(new Date(new Date().getTime() + 60 * 60 * 1000)) });
            setSelectedDate(new Date(startDateTime));
          }
          fetchSchedules();
        }
      })
      .catch(err => console.error(err));
  };

  const renderSingleCell = (d, isCurrentMonth = true, customDate = null, isWeekMode = false) => {
    const date = customDate || new Date(year, month, d);
    const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
    const isToday = date.toDateString() === new Date().toDateString();

    const dateEvents = events.filter(e => {
      const eventDate = new Date(e.start_time);
      return eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear();
    });

    return (
      <div
        key={date.toISOString() + d}
        className={`calendar-cell ${isSelected ? 'active' : ''}`}
        onClick={() => {
          setSelectedDate(date);
          setFormData(prev => ({ ...prev, date: formatForDateInput(date) }));
        }}
        style={{
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          position: 'relative',
          height: isWeekMode ? '140px' : '105px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          padding: '8px',
          boxSizing: 'border-box',
          overflow: 'hidden',
          borderRadius: '8px',
          border: isSelected ? '2px solid var(--primary)' : '1px solid #f0f0f0',
          backgroundColor: isSelected ? '#f8fafc' : 'white',
          opacity: isCurrentMonth ? 1 : 0.4
        }}
      >
        <div className="calendar-date" style={
          isToday ? {
            backgroundColor: 'var(--primary)',
            color: 'white',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.8rem',
            margin: '0 auto 6px auto',
            flexShrink: 0
          } : {
            color: isSelected ? 'var(--primary)' : 'inherit',
            fontWeight: isSelected ? 700 : 500,
            fontSize: '0.8rem',
            textAlign: 'center',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 6px auto',
            flexShrink: 0
          }
        }>
          {date.getDate()}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', overflow: 'hidden', flexGrow: 1 }}>
          {dateEvents.slice(0, isWeekMode ? 3 : 2).map((e, index) => {
            let eventClass = "event-pending";
            let showIcon = false;
            if (e.status === 'completed') eventClass = "event-completed";
            else if (e.status === 'cancelled' || e.title.toLowerCase().includes('conflict')) { eventClass = "event-conflict"; showIcon = true; }
            else if (e.title.toLowerCase().includes('visit')) eventClass = "event-progress";

            return (
              <div key={index} className={`calendar-event ${eventClass}`} title={e.title} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.2rem', padding: '4px 6px', fontSize: '0.68rem', borderRadius: '4px', height: '18px', flexShrink: 0 }}>
                {showIcon && <AlertTriangle size={10} style={{ flexShrink: 0 }} />}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.title}</span>
              </div>
            );
          })}
          {dateEvents.length > (isWeekMode ? 3 : 2) && (
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 'auto', fontWeight: 600 }}>
              +{dateEvents.length - (isWeekMode ? 3 : 2)} more
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCalendarDays = () => {
    const days = [];

    if (viewMode === 'month') {
      for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} className="calendar-cell" style={{ border: 'none', backgroundColor: 'transparent', height: '105px' }}></div>);
      }
      for (let d = 1; d <= daysInMonth; d++) {
        days.push(renderSingleCell(d, true));
      }
    } else {
      const startOfWeek = new Date(selectedDate);
      const dayIndex = startOfWeek.getDay();
      const diffToMonday = dayIndex === 0 ? -6 : 1 - dayIndex;
      startOfWeek.setDate(startOfWeek.getDate() + diffToMonday);

      for (let i = 0; i < 7; i++) {
        const iterationDate = new Date(startOfWeek);
        iterationDate.setDate(startOfWeek.getDate() + i);
        const isCurrentMonth = iterationDate.getMonth() === month;
        days.push(renderSingleCell(iterationDate.getDate(), isCurrentMonth, iterationDate, true));
      }
    }
    return days;
  };

  const handlePrevRange = () => {
    if (viewMode === 'month') {
      setCurrentMonth(new Date(year, month - 1, 1));
    } else {
      const newSelected = new Date(selectedDate);
      newSelected.setDate(selectedDate.getDate() - 7);
      setSelectedDate(newSelected);
      setCurrentMonth(new Date(newSelected.getFullYear(), newSelected.getMonth(), 1));
    }
  };

  const handleNextRange = () => {
    if (viewMode === 'month') {
      setCurrentMonth(new Date(year, month + 1, 1));
    } else {
      const newSelected = new Date(selectedDate);
      newSelected.setDate(selectedDate.getDate() + 7);
      setSelectedDate(newSelected);
      setCurrentMonth(new Date(newSelected.getFullYear(), newSelected.getMonth(), 1));
    }
  };

  return (
    <>
      <div className="page-header-flex">
        <div>
          <h1>Media Monitoring & Smart Reminder</h1>
          <p>Manage your corporate events and automated reminders.</p>
        </div>
      </div>

      <div className="calendar-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                  {viewMode === 'month' ? `${monthName} ${year}` : `Week of ${selectedDate.toLocaleDateString('default', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                </h2>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button className="icon-btn" onClick={handlePrevRange} style={{ border: '1px solid var(--border-color)', cursor: 'pointer' }}><ChevronLeft size={16} /></button>
                  <button className="icon-btn" onClick={handleNextRange} style={{ border: '1px solid var(--border-color)', cursor: 'pointer' }}><ChevronRight size={16} /></button>
                </div>
              </div>

              <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden', backgroundColor: 'var(--bg-main)' }}>
                <button
                  onClick={() => setViewMode('month')}
                  style={{ padding: '0.5rem 1.25rem', background: viewMode === 'month' ? 'white' : 'transparent', border: 'none', color: viewMode === 'month' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: viewMode === 'month' ? 600 : 500, borderRight: '1px solid var(--border-color)', cursor: 'pointer', boxShadow: viewMode === 'month' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', transition: 'all 0.15s' }}
                >
                  Month
                </button>
                <button
                  onClick={() => setViewMode('week')}
                  style={{ padding: '0.5rem 1.25rem', background: viewMode === 'week' ? 'white' : 'transparent', border: 'none', color: viewMode === 'week' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: viewMode === 'week' ? 600 : 500, cursor: 'pointer', boxShadow: viewMode === 'week' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', transition: 'all 0.15s' }}
                >
                  Week
                </button>
              </div>
            </div>

            <div className="calendar-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.5rem' }}>
              {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
                <div key={day} className="calendar-day-header" style={{ textAlign: 'center', fontWeight: 600, fontSize: '0.75rem', color: 'var(--text-muted)', paddingBottom: '0.5rem' }}>{day}</div>
              ))}
              {renderCalendarDays()}
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', alignItems: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span className="legend-dot" style={{ backgroundColor: '#10B981' }}></span> Completed</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span className="legend-dot" style={{ backgroundColor: '#F59E0B' }}></span> In Progress</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span className="legend-dot" style={{ backgroundColor: '#3B82F6' }}></span> Pending</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span className="legend-dot" style={{ backgroundColor: '#EF4444' }}></span> Conflict / Cancelled</div>
            </div>
          </div>

          {conflictAlert && (
            <div className="alert-banner" style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5' }}>
              <div className="alert-content" style={{ color: '#B91C1C' }}>
                <AlertTriangle size={24} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>Schedule Conflict Detected</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 400, marginTop: '0.25rem' }}>{conflictAlert.msg}</div>
                </div>
              </div>
              <button onClick={() => setConflictAlert(null)} className="btn-danger" style={{ padding: '0.5rem 1.5rem', borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                Dismiss
              </button>
            </div>
          )}

          {selectedDate && (
            <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <CalendarIcon size={18} color="var(--primary)" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                  Events for {selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                </h3>
              </div>

              {events.filter(e => {
                const eventDate = new Date(e.start_time);
                return eventDate.getDate() === selectedDate.getDate() &&
                  eventDate.getMonth() === selectedDate.getMonth() &&
                  eventDate.getFullYear() === selectedDate.getFullYear();
              }).length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {events.filter(e => {
                    const eventDate = new Date(e.start_time);
                    return eventDate.getDate() === selectedDate.getDate() &&
                      eventDate.getMonth() === selectedDate.getMonth() &&
                      eventDate.getFullYear() === selectedDate.getFullYear();
                  }).map(e => {
                    const startTime = new Date(e.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    const endTime = new Date(e.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return (
                      <div key={e.id} style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.75rem', opacity: e.status === 'cancelled' ? 0.6 : 1, transition: 'all 0.2s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ fontWeight: 600, color: e.status === 'completed' ? 'var(--text-muted)' : 'var(--text-main)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: e.status === 'completed' || e.status === 'cancelled' ? 'line-through' : 'none' }}>
                              {e.title}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                              <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                              {startTime} - {endTime} • {e.location || 'No Location specified'}
                            </div>
                          </div>
                          <div style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--bg-main)', color: 'var(--primary)' }}>
                            {e.activity_type || 'Event'}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                          <button onClick={() => handleToggleStatus(e.id, e.status === 'completed' ? 'pending' : 'completed')} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', border: '1px solid', borderColor: e.status === 'completed' ? '#10B981' : 'var(--border-color)', backgroundColor: e.status === 'completed' ? '#10B981' : 'transparent', color: e.status === 'completed' ? 'white' : 'var(--text-main)', transition: 'all 0.2s' }}>
                            <CheckCircle size={14} /> {e.status === 'completed' ? 'Completed' : 'Mark Complete'}
                          </button>
                          <button onClick={() => handleToggleStatus(e.id, e.status === 'cancelled' ? 'pending' : 'cancelled')} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', border: '1px solid', borderColor: e.status === 'cancelled' ? '#EF4444' : 'var(--border-color)', backgroundColor: e.status === 'cancelled' ? '#EF4444' : 'transparent', color: e.status === 'cancelled' ? 'white' : 'var(--text-main)', transition: 'all 0.2s' }}>
                            <XCircle size={14} /> {e.status === 'cancelled' ? 'Cancelled' : 'Cancel Event'}
                          </button>
                          <button onClick={() => handleEditEvent(e)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: 'var(--text-main)', marginLeft: 'auto', transition: 'all 0.2s' }}>
                            <Edit2 size={14} /> Edit
                          </button>
                          <button onClick={() => handleDeleteEvent(e.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: '#EF4444', transition: 'all 0.2s' }}>
                            <Trash2 size={14} /> Hapus
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ padding: '1.5rem 1rem', textAlign: 'center', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
                  <CalendarIcon size={24} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                  <p style={{ fontSize: '0.875rem' }}>No events scheduled for this date.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-title" style={{ fontSize: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={18} color="var(--primary)" /> AI Automation
              </div>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              System automatically converts schedules into reminders using OCR and AI Processing.
            </p>
            <div className="upload-zone">
              <UploadCloud size={32} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
              <div style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: '0.5rem' }}>Drop your document here</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>PDF, PNG, JPG ACCEPTED</div>
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <div className="card-title" style={{ fontSize: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarIcon size={18} color="var(--primary)" /> Configuration
              </div>
            </div>

            <form onSubmit={handleUpdateEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
              <div>
                <label className="form-label" style={{ fontWeight: 500 }}>Event Name</label>
                <input type="text" placeholder="Postingan/Konten" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="input-field" style={{ paddingLeft: '1rem', width: '100%', boxSizing: 'border-box' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: 500 }}>Date</label>
                  <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="input-field" style={{ paddingLeft: '0.5rem', width: '100%', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label className="form-label" style={{ fontWeight: 500 }}>Start Time</label>
                  <input type="time" value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} className="input-field" style={{ paddingLeft: '0.5rem', width: '100%', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label className="form-label" style={{ fontWeight: 500 }}>End Time</label>
                  <input type="time" value={formData.endTime} onChange={e => setFormData({ ...formData, endTime: e.target.value })} className="input-field" style={{ paddingLeft: '0.5rem', width: '100%', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 500 }}>Reminder Trigger</label>
                <select className="input-field" style={{ paddingLeft: '1rem', width: '100%', boxSizing: 'border-box' }} defaultValue="1 Day Before">
                  <option value="1 Day Before">1 Day Before</option>
                  <option value="1 Hour Before">1 Hour Before</option>
                  <option value="At Time of Event">At Time of Event</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <button type="button" onClick={() => { setFormData({ ...formData, title: '', date: formatForDateInput(new Date()), time: formatForTimeInput(new Date()), endTime: formatForTimeInput(new Date(new Date().getTime() + 60 * 60 * 1000)) }); setEditingEventId(null); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontWeight: 500, cursor: 'pointer' }}>Discard</button>
                <button type="submit" className="btn-primary" style={{ width: 'auto' }}>{editingEventId ? 'Save Changes' : 'Update Event'}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}