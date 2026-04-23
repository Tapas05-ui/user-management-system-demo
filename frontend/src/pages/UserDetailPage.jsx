import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import UserFormModal from '../components/users/UserFormModal';

const Field = ({ label, value }) => (
  <div style={{ marginBottom: 16 }}>
    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
    <div style={{ color: 'var(--gray-800)', fontSize: 14 }}>{value || '—'}</div>
  </div>
);

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUser = async () => {
    try {
      const { data } = await api.get(`/users/${id}`);
      setUser(data.data);
    } catch {
      toast.error('User not found');
      navigate('/users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUser(); }, [id]);

  const handleUpdate = async (payload) => {
    setActionLoading(true);
    try {
      const { data } = await api.put(`/users/${id}`, payload);
      setUser(data.data);
      setShowEdit(false);
      toast.success('User updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!user) return null;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/users')}>← Back</button>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)' }}>User details</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Profile */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Profile</h2>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>Edit</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid var(--gray-100)' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: 'var(--primary-light)', color: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 20,
            }}>
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{user.name}</div>
              <div style={{ color: 'var(--gray-500)', fontSize: 13 }}>{user.email}</div>
            </div>
          </div>
          <Field label="Role" value={<span className={`badge badge-${user.role}`}>{user.role}</span>} />
          <Field label="Status" value={<span className={`badge badge-${user.status}`}>{user.status}</span>} />
        </div>

        {/* Audit info */}
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>Audit information</h2>
          <Field label="User ID" value={<code style={{ fontSize: 12, color: 'var(--gray-500)', background: 'var(--gray-100)', padding: '2px 6px', borderRadius: 4 }}>{user._id}</code>} />
          <Field label="Created at" value={new Date(user.createdAt).toLocaleString()} />
          <Field label="Last updated" value={new Date(user.updatedAt).toLocaleString()} />
          <Field
            label="Created by"
            value={user.createdBy ? `${user.createdBy.name} (${user.createdBy.email})` : 'Self-registered'}
          />
          <Field
            label="Last updated by"
            value={user.updatedBy ? `${user.updatedBy.name} (${user.updatedBy.email})` : '—'}
          />
        </div>
      </div>

      {showEdit && (
        <UserFormModal user={user} onClose={() => setShowEdit(false)} onSubmit={handleUpdate} loading={actionLoading} />
      )}
    </div>
  );
}
