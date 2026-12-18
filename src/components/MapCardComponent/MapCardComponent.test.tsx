import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import MapCardComponent from './MapCardComponent';

const Wrapper = ({ children }: { children: ReactNode }) => {
  const methods = useForm({ defaultValues: { destinations: ['Tokyo'] } });
  return (
    <Provider store={createStore()}>
      <FormProvider {...methods}>{children}</FormProvider>
    </Provider>
  );
};

describe('MapCardComponent', () => {
  it('adds and removes prefectures from the form when tiles are clicked', () => {
    render(<MapCardComponent />, { wrapper: Wrapper });

    expect(screen.getByTestId('MapCardComponent')).toHaveTextContent(
      '1 selected: Tokyo'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Kyoto' }));
    expect(screen.getByTestId('MapCardComponent')).toHaveTextContent(
      '2 selected: Tokyo, Kyoto'
    );
    expect(screen.getByRole('button', { name: 'Kyoto' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tokyo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kyoto' }));
    expect(screen.getByText('Nothing selected yet.')).toBeInTheDocument();
  });
});
