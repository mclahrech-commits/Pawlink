import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard,Flag,ShieldCheck, Users, Store, Stethoscope, BarChart2, LogOut, Search, Bell, Settings, User } from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={17} />, label: 'Overview',        route: '/admin'         },
  { icon: <Users size={17} />,           label: 'User Management', route: '/admin/users'   },
  { icon: <Store size={17} />,           label: 'Shops',           route: '/admin/shops'   },
  { icon: <Stethoscope size={17} />,     label: 'Vets',            route: '/admin/vets'    },
  { icon: <ShieldCheck size={17} />,     label: 'Verification',    route: '/admin/verification' },
  { icon: <User size={17} />,            label: 'Profile',         route: '/admin/profile' },
  { icon: <Flag size={17} />,            label: 'Flagged Reports', route: '/admin/reports' },
];

const roleConfig = {
  user: { color: '#3A5A40', bg: 'rgba(88,129,87,0.1)' },
  admin: { color: '#c2185b', bg: 'rgba(193,24,91,0.1)' },
  veterinarian: { color: '#388e3c', bg: 'rgba(56,142,60,0.1)' },
  petshop: { color: '#f57c00', bg: 'rgba(245,124,0,0.1)' },
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterRole, setFilterRole] = useState("all");
  const [activeNav, setActiveNav] = useState("User Management");
  const [search, setSearch] = useState("");
  const [admin, setAdmin] = useState({ name: 'Admin', role: 'Super Admin', photo: '/vet-default.jpg' });
  const navigate = useNavigate();

  // Load admin data
  useEffect(() => {
    const loadAdmin = () => {
  try {
    const cached = localStorage.getItem('user')
    if (cached) {
      const parsed = JSON.parse(cached)
      
      // Try every common field name your backend might use
      const rawPhoto = parsed.photo || parsed.avatar || parsed.profilePicture || parsed.profileImage || parsed.image || parsed.picture || parsed.img || parsed.userPhoto || ''
      
      // If it's a relative path (e.g., "uploads/123.jpg"), prepend your API base URL
      const photoUrl = rawPhoto 
        ? (rawPhoto.startsWith('http') ? rawPhoto : `http://localhost:3000/${rawPhoto.replace(/^\//, '')}`)
        : '/vet-default.jpg'
      
      setAdmin({
        name: parsed.name || parsed.username || parsed.email || parsed.fullName || 'Admin',
        role: parsed.role || parsed.type || parsed.userType || 'Super Admin',
        photo: photoUrl
      })
      return
    }
    
    // Fallback: decode JWT payload
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const payload = JSON.parse(window.atob(base64))
        
        const rawPhoto = payload.photo || payload.avatar || payload.profilePicture || payload.profileImage || payload.image || ''
        const photoUrl = rawPhoto
          ? (rawPhoto.startsWith('http') ? rawPhoto : `http://localhost:3000/${rawPhoto.replace(/^\//, '')}`)
          : '/vet-default.jpg'
        
        setAdmin({
          name: payload.name || payload.username || payload.email || payload.fullName || 'Admin',
          role: payload.role || payload.type || 'Super Admin',
          photo: photoUrl
        })
      } catch (e) { console.log('Token decode failed', e) }
    }
  } catch (err) { console.error('Error loading admin:', err) }
};
    loadAdmin();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token. Please login first.");
        navigate("/admin/login");
        return;
      }

      const response = await fetch("http://localhost:3000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to fetch users");
        return;
      }

      setUsers(data.data);
      setError(null);
    } catch (err) {
      setError("Error fetching users: " + err.message);
      console.error("❌ Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const banUser = async (userId) => {
    if (!window.confirm("Are you sure you want to ban this user?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3000/api/admin/users/${userId}/ban`,
        { method: "PUT", headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.ok) {
        fetchUsers();
        alert("User banned successfully");
      } else {
        alert("Failed to ban user");
      }
    } catch (err) {
      console.error("❌ Error banning user:", err);
    }
  };

  const unbanUser = async (userId) => {
    if (!window.confirm("Are you sure you want to unban this user?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3000/api/admin/users/${userId}/unban`,
        { method: "PUT", headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.ok) {
        fetchUsers();
        alert("User unbanned successfully");
      } else {
        alert("Failed to unban user");
      }
    } catch (err) {
      console.error("❌ Error unbanning user:", err);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? This cannot be undone.")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3000/api/admin/users/${userId}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.ok) {
        fetchUsers();
        alert("User deleted successfully");
      } else {
        alert("Failed to delete user");
      }
    } catch (err) {
      console.error("❌ Error deleting user:", err);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchRole = filterRole === "all" || u.role === filterRole;
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) || 
                       u.email?.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const stats = {
    total: users.length,
    banned: users.filter(u => u.isBanned).length,
    admins: users.filter(u => u.role === 'admin').length,
    vets: users.filter(u => u.role === 'veterinarian').length,
    shops: users.filter(u => u.role === 'petshop').length,
    regular: users.filter(u => u.role === 'user').length,
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Manrope, sans-serif', backgroundColor: '#F0EDE6', marginTop: '-70px' }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .nav-btn:hover { background-color: rgba(88,129,87,0.12) !important; }
        .user-row:hover { background-color: rgba(255,255,255,0.8) !important; }
        .action-btn:hover { opacity: 0.8 !important; }
        * { box-sizing: border-box; }
        input:focus { outline: none; }
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width: '240px', flexShrink: 0, background: 'linear-gradient(160deg, #3A5A40 0%, #588157 60%, #A3B18A 100%)', display: 'flex', flexDirection: 'column', padding: '28px 16px', gap: '6px', position: 'sticky', top: 0, height: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px', marginBottom: '28px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.4)', flexShrink: 0 }}>
            <img src='/logo.jpg' alt='logo' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '400', color: 'white', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Pawlink</h1>
        </div>

        {NAV_ITEMS.map(item => (
          <button key={item.label} className='nav-btn' onClick={() => { setActiveNav(item.label); navigate(item.route) }}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '13px', fontWeight: '600', textAlign: 'left', transition: 'background-color 0.2s', backgroundColor: activeNav === item.label ? 'rgba(255,255,255,0.22)' : 'transparent', color: 'white' }}>
            {item.icon} {item.label}
          </button>
        ))}

        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
<img 
  src={admin.photo} 
  alt='admin' 
  onError={(e) => { e.target.src = '/vet-default.jpg' }}
  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }} 
