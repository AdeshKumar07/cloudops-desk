import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CheckCircle2, CircleAlert, Clock3, Plus, Server, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';
import IncidentTable from '../components/incidents/IncidentTable.jsx';
import { dashboardApi } from '../services/api.js';

const severityOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const severityColors = { CRITICAL: '#f87171', HIGH: '#fb923c', MEDIUM: '#fbbf24', LOW: '#38bdf8' };
const statusOrder = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

function Distribution({ title, data, order, colors, total }) { return <section className="panel distribution"><div className="panel-heading"><div><h2>{title}</h2><p>Current incident breakdown</p></div><button className="icon-button" aria-label={`${title} options`}>···</button></div><div className="distribution-list">{order.map((key, i) => { const value = data[key] || 0; return <div className="distribution-row" key={key}><span className="distribution-dot" style={{ '--dot-color': colors[key] }}/><span className="distribution-label">{key.replace('_', ' ')}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${total ? Math.max((value / total) * 100, value ? 5 : 0) : 0}%`, background: colors[key] }}/></div><b>{value}</b></div>; })}</div><div className="distribution-total"><span>Total incidents</span><strong>{total}</strong></div></section>; }

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { dashboardApi.stats().then(setStats).catch(error => toast.error(error.userMessage)).finally(() => setLoading(false)); }, []);
  const statusColors = { OPEN: '#38bdf8', IN_PROGRESS: '#a78bfa', RESOLVED: '#34d399', CLOSED: '#758194' };
  return <>
    <PageHeader eyebrow={new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()} title="Good morning, Jordan 👋" description="Here's what's happening across your infrastructure today." action={<Link className="button button-primary" to="/incidents/new"><Plus size={16}/> Report incident</Link>}/>
    <section className="stats-grid">
      <StatCard label="Total incidents" value={stats?.total ?? '—'} icon={Activity}/>
      <StatCard label="Open incidents" value={stats?.byStatus.OPEN ?? '—'} icon={CircleAlert} tone="cyan"/>
      <StatCard label="In progress" value={stats?.byStatus.IN_PROGRESS ?? '—'} icon={Clock3} tone="purple"/>
      <StatCard label="Resolved" value={stats?.byStatus.RESOLVED ?? '—'} icon={CheckCircle2} tone="green"/>
      <StatCard label="Closed" value={stats?.byStatus.CLOSED ?? '—'} icon={Server} tone="slate"/>
      <StatCard label="Critical" value={stats?.critical ?? '—'} note="All open and closed records" icon={ShieldAlert} tone="red"/>
    </section>
    <section className="dashboard-grid"><Distribution title="By severity" data={stats?.bySeverity || {}} order={severityOrder} colors={severityColors} total={stats?.total || 0}/><Distribution title="By status" data={stats?.byStatus || {}} order={statusOrder} colors={statusColors} total={stats?.total || 0}/></section>
    <section className="panel recent-panel"><div className="panel-heading recent-heading"><div><div className="panel-title-line"><h2>Recent incidents</h2><span className="live-pill"><i/> LIVE</span></div><p>Latest updates from your team</p></div><Link className="text-link" to="/incidents">View all incidents <ArrowRight size={14}/></Link></div><IncidentTable incidents={stats?.recent || []} loading={loading}/></section>
  </>;
}
