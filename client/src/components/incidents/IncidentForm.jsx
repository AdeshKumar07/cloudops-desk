import { useState } from 'react';
import { ArrowLeft, ArrowRight, CircleAlert, Save } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { incidentApi } from '../../services/api.js';

export const initialIncident = { title: '', description: '', severity: 'MEDIUM', category: 'Infrastructure', assignedTo: '', affectedService: '' };
export function validateIncident(values) {
  const errors = {};
  if (values.title.trim().length < 3) errors.title = 'Enter a title with at least 3 characters.';
  if (values.title.trim().length > 120) errors.title = 'Title must be 120 characters or fewer.';
  if (values.description.trim().length < 10) errors.description = 'Add a description with at least 10 characters.';
  if (values.description.trim().length > 3000) errors.description = 'Description must be 3000 characters or fewer.';
  if (values.assignedTo.trim().length < 2) errors.assignedTo = 'Enter the name of the person responsible.';
  if (values.affectedService.trim().length < 2) errors.affectedService = 'Enter the affected service.';
  return errors;
}

export default function IncidentForm({ incident, editing = false }) {
  const [values, setValues] = useState(incident || initialIncident);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const change = event => { const { name, value } = event.target; setValues(current => ({ ...current, [name]: value })); setErrors(current => ({ ...current, [name]: undefined })); };
  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateIncident(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const result = editing ? await incidentApi.update(incident._id, values) : await incidentApi.create(values);
      toast.success(editing ? 'Incident updated' : 'Incident reported');
      navigate(`/incidents/${result._id}`);
    } catch (error) { toast.error(error.userMessage || 'Could not save incident'); }
    finally { setSaving(false); }
  }
  return <form className="incident-form" onSubmit={submit} noValidate><div className="form-section"><div className="form-section-heading"><div className="form-number">01</div><div><h2>Incident overview</h2><p>Give your team the context they need to respond.</p></div></div>
    <label className="field-label" htmlFor="title">Incident title <span>*</span></label><input id="title" name="title" value={values.title} onChange={change} maxLength={120} placeholder="e.g. API response times above threshold" aria-invalid={!!errors.title}/>{errors.title && <span className="field-error">{errors.title}</span>}
    <div className="field-meta"><span>Keep it concise and descriptive</span><span>{values.title.length}/120</span></div>
    <label className="field-label" htmlFor="description">Description <span>*</span></label><textarea id="description" name="description" value={values.description} onChange={change} maxLength={3000} rows={5} placeholder="Describe what happened, who is affected, and any steps already taken…" aria-invalid={!!errors.description}/>{errors.description && <span className="field-error">{errors.description}</span>}
  </div><div className="form-section"><div className="form-section-heading"><div className="form-number">02</div><div><h2>Classification & ownership</h2><p>Set priority and route this incident to the right person.</p></div></div>
    <div className="field-grid"><div><label className="field-label" htmlFor="severity">Severity <span>*</span></label><select id="severity" name="severity" value={values.severity} onChange={change}><option value="LOW">Low — Minor impact</option><option value="MEDIUM">Medium — Degraded service</option><option value="HIGH">High — Major disruption</option><option value="CRITICAL">Critical — Service outage</option></select></div><div><label className="field-label" htmlFor="category">Category <span>*</span></label><select id="category" name="category" value={values.category} onChange={change}>{['Infrastructure', 'Deployment', 'Networking', 'Security', 'Database', 'Monitoring', 'Other'].map(value => <option key={value}>{value}</option>)}</select></div>
    <div><label className="field-label" htmlFor="assignedTo">Assigned to <span>*</span></label><input id="assignedTo" name="assignedTo" value={values.assignedTo} onChange={change} maxLength={80} placeholder="Team member name" aria-invalid={!!errors.assignedTo}/>{errors.assignedTo && <span className="field-error">{errors.assignedTo}</span>}</div><div><label className="field-label" htmlFor="affectedService">Affected service <span>*</span></label><input id="affectedService" name="affectedService" value={values.affectedService} onChange={change} maxLength={100} placeholder="e.g. API Gateway" aria-invalid={!!errors.affectedService}/>{errors.affectedService && <span className="field-error">{errors.affectedService}</span>}</div></div>
  </div><div className="form-note"><CircleAlert size={16}/><span><b>Response tip</b> &nbsp;Critical incidents should be escalated immediately through your on-call rotation.</span></div><div className="form-actions"><Link className="button button-ghost" to="/incidents"><ArrowLeft size={15}/> Cancel</Link><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editing ? <><Save size={15}/> Save changes</> : <>Create incident <ArrowRight size={15}/></>}</button></div></form>;
}
