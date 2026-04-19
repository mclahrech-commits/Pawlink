import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Store,ShieldCheck, Stethoscope, BarChart2, LogOut, Search, Bell, Settings, X, FileText, CheckCircle, AlertCircle, User,Flag } from "lucide-react";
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

export default function ReportsManagement() {
  const [pendingVets, setPendingVets] = useState([]);
  const [pendingShops, setPendingShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeNav, setActiveNav] = useState("Reports");
  const [selectedVet, setSelectedVet] = useState(null);
  const [selectedShop, setSelectedShop] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectType, setRejectType] = useState(null);
  const [rejectId, setRejectId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [search, setSearch] = useState("");
  const [admin, setAdmin] = useState({ name: 'Admin', role: 'Super Admin', photo: '/vet-default.jpg' });
  const navigate = useNavigate();

  const resolveFileUrl = (value) => {
    if (!value) return "";
    const raw = String(value).trim();
    if (!raw) return "";
    if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("blob:")) {
      return raw;
    }
    return `http://localhost:3000/${raw.replace(/^\//, "")}`;
  };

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

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token. Please login first.");
        navigate("/admin/login");
        return;
      }

      const [vetsRes, shopsRes] = await Promise.all([
        fetch("http://localhost:3000/api/admin/vets/pending", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3000/api/admin/petshops/pending", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const vetsData = await vetsRes.json();
      const shopsData = await shopsRes.json();

      if (vetsRes.ok) setPendingVets(vetsData.data || []);
      if (shopsRes.ok) setPendingShops(shopsData.data || []);

      setError(null);
    } catch (err) {
      setError("Error fetching data: " + err.message);
      console.error("❌ Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const approveVet = async (vetId) => {
    if (!window.confirm("Approve this veterinarian?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/vets/${vetId}/approve`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchData();
        setSelectedVet(null);
        alert("Veterinarian approved successfully");
      } else {
        alert("Failed to approve veterinarian");
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const rejectVet = async () => {
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/vets/${rejectId}/reject`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rejectionReason }),
      });
      if (response.ok) {
        fetchData();
        setShowRejectModal(false);
        setRejectionReason("");
        setRejectId(null);
        setRejectType(null);
        alert("Veterinarian rejected successfully");
      } else {
        alert("Failed to reject veterinarian");
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const approveShop = async (shopId) => {
    if (!window.confirm("Approve this pet shop?")) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/petshops/${shopId}/approve`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchData();
        setSelectedShop(null);
        alert("Pet shop approved successfully");
      } else {
        alert("Failed to approve pet shop");
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const rejectShop = async () => {
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/petshops/${rejectId}/reject`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rejectionReason }),
      });
      if (response.ok) {
        fetchData();
        setShowRejectModal(false);
        setRejectionReason("");
        setRejectId(null);
        setRejectType(null);
        alert("Pet shop rejected successfully");
      } else {
        alert("Failed to reject pet shop");
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  const openRejectModal = (type, id) => {
    setRejectType(type);
    setRejectId(id);
    setShowRejectModal(true);
  };

  const filteredVets = pendingVets.filter(v => 
    v.name?.toLowerCase().includes(search.toLowerCase()) || 
    v.email?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredShops = pendingShops.filter(s => 
    s.shopName?.toLowerCase().includes(search.toLowerCase()) || 
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    pendingVets: pendingVets.length,
    pendingShops: pendingShops.length,
    total: pendingVets.length + pendingShops.length,
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Manrope, sans-serif', backgroundColor: '#F0EDE6' }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .nav-btn:hover { background-color: rgba(88,129,87,0.12) !important; }
        * { box-sizing: border-box; }
        input:focus { outline: none; }
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width: '240px', flexShrink: 0, background: 'linear-gradient(160deg, #3A5A40 0%, #588157 60%, #A3B18A 100%)', display: 'flex', flexDirection: 'column', padding: '28px 16px', gap: '6px' }}>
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

        <div style={{ flex: 1, minHeight: '24px' }} />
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
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '32px 36px', overflowY: 'auto' }}>
        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', flexShrink: 0 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '100px', padding: '10px 18px', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}>
            <Search size={15} color='#aaa' />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search vets or shops...'
              style={{ border: 'none', background: 'transparent', fontSize: '13px', color: '#2d3a2e', width: '100%', fontFamily: 'Manrope, sans-serif' }} />
          </div>
          <button style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Bell size={18} color='#3A5A40' /></button>
          <button style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Settings size={18} color='#3A5A40' /></button>
        </div>

        {/* Heading */}
        <div style={{ marginBottom: '24px', animation: 'fadeUp 0.4s ease forwards', opacity: 0, flexShrink: 0 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: '2rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Verification & Reports</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#8a9a8c' }}>Review pending veterinarians and pet shops verification requests.</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.05s', opacity: 0, flexShrink: 0 }}>
          {[
            { label: 'Pending Vets', value: stats.pendingVets, color: '#388e3c', bg: 'rgba(56,142,60,0.1)' },
            { label: 'Pending Shops', value: stats.pendingShops, color: '#f57c00', bg: 'rgba(245,124,0,0.1)' },
            { label: 'Total Pending', value: stats.total, color: '#3A5A40', bg: 'rgba(88,129,87,0.1)' },
          ].map(p => (
            <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '100px', backgroundColor: p.bg, border: `1px solid ${p.color}22` }}>
              <span style={{ fontSize: '18px', fontWeight: '800', color: p.color }}>{p.value}</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: p.color }}>{p.label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(192,57,43,0.1)', border: '1px solid rgba(192,57,43,0.2)', padding: '16px', borderRadius: '12px', marginBottom: '20px', color: '#c0392b', fontSize: '13px', flexShrink: 0 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '14px' }}>
            Loading...
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* PENDING VETS SECTION */}
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#2d3a2e', marginBottom: '16px', marginTop: 0 }}>
                📋 Pending Veterinarians ({filteredVets.length})
              </h3>
              {filteredVets.length === 0 ? (
                <div style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', padding: '48px', borderRadius: '16px', textAlign: 'center', color: '#aaa' }}>
                  No pending veterinarians
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '16px' }}>
                  {filteredVets.map(vet => (
                    <div key={vet._id} style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.9)', padding: '20px', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 2px 12px rgba(58,90,64,0.06)' }} onClick={() => setSelectedVet(vet)}>
                      <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <div>
<h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#2d3a2e' }}>
  {vet.name || vet.email || 'Unnamed'}
</h4>                          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#667eea' }}>{vet.email}</p>
                        </div>
                        <span style={{ display: 'inline-block', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'rgba(56,142,60,0.1)', color: '#388e3c' }}>
                          Pending
                        </span>
                      </div>
                      <div style={{ fontSize: '0.9rem', color: '#6a7a6c', marginBottom: '12px' }}>
                        <p style={{ margin: '0 0 4px' }}><strong>License:</strong> {vet.licenseNumber || 'N/A'}</p>
                        <p style={{ margin: '0 0 4px' }}><strong>Specialty:</strong> {vet.specialty || 'N/A'}</p>
                        <p style={{ margin: '0 0 4px' }}><strong>Phone:</strong> {vet.phone || 'N/A'}</p>
                      </div>
                      <button style={{ width: '100%', padding: '8px', backgroundColor: '#388e3c', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                        View Details →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PENDING SHOPS SECTION */}
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#2d3a2e', marginBottom: '16px', marginTop: 0 }}>
                🏪 Pending Pet Shops ({filteredShops.length})
              </h3>
              {filteredShops.length === 0 ? (
                <div style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', padding: '48px', borderRadius: '16px', textAlign: 'center', color: '#aaa' }}>
                  No pending pet shops
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '16px' }}>
                  {filteredShops.map(shop => (
                    <div key={shop._id} style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.9)', padding: '20px', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 2px 12px rgba(58,90,64,0.06)' }} onClick={() => setSelectedShop(shop)}>
                      <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#2d3a2e' }}>{shop.shopName}</h4>
                          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#667eea' }}>{shop.email}</p>
                        </div>
                        <span style={{ display: 'inline-block', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'rgba(245,124,0,0.1)', color: '#f57c00' }}>
                          Pending
                        </span>
                      </div>
                      <div style={{ fontSize: '0.9rem', color: '#6a7a6c', marginBottom: '12px' }}>
                        <p style={{ margin: '0 0 4px' }}><strong>License:</strong> {shop.licenseNumber || 'N/A'}</p>
                        <p style={{ margin: '0 0 4px' }}><strong>Address:</strong> {shop.address || 'N/A'}</p>
                        <p style={{ margin: '0 0 4px' }}><strong>Contact:</strong> {shop.contact || 'N/A'}</p>
                      </div>
                      <button style={{ width: '100%', padding: '8px', backgroundColor: '#f57c00', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                        View Details →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* DETAIL MODAL - VET */}
      {selectedVet && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, color: '#2d3a2e' }}>Veterinarian Details</h2>
              <button onClick={() => setSelectedVet(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#aaa' }}><X /></button>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2d3a2e', marginBottom: '12px' }}>Personal Information</h3>
<p><strong>Name:</strong> {selectedVet.name || selectedVet.email || 'Unnamed'}</p>              <p><strong>Email:</strong> {selectedVet.email}</p>
              <p><strong>Phone:</strong> {selectedVet.phone || 'N/A'}</p>
              <p><strong>License Number:</strong> {selectedVet.licenseNumber || 'N/A'}</p>
              <p><strong>Specialty:</strong> {selectedVet.specialty || 'N/A'}</p>
              <p><strong>Address:</strong> {selectedVet.address || 'N/A'}</p>
              <p><strong>Telegram:</strong> {selectedVet.telegram || 'N/A'}</p>
              <p><strong>Status:</strong> <span style={{ display: 'inline-block', padding: '0.3rem 0.6rem', borderRadius: '20px', fontSize: '0.85rem', backgroundColor: 'rgba(56,142,60,0.1)', color: '#388e3c', fontWeight: 600 }}>Pending Verification</span></p>
            </div>

<div style={{ marginBottom: '24px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2d3a2e', marginBottom: '12px' }}>📄 Verification Documents</h3>
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    {selectedVet.licenseCertificate ? (
      <a 
        href={`http://localhost:3000/${selectedVet.licenseCertificate.replace(/^\//, '')}`} 
        target="_blank" 
        rel="noopener noreferrer" 
        style={{ color: '#388e3c', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', padding: '8px', backgroundColor: 'rgba(56,142,60,0.1)', borderRadius: '6px' }}
      >
        📋 License Certificate →
      </a>
    ) : (
      <p style={{ color: '#aaa', fontSize: '0.9rem' }}>📋 License Certificate: Not uploaded</p>
    )}

    {selectedVet.identificationDocument ? (
      <a 
        href={`http://localhost:3000/${selectedVet.identificationDocument.replace(/^\//, '')}`} 
        target="_blank" 
        rel="noopener noreferrer" 
        style={{ color: '#388e3c', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', padding: '8px', backgroundColor: 'rgba(56,142,60,0.1)', borderRadius: '6px' }}
      >
        🪪 Identification Document →
      </a>
    ) : (
      <p style={{ color: '#aaa', fontSize: '0.9rem' }}>🪪 Identification Document: Not uploaded</p>
    )}
  </div>
</div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => approveVet(selectedVet._id)}
                style={{ flex: 1, padding: '12px', backgroundColor: '#34a83c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                ✓ Approve
              </button>
              <button onClick={() => { openRejectModal('vet', selectedVet._id); setSelectedVet(null); }}
                style={{ flex: 1, padding: '12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                ✗ Reject
              </button>
              <button onClick={() => setSelectedVet(null)}
                style={{ flex: 1, padding: '12px', backgroundColor: '#e0e0e0', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL - SHOP */}
      {selectedShop && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, color: '#2d3a2e' }}>Pet Shop Details</h2>
              <button onClick={() => setSelectedShop(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#aaa' }}><X /></button>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2d3a2e', marginBottom: '12px' }}>Business Information</h3>
              <p><strong>Shop Name:</strong> {selectedShop.shopName}</p>
              <p><strong>Email:</strong> {selectedShop.email}</p>
              <p><strong>Contact:</strong> {selectedShop.contact || 'N/A'}</p>
              <p><strong>License Number:</strong> {selectedShop.licenseNumber || 'N/A'}</p>
              <p><strong>Address:</strong> {selectedShop.address || 'N/A'}</p>
              <p><strong>Status:</strong> <span style={{ display: 'inline-block', padding: '0.3rem 0.6rem', borderRadius: '20px', fontSize: '0.85rem', backgroundColor: 'rgba(245,124,0,0.1)', color: '#f57c00', fontWeight: 600 }}>Pending Verification</span></p>
            </div>

            <div style={{ marginBottom: '24px', borderTop: '1px solid #eee', paddingTop: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#2d3a2e', marginBottom: '12px' }}>📄 Verification Documents</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedShop.businessLicense && (
                  <a href={resolveFileUrl(selectedShop.businessLicense)} target="_blank" rel="noopener noreferrer" style={{ color: '#f57c00', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', padding: '8px', backgroundColor: 'rgba(245,124,0,0.1)', borderRadius: '6px' }}>
                    📋 Business License →
                  </a>
                )}
                {selectedShop.ownershipProof && (
                  <a href={resolveFileUrl(selectedShop.ownershipProof)} target="_blank" rel="noopener noreferrer" style={{ color: '#f57c00', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', padding: '8px', backgroundColor: 'rgba(245,124,0,0.1)', borderRadius: '6px' }}>
                    🏢 Ownership Proof →
                  </a>
                )}
                {selectedShop.businessRegistration && (
                  <a href={resolveFileUrl(selectedShop.businessRegistration)} target="_blank" rel="noopener noreferrer" style={{ color: '#f57c00', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', padding: '8px', backgroundColor: 'rgba(245,124,0,0.1)', borderRadius: '6px' }}>
                    📑 Business Registration →
                  </a>
                )}
                {selectedShop.taxIdentificationNumber && (
                  <a href={resolveFileUrl(selectedShop.taxIdentificationNumber)} target="_blank" rel="noopener noreferrer" style={{ color: '#f57c00', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', padding: '8px', backgroundColor: 'rgba(245,124,0,0.1)', borderRadius: '6px' }}>
                    🏛️ Tax Identification →
                  </a>
                )}
                {!selectedShop.businessLicense && !selectedShop.ownershipProof && !selectedShop.businessRegistration && !selectedShop.taxIdentificationNumber && (
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>No documents submitted</p>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => approveShop(selectedShop._id)}
                style={{ flex: 1, padding: '12px', backgroundColor: '#34a83c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                ✓ Approve
              </button>
              <button onClick={() => { openRejectModal('shop', selectedShop._id); setSelectedShop(null); }}
                style={{ flex: 1, padding: '12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                ✗ Reject
              </button>
              <button onClick={() => setSelectedShop(null)}
                style={{ flex: 1, padding: '12px', backgroundColor: '#e0e0e0', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {showRejectModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', maxWidth: '500px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1.5rem', fontWeight: 600, color: '#2d3a2e' }}>Rejection Reason</h2>
            <p style={{ color: '#6a7a6c', marginBottom: '16px' }}>
              Please provide a detailed reason for rejecting this {rejectType === 'vet' ? 'veterinarian' : 'pet shop'}.
            </p>

            <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason here..."
              style={{ width: '100%', minHeight: '120px', padding: '12px', border: '1px solid #ddd', borderRadius: '8px', fontFamily: 'Manrope, sans-serif', fontSize: '1rem', color: '#333', marginBottom: '16px', resize: 'vertical' }} />

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => rejectType === 'vet' ? rejectVet() : rejectShop()}
                style={{ flex: 1, padding: '12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                Send Rejection
              </button>
              <button onClick={() => {
                setShowRejectModal(false);
                setRejectionReason("");
                setRejectId(null);
                setRejectType(null);
              }}
                style={{ flex: 1, padding: '12px', backgroundColor: '#e0e0e0', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}