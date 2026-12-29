import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, ChevronDown, Clock3, Pencil, Server, Trash2, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { SeverityBadge, StatusBadge } from '../components/common/StatusBadge.jsx';
import { incidentApi } from '../services/api.js';
import { dateLabel, display } from '../utils/format.js';

export default function IncidentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { incidentApi.get(id).then(setItem).catch(error => toast.error(error.userMessage)).finally(() => setLoading(false)); }, [id]);
  async function changeStatus(event) { try { const updated = await incidentApi.updateStatus(id, event.target.value); setItem(updated); toast.success('Status updated'); } catch (error) { toast.error(error.userMessage); } }
  async function remove() { if (!window.confirm('Delete this incident? This cannot be undone.')) return; try { await incidentApi.remove(id); toast.success('Incident deleted'); navigate('/incidents'); } catch (error) { toast.error(error.userMessage); } }
  if (loading) return <div className="table-loading detail-loading">Loading incident…</div>;
  if (!item) return <div className="not-found"><div className="not-found-code">404</div><h1>Incident not found</h1><p>This incident may have been removed or the link is incorrect.</p><Link className="button button-ghost" to="/incidents"><ArrowLeft size={15}/> Back to incidents</Link></div>;
  return <><PageHeader eyebrow={`INCIDENTS / ${item._id.slice(-6).toUpperCase()}`} title={item.title} description={`${item.category} · Reported ${dateLabel(item.createdAt)}`} action={<div className="detail-actions"><Link className="button button-ghost" to={`/incidents/${id}/edit`}><Pencil size={15}/> Edit</Link><button className="button button-danger-outline" onClick={remove}><Trash2 size={15}/></button></div>}/>
    <div className="detail-grid"><div className="detail-main"><section className="panel detail-panel"><div className="detail-panel-heading"><h2>Incident overview</h2><span className="incident-id">ID {item._id}</span></div><div className="detail-badges"><SeverityBadge value={item.severity}/><StatusBadge value={item.status}/><span className="category-chip">{item.category}</span></div><h3 className="detail-title">{item.title}</h3><p className="detail-description">{item.description}</p><div className="detail-separator"/><div className="detail-meta-grid"><div><span className="meta-label"><Server size={14}/> Affected service</span><b>{item.affectedService}</b></div><div><span className="meta-label"><UserRound size={14}/> Assigned to</span><b>{item.assignedTo}</b></div><div><span className="meta-label"><CalendarDays size={14}/> Created</span><b>{dateLabel(item.createdAt)}</b></div><div><span className="meta-label"><Clock3 size={14}/> Last updated</span><b>{dateLabel(item.updatedAt)}</b></div></div></section>
    <section className="panel activity-panel"><div className="panel-heading"><div><h2>Activity history</h2><p>Changes and updates on this incident</p></div><span className="activity-count">{item.activityHistory?.length || 0} events</span></div><div className="timeline">{[...(item.activityHistory || [])].reverse().map((activity, index) => <div className="timeline-entry" key={`${activity.createdAt}-${index}`}><div className={`timeline-dot ${index === 0 ? 'timeline-current' : ''}`}>{index === 0 && <Check size={10}/>}</div><div><p>{activity.message}</p><span>{dateLabel(activity.createdAt)} · {new Date(activity.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div></div>)}</div></section></div>
    <aside className="detail-side"><section className="panel status-panel"><div className="panel-heading"><div><h2>Update status</h2><p>Changes are added to the activity log.</p></div></div><label className="field-label" htmlFor="status-select">Current status</label><div className="status-select-wrap"><select id="status-select" value={item.status} onChange={changeStatus}>{['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(value => <option key={value} value={value}>{display(value)}</option>)}</select><ChevronDown size={15}/></div></section><div className="detail-tip"><div className="detail-tip-icon">✦</div><b>Keep your team in the loop</b><p>Status changes are recorded automatically so everyone can follow the resolution.</p></div></aside></div></>;
}
