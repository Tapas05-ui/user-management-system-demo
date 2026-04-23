import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const StatCard = ({ label, value, color }) => (
  <div className="card" style={{ borderTop: `3px solid ${color}` }}>
    <div style={{ fontSize: 28, fontWeight: 700, color }}>{value ?? '—'}</div>
    <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}>{label}</div>
  </div>
);

export default function DashboardPage() {
  const { user, isAdminOrManager, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdminOrManager) { setLoading(false); return; }
    const fetchStats = async () => {
      try {
        const [all, admins, managers, users, inactive] = await Promise.all([
          api.get('/users?limit=1'),
          api.get('/users?role=admin&limit=1'),
          api.get('/users?role=manager&limit=1'),
          api.get('/users?role=user&limit=1'),
          api.get('/users?status=inactive&limit=1'),
        ]);
        setStats({
          total: all.data.pagination.total,
          admins: admins.data.pagination.total,
          managers: managers.data.pagination.total,
          users: users.data.pagination.total,
          inactive: inactive.data.pagination.total,
        });
      } catch {
        // stats unavailable
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [isAdminOrManager]);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--gray-900)' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--gray-500)', marginTop: 4 }}>
          You're signed in as <span className="badge badge-{user?.role}" style={{ verticalAlign: 'middle' }}>{user?.role}</span>
        </p>
      </div>

      {isAdminOrManager && (
        <>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--gray-700)', marginBottom: 14 }}>Overview</h2>
          {loading ? (
            <div style={{ display: 'flex', gap: 16 }}>
              {[1,2,3,4].map(i => <div key={i} className="card" style={{ flex: 1, height: 80, background: 'var(--gray-100)' }} />)}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
              <StatCard label="Total users" value={stats?.total} color="var(--primary)" />
              {isAdmin && <StatCard label="Admins" value={stats?.admins} color="#7c3aed" />}
              <StatCard label="Managers" value={stats?.managers} color="#2563eb" />
              <StatCard label="Regular users" value={stats?.users} color="var(--gray-500)" />
              <StatCard label="Inactive" value={stats?.inactive} color="var(--danger)" />
            </div>
          )}
        </>
      )}

      <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--gray-700)', marginBottom: 14 }}>Quick actions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        <Link to="/profile" className="card" style={{ textDecoration: 'none', display: 'block', cursor: 'pointer', transition: 'box-shadow 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>👤</div>
          <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>My Profile</div>
          <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 4 }}>View and update your profile</div>
        </Link>

        {isAdminOrManager && (
          <Link to="/users" className="card" style={{ textDecoration: 'none', display: 'block', cursor: 'pointer', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>👥</div>
            <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>Manage Users</div>
            <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 4 }}>View, create, and edit users</div>
          </Link>
        )}
      </div>
    </div>
  );
}
