import { ArrowUpRight, MoreHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeverityBadge, StatusBadge } from '../common/StatusBadge.jsx';
import { relativeDate } from '../../utils/format.js';

export default function IncidentTable({ incidents, loading = false, onDelete }) {
  if (loading) return <div className="table-loading">Loading incidents…</div>;
  if (!incidents.length) return <div className="empty-state"><div className="empty-icon">↗</div><h3>No incidents found</h3><p>There are no incidents matching these filters.</p></div>;
  return <div className="table-wrap"><table className="incidents-table"><thead><tr><th>INCIDENT</th><th>SEVERITY</th><th>STATUS</th><th>ASSIGNEE</th><th>UPDATED</th><th/></tr></thead><tbody>{incidents.map(item => <tr key={item._id}><td><Link className="incident-title" to={`/incidents/${item._id}`}>{item.title}<ArrowUpRight size={13}/></Link><span className="incident-sub">{item.category} <i>·</i> {item.affectedService}</span></td><td><SeverityBadge value={item.severity}/></td><td><StatusBadge value={item.status}/></td><td><div className="assignee"><span className="mini-avatar">{item.assignedTo?.split(' ').map(x => x[0]).slice(0, 2).join('')}</span>{item.assignedTo}</div></td><td className="updated-cell">{relativeDate(item.updatedAt)}</td><td><div className="row-menu"><button className="icon-button" aria-label={`Actions for ${item.title}`} onClick={() => onDelete?.(item)}><MoreHorizontal size={18}/></button></div></td></tr>)}</tbody></table></div>;
}
