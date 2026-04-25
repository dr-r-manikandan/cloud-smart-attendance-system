import { useEffect, useState } from 'react';
import api from '../services/api';

export default function StaffList() {
  const [rows, setRows] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const res = await api.get('/admin/staff');
      setRows(res.data);
    } catch {
      setErr('Failed to load staff');
    }
  }

  function startEdit(s) {
    setEditingId(s.id);
    setForm({ ...s });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({});
  }

  async function updateStaff(e) {
    e.preventDefault();

    try {
      setMsg('');
      setErr('');

      await api.put(`/admin/staff/${editingId}`, form);

      setMsg('Staff updated successfully');
      cancelEdit();
      loadData();
    } catch (e) {
      setErr(e.response?.data?.message || 'Update failed');
    }
  }

  async function deleteStaff(id) {
    if (!window.confirm('Delete this staff?')) return;

    try {
      await api.delete(`/admin/staff/${id}`);
      setMsg('Staff deleted');
      loadData();
    } catch {
      setErr('Delete failed');
    }
  }

  return (
    <main className="content">
      <h1>Staff List</h1>

      {msg && <div className="alert success">{msg}</div>}
      {err && <div className="alert">{err}</div>}

      {editingId && (
        <form onSubmit={updateStaff} style={{ marginBottom: 20 }}>
          <h3>Edit Staff</h3>

          <input
            value={form.name || ''}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name"
          />

          <input
            value={form.email || ''}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
          />

          <input
            value={form.department_id || ''}
            onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            placeholder="Department ID"
          />

          <select
            value={form.status || 'Active'}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button type="submit">Update</button>
          <button type="button" onClick={cancelEdit}>Cancel</button>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.department_name}</td>
              <td>{s.status}</td>
              <td>
                <button onClick={() => startEdit(s)}>Edit</button>
                <button onClick={() => deleteStaff(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}