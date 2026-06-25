'use client';

import { useState, useEffect } from 'react';
import { Search, Edit, Trash2, UserPlus } from 'lucide-react';
import { fetchWithAuth } from '../../utils/api';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ nama: '', email: '', role: 'Viewer', password: '' });
  const [editUserId, setEditUserId] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetchWithAuth('http://localhost:5000/api/users');
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editUserId ? `http://localhost:5000/api/users/${editUserId}` : 'http://localhost:5000/api/auth/register';
      const method = editUserId ? 'PUT' : 'POST';

      const res = await fetchWithAuth(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormData({ nama: '', email: '', role: 'Viewer', password: '' });
        setEditUserId(null);
        fetchUsers();
      } else {
        alert(data.message || data.error);
      }
    } catch (err) {
      console.error('Error saving user:', err);
    }
  };

  const handleEdit = (user) => {
    setEditUserId(user.id);
    setFormData({ nama: user.nama, email: user.email, role: user.role || 'Viewer', password: '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus user ini?')) return;
    try {
      const res = await fetchWithAuth(`http://localhost:5000/api/users/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
      } else {
        alert(data.message || data.error);
      }
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  return (
    <>
      <div className="page-header-flex">
        <div>
          <h1>User Management</h1>
          <p>Manage user access, roles, and review system activity logs.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Left Col: Add User Form */}
        <div className="card">
          <div className="card-title">{editUserId ? 'Edit User' : 'Add New User'}</div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">FULL NAME</label>
              <input type="text" className="input-field" placeholder="Name" required value={formData.nama} onChange={e => setFormData({ ...formData, nama: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">EMAIL ADDRESS</label>
              <input type="email" className="input-field" placeholder="@gmail.com" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
            </div>
            {!editUserId && (
              <div className="form-group">
                <label className="form-label">PASSWORD</label>
                <input type="password" className="input-field" placeholder="Password" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">ROLE</label>
              <select className="input-field" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                <option value="Admin">Admin</option>
                <option value="PGE PR">PGE PR</option>
                <option value="Analyst">Analyst</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <button className="btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
              <UserPlus size={18} /> {editUserId ? 'Update User' : 'Create User'}
            </button>
            {editUserId && (
              <button type="button" onClick={() => { setEditUserId(null); setFormData({ nama: '', email: '', role: 'Viewer', password: '' }); }} style={{ marginTop: '0.5rem', width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'white', cursor: 'pointer' }}>
                Cancel
              </button>
            )}
          </form>
        </div>

        {/* Right Col: Users List */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: '1.5rem' }}>
            <span>Active Users</span>
            <div className="search-bar" style={{ width: '250px', backgroundColor: 'white', border: '1px solid var(--border-color)', margin: 0 }}>
              <Search size={16} color="var(--text-muted)" />
              <input type="text" placeholder="Search users..." />
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr style={{ height: '3.5rem' }}>
                <th style={{ width: '80px', verticalAlign: 'middle' }}>USER<br />ID</th>
                <th style={{ verticalAlign: 'middle' }}>NAME</th>
                <th style={{ verticalAlign: 'middle' }}>ROLE</th>
                <th style={{ verticalAlign: 'middle' }}>STATUS</th>
                <th style={{ textAlign: 'right', verticalAlign: 'middle' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)', height: '4.5rem' }}>
                  <td style={{ color: 'var(--text-muted)' }}>
                    <div style={{ width: '40px', wordWrap: 'break-word', lineHeight: '1.2', fontSize: '0.875rem' }}>
                      USR- {String(user.id).padStart(3, '0')}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{user.nama}</div>
                    <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>{user.email}</div>
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      backgroundColor: user.role === 'Admin' || user.role === 'Analyst' ? '#E0F2FE' : '#E2E8F0',
                      color: user.role === 'Admin' || user.role === 'Analyst' ? '#0369A1' : '#475569'
                    }}>
                      {user.role ? user.role.toUpperCase() : 'VIEWER'}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#DCFCE7',
                      color: '#16A34A'
                    }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }}></div> ACTIVE
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button onClick={() => handleEdit(user)} className="icon-btn" style={{ display: 'inline-flex', color: '#4B5563', marginRight: '0.5rem' }}><Edit size={16} /></button>
                    <button onClick={() => handleDelete(user.id)} className="icon-btn" style={{ display: 'inline-flex', color: '#4B5563' }}><Trash2 size={16} /></button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
