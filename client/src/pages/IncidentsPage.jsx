import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import IncidentTable from '../components/incidents/IncidentTable.jsx';
import { incidentApi } from '../services/api.js';

export default function IncidentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const params = { page: Number(searchParams.get('page') || 1), limit: 10, search: searchParams.get('search') || '', severity: searchParams.get('severity') || '', status: searchParams.get('status') || '', category: searchParams.get('category') || '', sort: searchParams.get('sort') || 'newest' };
  const load = useCallback(() => { setLoading(true); incidentApi.list(params).then(setResult).catch(error => toast.error(error.userMessage)).finally(() => setLoading(false)); }, [searchParams.toString()]);
  useEffect(() => { load(); }, [load]);
  function update(key, value) { const next = new URLSearchParams(searchParams); if (value) next.set(key, value); else next.delete(key); if (key !== 'page') next.delete('page'); setSearchParams(next); }
  function doSearch(event) { event.preventDefault(); update('search', search.trim()); }
  async function deleteIncident(item) { if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return; try { await incidentApi.remove(item._id); toast.success('Incident deleted'); load(); } catch (error) { toast.error(error.userMessage); } }
  const activeCount = [params.severity, params.status, params.category].filter(Boolean).length;
  return <><PageHeader eyebrow="OPERATIONS / INCIDENTS" title="All incidents" description="Track, triage, and resolve infrastructure issues in one place." action={<Link className="button button-primary" to="/incidents/new"><Plus size={16}/> Report incident</Link>}/>
    <section className="panel incidents-panel"><div className="incidents-toolbar"><form className="table-search" onSubmit={doSearch}><Search size={16}/><input aria-label="Search incidents" placeholder="Search incidents…" value={search} onChange={event => setSearch(event.target.value)}/>{search && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => { setSearch(''); update('search', ''); }}><X size={14}/></button>}<button type="submit" className="search-submit">Search</button></form><div className="filter-controls"><label className="filter-select"><span className="filter-icon"><SlidersHorizontal size={15}/>{activeCount > 0 && <i/>}</span><select aria-label="Filter by severity" value={params.severity} onChange={event => update('severity', event.target.value)}><option value="">All severities</option>{['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(value => <option key={value} value={value}>{value}</option>)}</select></label><label className="filter-select"><select aria-label="Filter by status" value={params.status} onChange={event => update('status', event.target.value)}><option value="">All statuses</option>{['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(value => <option key={value} value={value}>{value.replace('_', ' ')}</option>)}</select></label><label className="filter-select"><select aria-label="Filter by category" value={params.category} onChange={event => update('category', event.target.value)}><option value="">All categories</option>{['Infrastructure', 'Deployment', 'Networking', 'Security', 'Database', 'Monitoring', 'Other'].map(value => <option key={value}>{value}</option>)}</select></label><label className="filter-select sort-select"><select aria-label="Sort incidents" value={params.sort} onChange={event => update('sort', event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="updated">Recently updated</option><option value="severity">Severity</option></select></label></div></div>
      <div className="results-line"><span>{loading ? 'Loading incidents…' : <><b>{result.pagination.total}</b> incident{result.pagination.total === 1 ? '' : 's'} found</>}</span>{activeCount > 0 && <button className="clear-filters" onClick={() => setSearchParams(searchParams.get('search') ? { search: searchParams.get('search') } : {})}>Clear filters <X size={12}/></button>}</div>
      <IncidentTable incidents={result.data} loading={loading} onDelete={deleteIncident}/>
      <div className="pagination"><span>Page <b>{result.pagination.page}</b> of <b>{Math.max(result.pagination.pages, 1)}</b></span><div><button className="page-button" disabled={params.page <= 1 || loading} aria-label="Previous page" onClick={() => update('page', String(params.page - 1))}><ChevronLeft size={16}/></button><span className="page-count">{params.page} / {Math.max(result.pagination.pages, 1)}</span><button className="page-button" disabled={params.page >= result.pagination.pages || loading} aria-label="Next page" onClick={() => update('page', String(params.page + 1))}><ChevronRight size={16}/></button></div></div>
    </section></>;
}
