import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import IncidentsPage from './pages/IncidentsPage.jsx';
import CreateIncidentPage from './pages/CreateIncidentPage.jsx';
import IncidentDetailsPage from './pages/IncidentDetailsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() { return <BrowserRouter><Routes><Route element={<Layout/>}><Route index element={<DashboardPage/>}/><Route path="incidents" element={<IncidentsPage/>}/><Route path="incidents/new" element={<CreateIncidentPage/>}/><Route path="incidents/:id" element={<IncidentDetailsPage/>}/><Route path="incidents/:id/edit" element={<CreateIncidentPage/>}/><Route path="*" element={<NotFoundPage/>}/></Route></Routes><Toaster position="bottom-right" toastOptions={{ style: { background: '#171b22', color: '#e7ebf0', border: '1px solid #292f39' } }}/></BrowserRouter>; }
