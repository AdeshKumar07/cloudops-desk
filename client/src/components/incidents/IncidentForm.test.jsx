import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import IncidentForm, { initialIncident, validateIncident } from './IncidentForm.jsx';

describe('incident form', () => {
  it('reports required and minimum length validation errors', () => {
    expect(Object.keys(validateIncident(initialIncident))).toEqual(['title', 'description', 'assignedTo', 'affectedService']);
  });
  it('shows inline feedback when submitting an incomplete incident', () => {
    render(<MemoryRouter><IncidentForm/></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /create incident/i }));
    expect(screen.getByText(/title with at least 3 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/description with at least 10 characters/i)).toBeInTheDocument();
  });
});
