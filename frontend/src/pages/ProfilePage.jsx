import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUserInContext } = useAuth();

  const [form, setForm] = useState({ name: user?.name || '', currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((err) => ({ ...err, [e.target.name]: '' }));
  };

  const validateInfo = () => {
    const e = {};
    if (!form.name.trim() || form.name.length < 2) e.name = 'Name must be at least 2 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePassword = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Current password required';
    if (!form.newPassword || form.newPassword.length < 6) e.newPassword = 'New password must be at least 6 characters';
    if (form.newPassword !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    if (!validateInfo()) return;
    setLoading(true);
    try {
      const { data } = await api.put(`/users/${user._id}`, { name: form.name });
      updateUserInContext(data.data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;
    setLoading(true);
    try {
      await api.put(`/users/${user._id}`, { password: form.newPassword });
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
      toast.success('Password updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--gray-900)' }}>My Profile</h1>
        <p className="text-muted text-sm" style={{ marginTop: 4 }}>Manage your personal information</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, maxWidth: 800 }}>
        {/* Info card */}
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Personal information</h2>
          <p className="text-sm text-muted" style={{ marginBottom: 20 }}>You cannot change your email or role.</p>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Role</div>
            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Email</div>
            <div style={{ color: 'var(--gray-600)', fontSize: 14 }}>{user?.email}</div>
          </div>

          <form onSubmit={handleUpdateInfo}>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input name="name" className="form-input" value={form.name} onChange={handleChange} />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : 'Save changes'}
            </button>
          </form>
        </div>

        {/* Password card */}
        <div className="card">
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Change password</h2>
          <p className="text-sm text-muted" style={{ marginBottom: 20 }}>Choose a strong password of at least 6 characters.</p>

          <form onSubmit={handleUpdatePassword}>
            <div className="form-group">
              <label className="form-label">Current password</label>
              <input name="currentPassword" type="password" className="form-input" value={form.currentPassword} onChange={handleChange} placeholder="••••••••" />
              {errors.currentPassword && <p className="form-error">{errors.currentPassword}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">New password</label>
              <input name="newPassword" type="password" className="form-input" value={form.newPassword} onChange={handleChange} placeholder="Min. 6 characters" />
              {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm new password</label>
              <input name="confirmPassword" type="password" className="form-input" value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" />
              {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Updating...</> : 'Update password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
