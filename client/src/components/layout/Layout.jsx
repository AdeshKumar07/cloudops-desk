import { NavLink, Outlet } from 'react-router-dom';
import { Activity, Bell, ChevronDown, CirclePlus, Cloud, LayoutDashboard, Menu, Search, Server, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/incidents', label: 'All incidents', icon: Activity },
  { to: '/incidents/new', label: 'Report incident', icon: CirclePlus }
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  return <div className="app-shell">
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Cloud size={19}/></span><span>cloudops<span className="brand-light">desk</span></span><button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-icon"><Server size={16}/></div><div><strong>Acme infrastructure</strong><small>Production workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="sidebar-nav">{links.map(({ to, label, icon: Icon, end }) => <NavLink end={end} key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18}/><span>{label}</span>{label === 'All incidents' && <span className="nav-indicator"/>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="uptime-card"><div className="uptime-icon"><ShieldCheck size={17}/></div><div><b>All systems operational</b><small>Last checked just now</small></div><span className="live-dot"/></div><div className="user-row"><div className="avatar">JD</div><div className="user-copy"><b>Jordan Davis</b><small>Platform engineer</small></div><ChevronDown size={15}/></div></div>
    </aside>
    {open && <button className="mobile-backdrop" onClick={() => setOpen(false)} aria-label="Close menu"/>}
    <div className="main-area"><header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><div className="breadcrumb">Workspace <span>/</span> <b>Operations</b></div></div><div className="topbar-actions"><div className="global-search"><Search size={16}/><span>Search anything...</span><kbd>⌘ K</kbd></div><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">JD</div></div></header><main className="page-content"><Outlet/></main><footer className="footer"><span><i className="tiny-live"/> Systems are running normally</span><span>CloudOps Desk <b>·</b> v1.0.0</span></footer></div>
  </div>;
}
