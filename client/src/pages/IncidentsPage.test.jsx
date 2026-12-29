import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import IncidentsPage from './IncidentsPage.jsx';
import { incidentApi } from '../services/api.js';

vi.mock('../services/api.js', () => ({ incidentApi: { list: vi.fn() } }));

describe('incidents page', () => {
  it('loads and renders incidents from the API', async () => {
    incidentApi.list.mockResolvedValue({ data: [{ _id: '1', title: 'Cache unavailable', category: 'Infrastructure', affectedService: 'Redis', severity: 'HIGH', status: 'OPEN', assignedTo: 'Jordan Davis', updatedAt: new Date().toISOString() }], pagination: { page: 1, pages: 1, total: 1 } });
    render(<MemoryRouter><IncidentsPage/></MemoryRouter>);
    expect(await screen.findByText('Cache unavailable')).toBeInTheDocument();
    await waitFor(() => expect(incidentApi.list).toHaveBeenCalled());
  });
  it('shows an empty state after a successful empty response', async () => {
    incidentApi.list.mockResolvedValue({ data: [], pagination: { page: 1, pages: 0, total: 0 } });
    render(<MemoryRouter><IncidentsPage/></MemoryRouter>);
    expect(await screen.findByText('No incidents found')).toBeInTheDocument();
  });
});
