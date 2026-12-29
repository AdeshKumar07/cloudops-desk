import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function NotFoundPage() { return <div className="not-found"><div className="not-found-code">404</div><h1>Page not found</h1><p>This page doesn't exist or may have moved.</p><Link className="button button-ghost" to="/"><ArrowLeft size={15}/> Back to overview</Link></div>; }
