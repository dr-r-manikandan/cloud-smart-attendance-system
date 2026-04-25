import { useEffect, useState } from 'react';
import api from '../services/api';

export default function StudentList() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const res = await api.get('/admin/students');
      setRows(res.data);
    } catch {
      setErr('Failed to load students');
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

  async function updateStudent(e) {
    e.preventDefault();

    try {
      setMsg('');
      setErr('');

      await api.put(`/admin/students/${editingId}`, form);

      setMsg('Student updated successfully');
      cancelEdit();
      loadData();
    } catch (e) {
      setErr(e.response?.data?.message || 'Update failed');
    }
  }

  async function deleteStudent(id) {
    if (!window.confirm('Delete this student?')) return;

    try {
      await api.delete(`/admin/students/${id}`);
      setMsg('Student deleted');
      loadData();
    } catch (e) {
      setErr('Delete failed');
    }
  }

  const data = rows.filter(s =>
    (s.name + s.roll_no + s.department_name)
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  return (
    <main className="content">
      <h1>Student List</h1>

      {msg && <div className="alert success">{msg}</div>}
      {err && <div className="alert">{err}</div>}

      {editingId && (
        <form onSubmit={updateStudent} style={{ marginBottom: 20 }}>
          <h3>Edit Student</h3>

          <input
            value={form.name || ''}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="Name"
          />

          <input
            value={form.roll_no || ''}
            onChange={e => setForm({ ...form, roll_no: e.target.value })}
            placeholder="Roll No"
          />

          <input
            value={form.year || ''}
            onChange={e => setForm({ ...form, year: e.target.value })}
            placeholder="Year"
          />

          <input
            value={form.parent_email || ''}
            onChange={e => setForm({ ...form, parent_email: e.target.value })}
            placeholder="Parent Email"
          />

          <button type="submit">Update</button>
          <button type="button" onClick={cancelEdit}>Cancel</button>
        </form>
      )}

      <input
        placeholder="Search student"
        onChange={e => setQ(e.target.value)}
        style={{
          padding: 12,
          borderRadius: 12,
          border: '1px solid #ccc',
          marginBottom: 12
        }}
      />

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Roll</th>
            <th>Dept</th>
            <th>Year</th>
            <th>Parent Email</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.roll_no}</td>
              <td>{s.department_name}</td>
              <td>{s.year}</td>
              <td>{s.parent_email}</td>
              <td>
                <button onClick={() => startEdit(s)}>Edit</button>
                <button onClick={() => deleteStudent(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}