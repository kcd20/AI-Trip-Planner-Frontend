import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import GeneratingTripComponent, {
  SLOW_THRESHOLD_SECONDS,
  STATUS_INTERVAL_SECONDS,
} from './GeneratingTripComponent';

describe('GeneratingTripComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const advanceSeconds = (seconds: number) => {
    act(() => {
      vi.advanceTimersByTime(seconds * 1000);
    });
  };

  it('starts with a status message for the first destination', () => {
    render(
      <GeneratingTripComponent
        destinations={['Tokyo', 'Kyoto']}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Planning your days in Tokyo…'
    );
    expect(screen.getByText('0s elapsed')).toBeInTheDocument();
  });

  it('cycles through the status messages and stops on the last one', () => {
    render(
      <GeneratingTripComponent destinations={['Tokyo']} onCancel={vi.fn()} />
    );

    advanceSeconds(STATUS_INTERVAL_SECONDS);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Working out train routes and travel times…'
    );

    advanceSeconds(STATUS_INTERVAL_SECONDS * 10);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Putting the finishing touches on your itinerary…'
    );
  });

  it('shows a still working note once generation is slow', () => {
    render(
      <GeneratingTripComponent destinations={['Tokyo']} onCancel={vi.fn()} />
    );

    expect(screen.queryByText(/Still working/)).not.toBeInTheDocument();

    advanceSeconds(SLOW_THRESHOLD_SECONDS);

    expect(screen.getByText(/Still working/)).toBeInTheDocument();
    expect(
      screen.getByText(`${SLOW_THRESHOLD_SECONDS}s elapsed`)
    ).toBeInTheDocument();
  });

  it('calls onCancel when Cancel is clicked', () => {
    const onCancel = vi.fn();
    render(
      <GeneratingTripComponent destinations={['Tokyo']} onCancel={onCancel} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
