import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart, MapPin, Calendar, Info, ArrowLeft, CheckCircle2,
  AlertCircle, Loader2, Share2, Home, Clock, ChevronRight,
  Phone, MapPinHouse, PawPrint
} from 'lucide-react';
import { useUser } from '../components/UserContext';

const API_URL = 'http://localhost:3000/api';

/* ─── Auth Fetch Hook ─────────────────────────────────────────────── */
const useAuthFetch = () => {
  const abortRef = useRef(null);
  const fetchWithAuth = useCallback(async (url, options = {}) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        signal: abortRef.current.signal,
      });
      if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try { const d = await res.json(); msg = d.message || msg; } catch {}
        throw new Error(msg);
      }
      return await res.json();
    } catch (err) {
      if (err.name === 'AbortError') return { aborted: true };
      throw err;
    }
  }, []);
  useEffect(() => () => abortRef.current?.abort(), []);
  return fetchWithAuth;
};

/* ─── Image Gallery ───────────────────────────────────────────────── */
const ImageGallery = React.memo(({ images, name }) => {
  const [idx, setIdx] = useState(0);
  if (!images?.length) return (
    <div className="ap-gallery-empty">
      <span>No image available</span>
    </div>
  );
  return (
    <div className="ap-gallery">
      <div className="ap-main-img-wrap">
        <img
          src={images[idx]}
          alt={`${name} ${idx + 1}`}
          className="ap-main-img"
          onError={e => { e.target.src = '/placeholder-pet.jpg'; }}
        />
        {images.length > 1 && (
          <div className="ap-img-nav">
            <button className="ap-nav-btn" onClick={() => setIdx(i => (i - 1 + images.length) % images.length)}>‹</button>
            <span className="ap-nav-count">{idx + 1} / {images.length}</span>
            <button className="ap-nav-btn" onClick={() => setIdx(i => (i + 1) % images.length)}>›</button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="ap-thumbs">
          {images.map((img, i) => (
            <button key={i} onClick={() => setIdx(i)} className={`ap-thumb ${i === idx ? 'active' : ''}`}>
              <img src={img} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

/* ─── Adoption Form ───────────────────────────────────────────────── */
const STEPS = 4;

const AdoptionForm = ({ pet, onSubmit, loading, user }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    contactPhone: '', address: '', message: '', reason: '',
    homeType: '', hasOtherPets: false, otherPetsDetails: '', experience: 'beginner',
  });
  const [touched, setTouched] = useState({});

  const set = (k, v) => {
    setData(d => ({ ...d, [k]: v }));
    setTouched(t => ({ ...t, [k]: true }));
  };

  const phoneOnly = v => v.replace(/[^0-9+\-\s()]/g, '');

  const valid = useMemo(() => ({
    1: data.contactPhone.replace(/\D/g, '').length >= 8 && data.address.trim().length > 5,
    2: data.message.trim().length >= 10,
    3: data.homeType !== '',
    4: true,
  }), [data]);

  const handleSubmit = e => {
    e.preventDefault();
    if (!valid[step]) return;
    onSubmit({
      contactPhone: data.contactPhone,
      address: data.address,
      message: data.message,
      reason: data.reason,
      homeType: data.homeType,
      hasOtherPets: data.hasOtherPets,
      otherPetsDetails: data.otherPetsDetails,
      experience: data.experience,
    });
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && step < STEPS) e.preventDefault();
  };

  const stepLabels = ['Contact', 'Your Story', 'Home', 'Experience'];

  const stepContent = () => {
    switch (step) {
      case 1: return (
        <div className="ap-step">
          <p className="ap-step-hint">How can the shelter reach you?</p>
          <div className="ap-field">
            <label className="ap-label">Phone number <span className="ap-req">*</span></label>
            <input
              type="tel"
              inputMode="tel"
              className={`ap-input${touched.contactPhone && data.contactPhone.replace(/\D/g,'').length < 8 ? ' err' : ''}`}
              placeholder="+1 555 000 0000"
              value={data.contactPhone}
              onChange={e => set('contactPhone', phoneOnly(e.target.value))}
            />
            {touched.contactPhone && data.contactPhone.replace(/\D/g,'').length < 8 && (
              <span className="ap-err-msg">Enter a valid phone number</span>
            )}
          </div>
          <div className="ap-field">
            <label className="ap-label">Your address <span className="ap-req">*</span></label>
            <textarea
              rows={3}
              className={`ap-input ap-textarea${touched.address && data.address.trim().length < 6 ? ' err' : ''}`}
              placeholder="Street, city, state, zip…"
              value={data.address}
              onChange={e => set('address', e.target.value)}
            />
            {touched.address && data.address.trim().length < 6 && (
              <span className="ap-err-msg">Please enter your full address</span>
            )}
          </div>
        </div>
      );
      case 2: return (
        <div className="ap-step">
          <p className="ap-step-hint">Tell us why you and {pet.name} are a great match.</p>
          <div className="ap-field">
            <label className="ap-label">Your message <span className="ap-req">*</span></label>
            <textarea
              rows={6}
              className={`ap-input ap-textarea${touched.message && data.message.trim().length < 10 ? ' err' : ''}`}
              placeholder={`Describe your lifestyle, daily routine, and why you want to adopt ${pet.name}…`}
              value={data.message}
              onChange={e => set('message', e.target.value)}
            />
            <span className="ap-char">{data.message.length} chars{data.message.length < 10 ? ` (${10 - data.message.length} more needed)` : ' ✓'}</span>
          </div>
          <div className="ap-field">
            <label className="ap-label">Main reason <span className="ap-optional">(optional)</span></label>
            <input
              type="text"
              className="ap-input"
              placeholder="e.g. Family companion, emotional support…"
              value={data.reason}
              onChange={e => set('reason', e.target.value)}
            />
          </div>
        </div>
      );
      case 3: return (
        <div className="ap-step">
          <p className="ap-step-hint">Where will {pet.name} be living?</p>
          <div className="ap-field">
            <label className="ap-label">Home type <span className="ap-req">*</span></label>
            <div className="ap-option-grid">
              {[
                { v: 'apartment', l: 'Apartment', e: '🏢' },
                { v: 'house', l: 'House', e: '🏠' },
                { v: 'house-with-yard', l: 'House + yard', e: '🏡' },
                { v: 'farm', l: 'Farm / rural', e: '🌾' },
              ].map(o => (
                <button
                  type="button"
                  key={o.v}
                  className={`ap-opt-btn${data.homeType === o.v ? ' selected' : ''}`}
                  onClick={() => set('homeType', o.v)}
                >
                  <span className="ap-opt-icon">{o.e}</span>
                  <span className="ap-opt-label">{o.l}</span>
                </button>
              ))}
            </div>
          </div>
          <label className={`ap-toggle${data.hasOtherPets ? ' on' : ''}`} onClick={() => set('hasOtherPets', !data.hasOtherPets)}>
            <span className="ap-toggle-knob">{data.hasOtherPets && <CheckCircle2 size={14} />}</span>
            <span>I have other pets at home</span>
          </label>
          {data.hasOtherPets && (
            <div className="ap-field ap-slide-in">
              <label className="ap-label">Details about your other pets</label>
              <input
                type="text"
                className="ap-input"
                placeholder="e.g. 2 dogs, 1 cat"
                value={data.otherPetsDetails}
                onChange={e => set('otherPetsDetails', e.target.value)}
              />
            </div>
          )}
        </div>
      );
      case 4: return (
        <div className="ap-step">
          <p className="ap-step-hint">Your pet ownership background.</p>
          <div className="ap-radio-list">
            {[
              { v: 'beginner', l: 'First-time owner', d: 'Never had a pet before' },
              { v: 'intermediate', l: 'Some experience', d: 'Had pets growing up or helped care for others' },
              { v: 'experienced', l: 'Very experienced', d: 'Owned and trained multiple pets' },
            ].map(o => (
              <label
                key={o.v}
                className={`ap-radio-card${data.experience === o.v ? ' selected' : ''}`}
                onClick={() => set('experience', o.v)}
              >
                <div className="ap-radio-dot">{data.experience === o.v && <span className="ap-radio-dot-inner" />}</div>
                <div>
                  <strong>{o.l}</strong>
                  <span>{o.d}</span>
                </div>
              </label>
            ))}
          </div>
        </div>
      );
      default: return null;
    }
  };

  if (!user) return (
    <div className="ap-form-wrap ap-login-gate">
      <div className="ap-lock-icon">🔒</div>
      <h2>Adopt {pet.name}</h2>
      <p>Sign in to submit an adoption request.</p>
      <Link to="/login" className="ap-btn-primary" style={{ marginTop: '1.25rem' }}>
        Log in to continue
      </Link>
    </div>
  );

  return (
    <div className="ap-form-wrap">
      <div className="ap-form-top">
        <h2 className="ap-form-title">Adopt {pet.name}</h2>
        <div className="ap-steps-nav">
          {stepLabels.map((l, i) => (
            <div key={i} className={`ap-step-chip${i + 1 === step ? ' active' : ''}${i + 1 < step ? ' done' : ''}`}>
              {i + 1 < step ? <CheckCircle2 size={12} /> : <span>{i + 1}</span>}
              <span className="ap-step-chip-label">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <form className="ap-form" onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
        <div className="ap-form-body">
          {stepContent()}
        </div>

        <div className="ap-form-foot">
          <div className="ap-progress"><div className="ap-progress-fill" style={{ width: `${(step / STEPS) * 100}%` }} /></div>
          <div className="ap-form-actions">
            {step > 1
              ? <button type="button" className="ap-btn-ghost" onClick={() => setStep(s => s - 1)} disabled={loading}>← Back</button>
              : <span />
            }
            {step < STEPS
              ? <button type="button" className="ap-btn-primary" disabled={!valid[step]} onClick={() => setStep(s => s + 1)}>
                  Next <ChevronRight size={16} />
                </button>
              : <button type="submit" className="ap-btn-primary ap-btn-submit" disabled={loading}>
                  {loading
                    ? <><Loader2 size={16} className="ap-spin" /> Submitting…</>
                    : <><CheckCircle2 size={16} /> Submit request</>
                  }
                </button>
            }
          </div>
        </div>
      </form>
    </div>
  );
};

/* ─── Main Page ───────────────────────────────────────────────────── */
const AdoptPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const fetchWithAuth = useAuthFetch();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const userFetched = useRef(false);

  const fetchPet = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API_URL}/animals/${id}`);
      const d = await res.json();
      if (d.success) setPet(d.data);
      else setError(d.message || 'Pet not found');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [id]);

  const fetchUserData = useCallback(async () => {
    if (!user || userFetched.current) return;
    try {
      const [rr, wr] = await Promise.all([
        fetchWithAuth(`${API_URL}/animals/my-requests`),
        fetchWithAuth(`${API_URL}/wishlist`),
      ]);
      if (rr.success) setMyRequests(rr.data || []);
      if (wr.success) setWishlist(wr.data || []);
      userFetched.current = true;
    } catch {}
  }, [user?._id, fetchWithAuth]);

  useEffect(() => { fetchPet(); }, [fetchPet]);
  useEffect(() => { if (user && !userFetched.current) fetchUserData(); }, [user?._id, fetchUserData]);

  const isWishlisted = useMemo(() =>
    wishlist.some(w => w._id === id || w.animal?._id === id), [wishlist, id]);

  const existingRequest = useMemo(() =>
    myRequests.find(r => r.pet?._id === id || r.pet === id), [myRequests, id]);

  const isPending = pet?.status === 'Pending' || !!existingRequest;

  const toggleWishlist = useCallback(async () => {
    if (!user) return navigate('/login', { state: { from: `/adopt/${id}` } });
    try {
      if (isWishlisted) {
        await fetchWithAuth(`${API_URL}/wishlist/animal/${id}`, { method: 'DELETE' });
        setWishlist(p => p.filter(w => w._id !== id && w.animal?._id !== id));
      } else {
        await fetchWithAuth(`${API_URL}/wishlist/animal`, { method: 'POST', body: JSON.stringify({ animalId: id }) });
        const r = await fetchWithAuth(`${API_URL}/wishlist`);
        if (r.success) setWishlist(r.data || []);
      }
    } catch (e) { setActionError(e.message); }
  }, [user, isWishlisted, id, fetchWithAuth, navigate]);

  const handleAdoptSubmit = useCallback(async formData => {
    if (!user) return navigate('/login');
    setSubmitting(true); setActionError(null);
    try {
      const res = await fetchWithAuth(`${API_URL}/animals/${id}/adopt`, {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        setMyRequests(p => [...p, res.data]);
        setPet(p => ({ ...p, status: 'Pending' }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else throw new Error(res.message || 'Failed to submit');
    } catch (e) { setActionError(e.message); setSubmitting(false); }
  }, [user, id, fetchWithAuth, navigate]);

  const formatAge = w => {
    if (!w || w < 0) return 'Unknown';
    if (w < 4) return `${Math.round(w * 7)} days`;
    if (w < 52) return `${Math.round(w / 4.33)} mo`;
    const y = w / 52;
    return y < 2 ? `${(Math.round(y * 10) / 10)} yr` : `${Math.round(y * 10) / 10} yrs`;
  };

  const images = pet?.images?.map(img =>
    img.startsWith('http') ? img : `http://localhost:3000/${img.replace(/^\/+/, '')}`
  ) || (pet?.image ? [`http://localhost:3000/${pet.image.replace(/^\/+/, '')}`] : []);

  /* ── Loading / Error States ── */
  if (loading) return (
    <div className="ap-page ap-center">
      <Loader2 size={36} className="ap-spin" style={{ color: 'var(--ap-green)' }} />
      <p style={{ marginTop: '1rem', color: '#888' }}>Loading…</p>
    </div>
  );

  if (error || !pet) return (
    <div className="ap-page ap-center">
      <AlertCircle size={44} style={{ color: '#c0392b', marginBottom: '1rem' }} />
      <h2 style={{ margin: '0 0 .5rem' }}>Something went wrong</h2>
      <p style={{ color: '#888', margin: '0 0 1.5rem' }}>{error || 'Pet not found'}</p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={() => navigate(-1)} className="ap-btn-ghost">← Go back</button>
        <Link to="/pets" className="ap-btn-primary">Browse pets</Link>
      </div>
    </div>
  );

  const statusColor = pet.status === 'Adopted' ? '#888' : pet.status === 'Pending' ? '#c8860a' : '#3A7D44';
  const statusBg = pet.status === 'Adopted' ? '#f0f0f0' : pet.status === 'Pending' ? '#fff5e0' : '#eaf4eb';

  return (
    <div className="ap-page">

      {/* ── Inline Styles ─────────────────────────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap');

        :root {
          --ap-green: #3A5A40;
          --ap-green-light: #edf4ee;
          --ap-green-mid: #588157;
          --ap-cream: #F7F4EE;
          --ap-cream-dark: #EDE9E1;
          --ap-border: #E0DDD5;
          --ap-text: #1e2720;
          --ap-muted: #7a8078;
          --ap-radius: 16px;
          --ap-radius-sm: 10px;
        }

        * { box-sizing: border-box; }

        .ap-page {
          min-height: 100vh;
          background: var(--ap-cream);
          font-family: 'DM Sans', sans-serif;
          padding: 88px 20px 60px;
        }

        .ap-page.ap-center {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
        }

        .ap-wrap {
          max-width: 1160px;
          margin: 0 auto;
        }

        /* ── Breadcrumb ── */
        .ap-breadcrumb {
          display: flex; align-items: center; gap: 10px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .ap-back-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 14px;
          background: white;
          border: 1.5px solid var(--ap-border);
          border-radius: 100px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          color: var(--ap-text);
          cursor: pointer;
          transition: border-color .2s, box-shadow .2s;
        }
        .ap-back-btn:hover { border-color: var(--ap-green); box-shadow: 0 2px 8px rgba(58,90,64,.1); }

        .ap-breadcrumb-sep { color: var(--ap-border); }
        .ap-breadcrumb a { color: var(--ap-green); font-weight: 500; text-decoration: none; }
        .ap-breadcrumb a:hover { text-decoration: underline; }
        .ap-breadcrumb-current { color: var(--ap-muted); }

        /* ── Top grid: image + form ── */
        .ap-top-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }

        /* ── Gallery ── */
        .ap-gallery-card {
          background: white;
          border-radius: var(--ap-radius);
          border: 1.5px solid var(--ap-border);
          overflow: hidden;
          padding: 20px;
        }

        .ap-gallery-empty {
          background: var(--ap-cream-dark);
          border-radius: var(--ap-radius);
          height: 360px;
          display: flex; align-items: center; justify-content: center;
          color: var(--ap-muted); font-size: 15px;
        }

        .ap-gallery { width: 100%; }

        .ap-main-img-wrap {
          position: relative;
          border-radius: var(--ap-radius-sm);
          overflow: hidden;
          background: var(--ap-cream-dark);
          aspect-ratio: 4/3;
        }

        .ap-main-img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform .4s ease;
        }
        .ap-main-img-wrap:hover .ap-main-img { transform: scale(1.02); }

        .ap-img-nav {
          position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%);
          display: flex; align-items: center; gap: 10px;
          background: rgba(0,0,0,.55);
          backdrop-filter: blur(8px);
          padding: 6px 14px; border-radius: 100px;
          color: white; font-size: 13px; font-weight: 500;
        }
        .ap-nav-btn {
          width: 26px; height: 26px; border-radius: 50%;
          background: rgba(255,255,255,.2); border: none;
          color: white; font-size: 18px; line-height: 1;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: background .2s;
        }
        .ap-nav-btn:hover { background: rgba(255,255,255,.35); }
        .ap-nav-count { min-width: 40px; text-align: center; }

        .ap-thumbs {
          display: flex; gap: 8px; margin-top: 12px; overflow-x: auto; padding-bottom: 2px;
        }
        .ap-thumb {
          width: 64px; height: 64px; flex-shrink: 0;
          border-radius: 8px; overflow: hidden;
          border: 2px solid transparent;
          background: none; cursor: pointer; padding: 0;
          opacity: .65; transition: all .2s;
        }
        .ap-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .ap-thumb.active { border-color: var(--ap-green); opacity: 1; }
        .ap-thumb:hover { opacity: .9; }

        /* ── Pet identity (within gallery card) ── */
        .ap-pet-identity {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1.5px solid var(--ap-cream-dark);
          display: flex; justify-content: space-between; align-items: flex-start;
        }

        .ap-pet-name {
          font-family: 'DM Serif Display', serif;
          font-size: 32px; font-weight: 400;
          color: var(--ap-text); margin: 0 0 4px;
          line-height: 1.1;
        }
        .ap-pet-breed { color: var(--ap-muted); font-size: 15px; margin: 0; }

        .ap-pet-status {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 100px;
          font-size: 12px; font-weight: 600; letter-spacing: .03em;
          white-space: nowrap; margin-top: 4px;
        }

        .ap-action-row {
          display: flex; gap: 8px; align-items: center;
        }
        .ap-icon-btn {
          width: 44px; height: 44px; border-radius: 12px;
          border: 1.5px solid var(--ap-border); background: white;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          color: var(--ap-text); transition: all .2s;
        }
        .ap-icon-btn:hover { border-color: var(--ap-green); background: var(--ap-green-light); }
        .ap-icon-btn.heart-active { background: #ffeaea; border-color: #e74c3c; color: #e74c3c; }

        /* ── Form Card ── */
        .ap-form-card {
          background: white;
          border-radius: var(--ap-radius);
          border: 1.5px solid var(--ap-border);
          overflow: hidden;
          display: flex; flex-direction: column;
        }

        .ap-action-error {
          margin: 16px 20px 0;
          padding: 12px 14px;
          background: #fff0f0; border: 1px solid #f7bcbc;
          border-radius: var(--ap-radius-sm);
          color: #c0392b; font-size: 13px;
          display: flex; align-items: center; gap: 8px;
        }

        /* ── State banners ── */
        .ap-banner {
          flex: 1; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          text-align: center; padding: 48px 32px;
        }
        .ap-banner-icon { font-size: 48px; margin-bottom: 16px; }
        .ap-banner h3 { font-family: 'DM Serif Display', serif; font-size: 24px; font-weight: 400; margin: 0 0 8px; color: var(--ap-text); }
        .ap-banner p { color: var(--ap-muted); margin: 0; line-height: 1.6; }

        /* ── Adoption Form ── */
        .ap-form-wrap {
          flex: 1; display: flex; flex-direction: column; height: 100%;
        }

        .ap-form-wrap.ap-login-gate {
          align-items: center; justify-content: center;
          text-align: center; padding: 48px 32px;
        }
        .ap-login-gate .ap-lock-icon { font-size: 44px; margin-bottom: 16px; }
        .ap-login-gate h2 { font-family: 'DM Serif Display', serif; font-size: 26px; font-weight: 400; margin: 0 0 8px; }
        .ap-login-gate p { color: var(--ap-muted); margin: 0; }

        .ap-form-top {
          padding: 24px 24px 0;
        }
        .ap-form-title {
          font-family: 'DM Serif Display', serif;
          font-size: 26px; font-weight: 400;
          color: var(--ap-text); margin: 0 0 16px;
        }

        .ap-steps-nav {
          display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 20px;
        }
        .ap-step-chip {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 100px;
          font-size: 12px; font-weight: 500;
          border: 1.5px solid var(--ap-border);
          color: var(--ap-muted);
          transition: all .2s;
        }
        .ap-step-chip.active {
          background: var(--ap-green); border-color: var(--ap-green); color: white;
        }
        .ap-step-chip.done {
          background: var(--ap-green-light); border-color: var(--ap-green); color: var(--ap-green);
        }
        .ap-step-chip-label { font-size: 12px; }

        .ap-form { flex: 1; display: flex; flex-direction: column; }
        .ap-form-body { flex: 1; padding: 0 24px 16px; }

        .ap-step { animation: apFadeUp .25s ease; }
        @keyframes apFadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .ap-step-hint { color: var(--ap-muted); font-size: 14px; margin: 0 0 20px; }

        .ap-field { margin-bottom: 18px; }
        .ap-label {
          display: block; font-size: 13px; font-weight: 600;
          color: var(--ap-text); margin-bottom: 7px;
        }
        .ap-req { color: var(--ap-green); }
        .ap-optional { color: var(--ap-muted); font-weight: 400; }

        .ap-input {
          width: 100%; padding: 11px 14px;
          border: 1.5px solid var(--ap-border); border-radius: var(--ap-radius-sm);
          font-family: 'DM Sans', sans-serif; font-size: 15px; color: var(--ap-text);
          background: white; transition: border-color .2s, box-shadow .2s;
          outline: none;
        }
        .ap-input:focus { border-color: var(--ap-green); box-shadow: 0 0 0 3px rgba(58,90,64,.1); }
        .ap-input.err { border-color: #e74c3c; }
        .ap-textarea { resize: vertical; min-height: 80px; }
        .ap-err-msg { display: block; color: #e74c3c; font-size: 12px; margin-top: 5px; }
        .ap-char { display: block; text-align: right; font-size: 12px; color: var(--ap-muted); margin-top: 5px; }

        .ap-option-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
        }
        .ap-opt-btn {
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          padding: 16px 12px; border-radius: var(--ap-radius-sm);
          border: 1.5px solid var(--ap-border); background: white;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all .2s;
        }
        .ap-opt-btn:hover { border-color: var(--ap-green); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(58,90,64,.08); }
        .ap-opt-btn.selected { border-color: var(--ap-green); background: var(--ap-green-light); box-shadow: 0 4px 12px rgba(58,90,64,.1); }
        .ap-opt-icon { font-size: 24px; }
        .ap-opt-label { font-size: 13px; font-weight: 600; color: var(--ap-text); }

        .ap-toggle {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 16px; margin-bottom: 14px;
          border: 1.5px solid var(--ap-border); border-radius: var(--ap-radius-sm);
          background: white; cursor: pointer; font-size: 14px; font-weight: 500;
          color: var(--ap-text); transition: all .2s; user-select: none;
        }
        .ap-toggle:hover { border-color: var(--ap-green); }
        .ap-toggle.on { border-color: var(--ap-green); background: var(--ap-green-light); }
        .ap-toggle-knob {
          width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
          border: 1.5px solid var(--ap-border); background: white;
          display: flex; align-items: center; justify-content: center;
          color: var(--ap-green); transition: all .2s;
        }
        .ap-toggle.on .ap-toggle-knob { background: var(--ap-green); border-color: var(--ap-green); color: white; }

        .ap-slide-in { animation: apSlideDown .25s ease; }
        @keyframes apSlideDown {
          from { opacity: 0; max-height: 0; overflow: hidden; }
          to { opacity: 1; max-height: 200px; }
        }

        .ap-radio-list { display: flex; flex-direction: column; gap: 10px; }
        .ap-radio-card {
          display: flex; align-items: center; gap: 14px;
          padding: 16px; border: 1.5px solid var(--ap-border); border-radius: var(--ap-radius-sm);
          background: white; cursor: pointer; transition: all .2s; user-select: none;
        }
        .ap-radio-card:hover { border-color: var(--ap-green); }
        .ap-radio-card.selected { border-color: var(--ap-green); background: var(--ap-green-light); }
        .ap-radio-card strong { display: block; font-size: 14px; font-weight: 600; color: var(--ap-text); }
        .ap-radio-card span { font-size: 13px; color: var(--ap-muted); }
        .ap-radio-dot {
          width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
          border: 1.5px solid var(--ap-border); background: white;
          display: flex; align-items: center; justify-content: center;
          transition: border-color .2s;
        }
        .ap-radio-card.selected .ap-radio-dot { border-color: var(--ap-green); }
        .ap-radio-dot-inner { width: 10px; height: 10px; border-radius: 50%; background: var(--ap-green); }

        /* ── Form footer ── */
        .ap-form-foot {
          padding: 16px 24px 24px;
          border-top: 1.5px solid var(--ap-cream-dark);
        }
        .ap-progress {
          height: 3px; background: var(--ap-cream-dark); border-radius: 2px; margin-bottom: 16px; overflow: hidden;
        }
        .ap-progress-fill {
          height: 100%; background: var(--ap-green); transition: width .35s ease; border-radius: 2px;
        }
        .ap-form-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }

        /* ── Buttons ── */
        .ap-btn-primary, .ap-btn-ghost {
          padding: 11px 22px; border-radius: var(--ap-radius-sm);
          font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600;
          cursor: pointer; transition: all .2s; border: none;
          display: inline-flex; align-items: center; gap: 7px; text-decoration: none;
        }
        .ap-btn-primary {
          background: var(--ap-green); color: white;
        }
        .ap-btn-primary:hover:not(:disabled) { background: #2d4431; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(58,90,64,.25); }
        .ap-btn-primary:disabled { opacity: .45; cursor: not-allowed; }
        .ap-btn-submit { background: var(--ap-green-mid) !important; }
        .ap-btn-ghost {
          background: var(--ap-cream); color: var(--ap-muted);
          border: 1.5px solid var(--ap-border);
        }
        .ap-btn-ghost:hover:not(:disabled) { background: var(--ap-cream-dark); color: var(--ap-text); }

        /* ── Bottom detail section ── */
        .ap-detail {
          background: white;
          border-radius: var(--ap-radius);
          border: 1.5px solid var(--ap-border);
          padding: 36px 36px;
        }

        .ap-info-row {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 36px;
        }
        .ap-info-tile {
          background: var(--ap-cream); border-radius: var(--ap-radius-sm);
          padding: 18px 16px;
          display: flex; align-items: center; gap: 12px;
          border: 1.5px solid var(--ap-cream-dark); transition: all .2s;
        }
        .ap-info-tile:hover { border-color: var(--ap-green); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,.05); }
        .ap-info-tile-icon {
          width: 38px; height: 38px; border-radius: 10px; background: white;
          border: 1.5px solid var(--ap-border);
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          color: var(--ap-green);
        }
        .ap-info-tile-lbl { font-size: 11px; font-weight: 600; color: var(--ap-muted); text-transform: uppercase; letter-spacing: .04em; }
        .ap-info-tile-val { font-size: 16px; font-weight: 600; color: var(--ap-text); margin-top: 2px; }

        .ap-section-title {
          font-family: 'DM Serif Display', serif;
          font-size: 20px; font-weight: 400;
          color: var(--ap-text); margin: 0 0 14px;
        }
        .ap-description {
          font-size: 15px; line-height: 1.8; color: #555;
          max-width: 820px; margin: 0 0 32px;
        }

        .ap-traits {
          display: flex; flex-wrap: wrap; gap: 8px;
        }
        .ap-trait {
          padding: 7px 16px; border-radius: 100px;
          font-size: 13px; font-weight: 500;
          background: var(--ap-green-light); color: var(--ap-green);
          border: 1.5px solid rgba(58,90,64,.2);
          transition: all .2s;
        }
        .ap-trait:hover { background: var(--ap-green); color: white; transform: translateY(-1px); }

        /* ── Spin ── */
        .ap-spin { animation: apSpin 1s linear infinite; }
        @keyframes apSpin { to { transform: rotate(360deg); } }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .ap-top-grid { grid-template-columns: 1fr; }
          .ap-info-row { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 560px) {
          .ap-page { padding: 72px 12px 40px; }
          .ap-detail { padding: 24px 20px; }
          .ap-info-row { grid-template-columns: 1fr; }
          .ap-pet-name { font-size: 26px; }
          .ap-option-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="ap-wrap">

        {/* Breadcrumb */}
        <div className="ap-breadcrumb">
          <button onClick={() => navigate(-1)} className="ap-back-btn">
            <ArrowLeft size={15} /> Back
          </button>
          <span className="ap-breadcrumb-sep">/</span>
          <Link to="/pets">Pets</Link>
          <span className="ap-breadcrumb-sep">/</span>
          <span className="ap-breadcrumb-current">{pet.name}</span>
        </div>

        {/* Top grid */}
        <div className="ap-top-grid">

          {/* Gallery card */}
          <div className="ap-gallery-card">
            <ImageGallery images={images} name={pet.name} />
            <div className="ap-pet-identity">
              <div>
                <h1 className="ap-pet-name">{pet.name}</h1>
                <p className="ap-pet-breed">{pet.breed} · {pet.species}</p>
                <span className="ap-pet-status" style={{ background: statusBg, color: statusColor }}>
                  {pet.status === 'Pending'
                    ? <><Clock size={12} /> Pending adoption</>
                    : pet.status === 'Adopted'
                    ? <><CheckCircle2 size={12} /> Adopted</>
                    : <><CheckCircle2 size={12} /> Available</>
                  }
                </span>
              </div>
              <div className="ap-action-row">
                <button
                  className={`ap-icon-btn${isWishlisted ? ' heart-active' : ''}`}
                  onClick={toggleWishlist}
                  title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                >
                  <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                </button>
                <button
                  className="ap-icon-btn"
                  onClick={() => navigator.share?.({ title: `Adopt ${pet.name}`, url: window.location.href }).catch(() => {})}
                  title="Share"
                >
                  <Share2 size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Form card */}
          <div className="ap-form-card">
            {actionError && (
              <div className="ap-action-error">
                <AlertCircle size={15} /> {actionError}
              </div>
            )}
            {existingRequest ? (
              <div className="ap-banner">
                <div className="ap-banner-icon">🎉</div>
                <h3>Request submitted!</h3>
                <p>Your adoption request for {pet.name} is <strong>{existingRequest.status}</strong>. The shelter will reach out soon.</p>
              </div>
            ) : isPending ? (
              <div className="ap-banner" style={{ '--banner-color': '#c8860a' }}>
                <div className="ap-banner-icon">⏳</div>
                <h3>Adoption pending</h3>
                <p>Someone else is currently in the process of adopting {pet.name}. Check back soon.</p>
              </div>
            ) : (
              <AdoptionForm pet={pet} onSubmit={handleAdoptSubmit} loading={submitting} user={user} />
            )}
          </div>
        </div>

        {/* Detail section */}
        <div className="ap-detail">
          <div className="ap-info-row">
            <div className="ap-info-tile">
              <div className="ap-info-tile-icon"><Calendar size={18} /></div>
              <div>
                <div className="ap-info-tile-lbl">Age</div>
                <div className="ap-info-tile-val">{formatAge(pet.ageWeeks)}</div>
              </div>
            </div>
            <div className="ap-info-tile">
              <div className="ap-info-tile-icon"><Info size={18} /></div>
              <div>
                <div className="ap-info-tile-lbl">Gender</div>
                <div className="ap-info-tile-val">{pet.gender || '—'}</div>
              </div>
            </div>
            <div className="ap-info-tile">
              <div className="ap-info-tile-icon"><MapPin size={18} /></div>
              <div>
                <div className="ap-info-tile-lbl">Location</div>
                <div className="ap-info-tile-val">{pet.location || '—'}</div>
              </div>
            </div>
            <div className="ap-info-tile">
              <div className="ap-info-tile-icon"><Home size={18} /></div>
              <div>
                <div className="ap-info-tile-lbl">Size</div>
                <div className="ap-info-tile-val">{pet.size || 'Medium'}</div>
              </div>
            </div>
          </div>

          <h2 className="ap-section-title">About {pet.name}</h2>
          <p className="ap-description">
            {pet.description ||
              `${pet.name} is a lovely ${pet.breed} looking for a forever home. ${pet.gender === 'Male' ? 'He' : 'She'} is ${formatAge(pet.ageWeeks)} old and currently in ${pet.location}. ${pet.traits?.length ? `Known for being ${pet.traits.join(', ').toLowerCase()}.` : ''} ${pet.name} would make a wonderful companion for the right family.`
            }
          </p>

          <h2 className="ap-section-title">Personality & traits</h2>
          <div className="ap-traits">
            {(pet.traits?.length ? pet.traits : ['Friendly', 'Playful', 'Affectionate']).map(t => (
              <span key={t} className="ap-trait">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdoptPage;