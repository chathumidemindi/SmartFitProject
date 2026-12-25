import { useEffect, useState } from 'react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeUserId, setActiveUserId] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/users');
        const data = await res.json();
        if (data.success && data.users) {
          setUsers(data.users);
          if (data.users.length > 0) {
            setActiveUserId(data.users[0]._id);
          }
        } else {
          setError('Failed to load users');
        }
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setError('Could not connect to server');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const activeUser = users.find((u) => u._id === activeUserId);

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-page-header">
          <h2>Users</h2>
          <p>Loading registered users from database...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page">
        <div className="admin-page-header">
          <h2>Users</h2>
          <p style={{ color: '#b91c1c' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Users</h2>
        <p>Oversee customer accounts registered in MongoDB.</p>
      </div>

      <div className="admin-orders-layout">
        {/* Users List */}
        <section className="admin-panel" style={{ minWidth: 0 }}>
          <header>
            <h3>Registered Users ({users.length})</h3>
            <p>All users from MongoDB database.</p>
          </header>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">User ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Role</th>
                  <th scope="col">Registered</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className={user._id === activeUserId ? 'admin-row--active' : ''}
                    onClick={() => setActiveUserId(user._id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{user._id.slice(-8).toUpperCase()}</td>
                    <td><strong>{user.name}</strong></td>
                    <td>{user.email}</td>
                    <td>{user.phone || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>
                      <span className={`admin-pill ${user.role === 'admin' ? 'admin-pill--success' : ''}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-table-empty">
                      No registered users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* User Detail Panel */}
        {activeUser && (
          <section className="admin-panel" style={{ minWidth: 0 }}>
            <header>
              <h3>{activeUser.name}</h3>
              <p>Account details and body profile.</p>
            </header>
            <div className="admin-form-grid">
              <label>
                User ID
                <input value={activeUser._id} readOnly />
              </label>
              <label>
                Name
                <input value={activeUser.name} readOnly />
              </label>
              <label>
                Email
                <input value={activeUser.email} readOnly />
              </label>
              <label>
                Phone
                <input value={activeUser.phone || '—'} readOnly />
              </label>
              <label>
                Role
                <input value={activeUser.role} readOnly style={{ textTransform: 'capitalize' }} />
              </label>
              <label>
                Registered
                <input value={new Date(activeUser.createdAt).toLocaleDateString()} readOnly />
              </label>
              {activeUser.bodyProfile && (
                <>
                  <label>
                    Body Type
                    <input value={activeUser.bodyProfile.bodyType || '—'} readOnly />
                  </label>
                  <label>
                    Skin Tone
                    <input value={activeUser.bodyProfile.skinTone || '—'} readOnly style={{ textTransform: 'capitalize' }} />
                  </label>
                  <label>
                    Gender Preference
                    <input value={activeUser.bodyProfile.genderPreference || '—'} readOnly style={{ textTransform: 'capitalize' }} />
                  </label>
                  <label>
                    Confidence
                    <input value={`${activeUser.bodyProfile.confidence ?? '—'}%`} readOnly />
                  </label>
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
