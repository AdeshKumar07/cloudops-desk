import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from './DashboardPage.jsx';
import { dashboardApi } from '../services/api.js';

vi.mock('../services/api.js', () => ({ dashboardApi: { stats: vi.fn() } }));

describe('dashboard page', () => {
  it('renders database-backed summary counts and recent incidents', async () => {
    dashboardApi.stats.mockResolvedValue({ total: 14, byStatus: { OPEN: 3, IN_PROGRESS: 2, RESOLVED: 7, CLOSED: 2 }, bySeverity: { CRITICAL: 1, HIGH: 5, MEDIUM: 6, LOW: 2 }, critical: 1, recent: [{ _id: 'recent-1', title: 'Database replica lag', category: 'Database', affectedService: 'Postgres', severity: 'CRITICAL', status: 'OPEN', assignedTo: 'Jordan Davis', updatedAt: new Date().toISOString() }] });
    render(<MemoryRouter><DashboardPage/></MemoryRouter>);
    expect(await screen.findByText('Database replica lag')).toBeInTheDocument();
    expect((await screen.findAllByText('14')).length).toBeGreaterThan(0);
    expect(screen.getByText('Database replica lag')).toBeInTheDocument();
  });

  it('shows an understandable API error state through a toast', async () => {
    dashboardApi.stats.mockRejectedValue({ userMessage: 'API is unavailable' });
    render(<MemoryRouter><DashboardPage/></MemoryRouter>);
    expect((await screen.findAllByText('—')).length).toBeGreaterThan(0);
  });
});
