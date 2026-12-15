import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Activity, ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Layout({ children }) {
  const { activeUser, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const closeMenus = () => { setMenuOpen(false); setProfileOpen(false); };
  const handleLogout = async () => { try { await logout(); } catch { /* sesi mungkin sudah berakhir di server */ } finally { closeMenus(); navigate('/kalkulator'); } };
  const navClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;

  return <>
    <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/kalkulator" className="brand" onClick={closeMenus} aria-label="BMI Tracker - Beranda">
          <span className="brand-icon"><Activity size={21} strokeWidth={2.3}/></span>
          <span>BMI Tracker</span>
        </Link>
        <button className="nav-toggle" type="button" aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'} aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>
          {menuOpen ? <X size={21}/> : <Menu size={21}/>}
        </button>
        <div className={`nav-collapse ${menuOpen ? 'is-open' : ''}`}>
          <nav className="nav-links" aria-label="Navigasi utama">
            <NavLink to="/kalkulator" className={navClass} onClick={closeMenus}>Kalkulator BMI</NavLink>
            {activeUser && <>
              <NavLink to="/dashboard" className={navClass} onClick={closeMenus}>Dashboard</NavLink>
              <NavLink to="/diet" className={navClass} onClick={closeMenus}>Program Diet</NavLink>
              <NavLink to="/gemuk" className={navClass} onClick={closeMenus}>Program Penggemuk</NavLink>
            </>}
          </nav>
          {!activeUser ? <div className="nav-user nav-guest-actions">
            <Link className="nav-text-btn" to="/masuk" onClick={closeMenus}>Masuk</Link>
            <Link className="btn btn-primary nav-register-btn" to="/daftar" onClick={closeMenus}>Buat Akun</Link>
          </div> : <div className="nav-user nav-user-dropdown">
            <button className="nav-user-trigger" type="button" onClick={() => setProfileOpen(v => !v)} aria-expanded={profileOpen} aria-haspopup="menu">
              <span className="avatar">{activeUser.name?.[0]?.toUpperCase() || 'U'}</span>
              <span className="nav-user-name">{activeUser.name}</span>
              <ChevronDown size={15}/>
            </button>
            {profileOpen && <div className="nav-user-menu" role="menu">
              <Link to="/profil" className="nav-dropdown-item" role="menuitem" onClick={closeMenus}><UserRound size={16}/> Profil Saya</Link>
              <button className="nav-dropdown-item is-danger" type="button" role="menuitem" onClick={handleLogout}><LogOut size={16}/> Keluar</button>
            </div>}
          </div>}
        </div>
      </div>
    </header>
    {menuOpen && <button type="button" className="nav-backdrop is-open" aria-label="Tutup menu" onClick={closeMenus}/>}
    {children}
  </>;
}

export function PageContainer({ children, className = '', ...props }) {
  return <main id="main-content" className={`page ${className}`} tabIndex="-1" {...props}>{children}</main>;
}

export function PageHeading({ eyebrow = 'Standar Kemenkes RI', title, description, action }) {
  return <div className="page-head">
    <div><span className="badge">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {action && <div className="page-head-action">{action}</div>}
  </div>;
}

export function Toast() {
  const { toast } = useApp();
  return <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">{toast}</div>;
}

export function Modal({ title, description, onClose, children, wide = false }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={`modal-card ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby={description ? 'modal-description' : undefined}>
      <div className="dlg-head"><div><h2 id="modal-title">{title}</h2>{description && <p id="modal-description">{description}</p>}</div><button className="icon-btn" type="button" aria-label="Tutup dialog" onClick={onClose}><X size={19}/></button></div>
      {children}
    </section>
  </div>;
}

export function Field({ label, id, error, hint, children, className = '' }) {
  return <div className={`form-group ${className}`}>
    <label className="form-label" htmlFor={id}>{label}</label>
    {children}
    {hint && <small className="field-hint">{hint}</small>}
    {error && <div className="error-message visible" role="alert">{error}</div>}
  </div>;
}

export function StatCard({ label, value, unit, sub, tint = false, action, pill, valueClassName = '' }) {
  return <section className={`stat-card ${tint ? 'tint' : ''}`}>
    <div className="row-between stat-top"><span className="stat-label">{label}</span>{action || pill}</div>
    <div className={`stat-value ${valueClassName}`.trim()}><span className="num">{value ?? '—'}</span>{unit && <span className="unit">{unit}</span>}</div>
    {sub && <div className="stat-sub">{sub}</div>}
  </section>;
}
