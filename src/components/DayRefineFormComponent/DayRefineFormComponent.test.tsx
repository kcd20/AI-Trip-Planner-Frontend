import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { TripSlot } from '../../types/TripItinerary';

import DayRefineFormComponent from './DayRefineFormComponent';

const ownPlace = (id: string) => ({
  id,
  place: `Mine ${id}`,
  note: '',
  userAdded: true,
});

const SLOTS: TripSlot[] = [
  {
    id: 'd1-morning',
    period: 'morning',
    area: '',
    items: ['a', 'b', 'c', 'd'].map(ownPlace),
  },
  {
    id: 'd1-evening',
    period: 'evening',
    area: 'Shinjuku',
    items: [{ id: 'e', place: 'Golden Gai', note: 'Bars.', userAdded: false }],
  },
];

const renderForm = (props = {}) => {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  render(
    <DayRefineFormComponent
      dayNumber={2}
      error={null}
      isRefining={false}
      slots={SLOTS}
      onCancel={onCancel}
      onSubmit={onSubmit}
      {...props}
    />
  );
  return { onSubmit, onCancel };
};

describe('DayRefineFormComponent', () => {
  it('says your own places are kept', () => {
    renderForm();
    expect(
      screen.getByText('Places you added stay as they are.')
    ).toBeInTheDocument();
  });

  it('can’t change a time of day that only holds your own places', () => {
    renderForm();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Change' }));
    expect(
      screen.getByRole('option', { name: 'Morning (all your places)' })
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('option', { name: 'Evening' })).not.toHaveAttribute(
      'aria-disabled'
    );
  });

  it('sends the part of the day and the request', () => {
    const { onSubmit } = renderForm();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Change' }));
    fireEvent.click(screen.getByRole('option', { name: 'Evening' }));
    fireEvent.change(
      screen.getByRole('textbox', { name: 'What would you like?' }),
      { target: { value: 'Somewhere quieter' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Change evening' }));
    expect(onSubmit).toHaveBeenCalledWith('evening', 'Somewhere quieter');
  });

  it('shows progress and lets you stop while the AI works', () => {
    const { onCancel } = renderForm({ isRefining: true });
    expect(screen.getByRole('button', { name: 'Changing…' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(onCancel).toHaveBeenCalled();
  });

  it('shows an error', () => {
    renderForm({ error: 'The AI is busy.' });
    expect(screen.getByText('The AI is busy.')).toBeInTheDocument();
  });
});