/>          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{admin.name}</p>
            <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>{admin.role}</p>
          </div>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', padding: '4px', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'white'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto' }}>
        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '100px', padding: '10px 18px', backdropFilter: 'blur(8px)' }}>
            <Search size={15} color='#aaa' />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search users by name or email...'
              style={{ border: 'none', background: 'transparent', fontSize: '13px', color: '#2d3a2e', width: '100%', fontFamily: 'Manrope, sans-serif' }} />
          </div>
          <button style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={18} color='#3A5A40' /></button>
          <button style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Settings size={18} color='#3A5A40' /></button>
        </div>

        {/* Heading */}
        <div style={{ marginBottom: '24px', animation: 'fadeUp 0.4s ease forwards', opacity: 0 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: '2rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>User Management</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#8a9a8c' }}>View and manage all users in the system.</p>
        </div>

        {/* Stats pills */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.05s', opacity: 0 }}>
          {[
            { label: 'Total Users', value: stats.total, color: '#3A5A40', bg: 'rgba(88,129,87,0.1)' },
            { label: 'Admins', value: stats.admins, color: '#c2185b', bg: 'rgba(193,24,91,0.1)' },
            { label: 'Vets', value: stats.vets, color: '#388e3c', bg: 'rgba(56,142,60,0.1)' },
            { label: 'Shops', value: stats.shops, color: '#f57c00', bg: 'rgba(245,124,0,0.1)' },
            { label: 'Banned', value: stats.banned, color: '#c0392b', bg: 'rgba(192,57,43,0.1)' },
          ].map(p => (
            <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '100px', backgroundColor: p.bg, border: `1px solid ${p.color}22` }}>
              <span style={{ fontSize: '18px', fontWeight: '800', color: p.color }}>{p.value}</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: p.color }}>{p.label}</span>
            </div>
          ))}
        </div>

        {/* Filter controls */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.1s', opacity: 0 }}>
          {['all', 'user', 'admin', 'veterinarian', 'petshop'].map(role => (
            <button key={role} onClick={() => setFilterRole(role)}
              style={{ padding: '7px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', transition: 'all 0.15s', backgroundColor: filterRole === role ? '#3A5A40' : 'rgba(255,255,255,0.7)', color: filterRole === role ? 'white' : '#5a6a5c' }}>
              {role === 'all' ? 'All Users' : role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <button onClick={fetchUsers}
            style={{ padding: '7px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '700', backgroundColor: 'rgba(255,255,255,0.7)', color: '#3A5A40', transition: 'all 0.15s' }}>
            🔄 Refresh
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div style={{ backgroundColor: 'rgba(192,57,43,0.1)', border: '1px solid rgba(192,57,43,0.2)', padding: '16px', borderRadius: '12px', marginBottom: '20px', color: '#c0392b', fontSize: '13px', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.15s', opacity: 0 }}>
            {error}
          </div>
        )}

        {/* Users table */}
        <div style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(8px)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.9)', boxShadow: '0 2px 12px rgba(58,90,64,0.06)', overflow: 'hidden', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.2s', opacity: 0 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#aaa', fontSize: '14px' }}>
              <p style={{ margin: 0 }}>Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#aaa', fontSize: '14px' }}>
              <Users size={32} style={{ marginBottom: '12px', opacity: 0.3 }} />
              <p style={{ margin: 0 }}>No users found.</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Name</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Email</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Role</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Verified</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Contact</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#333', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '0.5px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id} className='user-row' style={{ borderBottom: '1px solid #e0e0e0', transition: 'background-color 0.3s ease', backgroundColor: user.isBanned ? 'rgba(192,57,43,0.05)' : 'transparent' }}>
                    <td style={{ padding: '1rem', color: '#333', fontWeight: 600 }}>{user.name || 'N/A'}</td>
                    <td style={{ padding: '1rem', color: '#667eea', fontFamily: 'Courier New, monospace', fontSize: '0.9rem' }}>{user.email}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ display: 'inline-block', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, textTransform: 'capitalize', backgroundColor: roleConfig[user.role]?.bg, color: roleConfig[user.role]?.color }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ display: 'inline-block', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, backgroundColor: user.isBanned ? 'rgba(192,57,43,0.1)' : 'rgba(52,168,60,0.1)', color: user.isBanned ? '#c0392b' : '#34a83c' }}>
                        {user.isBanned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ display: 'inline-block', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, backgroundColor: user.verified ? 'rgba(52,168,60,0.1)' : 'rgba(192,57,43,0.1)', color: user.verified ? '#34a83c' : '#c0392b' }}>
                        {user.verified ? '✓ Yes' : '✗ No'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#6a7a6c', fontSize: '0.9rem' }}>{user.contact || 'N/A'}</td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      {user.isBanned ? (
                        <button className='action-btn' onClick={() => unbanUser(user._id)}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', border: 'none', backgroundColor: '#34a83c', color: 'white', transition: 'opacity 0.3s ease' }}>
                          Unban
                        </button>
                      ) : (
                        <button className='action-btn' onClick={() => banUser(user._id)}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', border: 'none', backgroundColor: '#f59e0b', color: 'white', transition: 'opacity 0.3s ease' }}>
                          Ban
                        </button>
                      )}
                      <button className='action-btn' onClick={() => deleteUser(user._id)}
                        style={{ padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', border: 'none', backgroundColor: '#ef4444', color: 'white', transition: 'opacity 0.3s ease' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer stats */}
        {filteredUsers.length > 0 && (
          <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', padding: '1.5rem', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}>
            <p style={{ margin: 0, fontSize: '1rem', color: '#333' }}>Showing <strong style={{ color: '#3A5A40' }}>{filteredUsers.length}</strong> of <strong style={{ color: '#3A5A40' }}>{users.length}</strong> users</p>
          </div>
        )}
      </main>
    </div>
  );
}