import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { describe, it, expect, vi } from 'vitest';

import FormComponent from './FormComponent';

vi.mock('../../fields/DestinationsField/DestinationsField', () => ({
  default: () => <div>DestinationsField</div>,
}));
vi.mock('../../fields/LengthOfTripField/LengthOfTripField', () => ({
  default: () => <div>LengthOfTripField</div>,
}));
vi.mock('../../fields/ArrivalAirportField/ArrivalAirportField', () => ({
  default: () => <div>ArrivalAirportField</div>,
}));
vi.mock('../../fields/DepartureAirportField/DepartureAirportField', () => ({
  default: () => <div>DepartureAirportField</div>,
}));
vi.mock('../../fields/TimeOfArrivalField/TimeOfArrivalField', () => ({
  default: () => <div>TimeOfArrivalField</div>,
}));
vi.mock('../../fields/TimeOfDepartureField/TimeOfDepartureField', () => ({
  default: () => <div>TimeOfDepartureField</div>,
}));

const Wrapper = ({
  children,
  destinations = [],
}: {
  children: ReactNode;
  destinations?: string[];
}) => {
  const methods = useForm({ defaultValues: { destinations } });
  return <FormProvider {...methods}>{children}</FormProvider>;
};

describe('FormComponent', () => {
  it('renders all fields correctly', () => {
    render(<FormComponent />, { wrapper: Wrapper });

    // Mandatory fields
    expect(screen.getByText('DestinationsField')).toBeInTheDocument();
    expect(screen.getByText('LengthOfTripField')).toBeInTheDocument();

    // Optional fields
    expect(screen.getByText('ArrivalAirportField')).toBeInTheDocument();
    expect(screen.getByText('DepartureAirportField')).toBeInTheDocument();
    expect(screen.getByText('TimeOfArrivalField')).toBeInTheDocument();
    expect(screen.getByText('TimeOfDepartureField')).toBeInTheDocument();
  });

  it('labels the required and optional sections', () => {
    render(<FormComponent />, { wrapper: Wrapper });

    expect(
      screen.getByRole('heading', { name: 'Where & how long' })
    ).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Flights' })
    ).toBeInTheDocument();
    expect(screen.getByText('Optional')).toBeInTheDocument();
  });

  it('previews the selected prefectures on the small map', () => {
    render(<FormComponent />, {
      wrapper: ({ children }) => (
        <Wrapper destinations={['Tokyo', 'Kyoto']}>{children}</Wrapper>
      ),
    });

    expect(
      screen.getByRole('img', {
        name: 'Map of Japan with Tokyo, Kyoto highlighted',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('2 selected:')).toBeInTheDocument();
  });
});
