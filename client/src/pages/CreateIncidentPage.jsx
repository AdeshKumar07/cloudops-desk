import { ClipboardPlus } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import IncidentForm from '../components/incidents/IncidentForm.jsx';
import { incidentApi } from '../services/api.js';

export default function CreateIncidentPage() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  useEffect(() => { if (id) incidentApi.get(id).then(setIncident).catch(error => toast.error(error.userMessage)).finally(() => setLoading(false)); }, [id]);
  return <><PageHeader eyebrow={id ? 'INCIDENT MANAGEMENT' : 'INCIDENT MANAGEMENT'} title={id ? 'Edit incident' : 'Report an incident'} description={id ? 'Update the details so your team has the latest context.' : 'Capture the details and get the right people on it.'}/><div className="form-layout"><div className="form-card"><div className="form-card-top"><div className="form-card-icon"><ClipboardPlus size={18}/></div><div><b>{id ? 'Incident details' : 'New incident'}</b><span>Fields marked <em>*</em> are required</span></div></div>{loading ? <div className="table-loading">Loading incident…</div> : id && !incident ? <div className="empty-state"><h3>Incident unavailable</h3><p>Could not find this incident.</p></div> : <IncidentForm incident={incident} editing={Boolean(id)}/>}</div><aside className="form-aside"><div className="aside-icon">✦</div><h3>Clear reports, faster response.</h3><p>A little context goes a long way. Include what changed, the scope of impact, and any investigation so far.</p><div className="aside-rule"/><div className="aside-metric"><b>01</b><span>Describe the impact</span></div><div className="aside-metric"><b>02</b><span>Assign an owner</span></div><div className="aside-metric"><b>03</b><span>Keep the timeline updated</span></div><div className="aside-foot"><i/> Your report is visible to the entire workspace</div></aside></div></>;
}
