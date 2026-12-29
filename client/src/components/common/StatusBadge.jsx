import { display } from '../../utils/format.js';
export function StatusBadge({ value }) { return <span className={`badge badge-status status-${value?.toLowerCase()}`}>{display(value)}</span>; }
export function SeverityBadge({ value }) { return <span className={`badge badge-severity severity-${value?.toLowerCase()}`}><i/>{display(value)}</span>; }
