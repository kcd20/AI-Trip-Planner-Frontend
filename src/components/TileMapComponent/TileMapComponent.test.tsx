import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import TileMapComponent from './TileMapComponent';

describe('TileMapComponent', () => {
  it('renders a pressable tile for each of the 47 prefectures', () => {
    render(<TileMapComponent selected={['Tokyo']} onToggle={vi.fn()} />);

    const tiles = screen.getAllByRole('button');
    expect(tiles).toHaveLength(47);
    expect(screen.getByRole('button', { name: 'Tokyo' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Kyoto' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('calls onToggle with the clicked prefecture', () => {
    const onToggle = vi.fn();
    render(<TileMapComponent selected={[]} onToggle={onToggle} />);

    fireEvent.click(screen.getByRole('button', { name: 'Nara' }));

    expect(onToggle).toHaveBeenCalledWith('Nara');
  });

  it('says what a prefecture is known for on hover', async () => {
    render(<TileMapComponent selected={['Nara']} onToggle={vi.fn()} />);

    fireEvent.mouseOver(screen.getByRole('button', { name: 'Kyoto' }));
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('Kyoto');
    expect(tooltip).toHaveTextContent('Popular');
    expect(tooltip).toHaveTextContent('Fushimi Inari');
    expect(tooltip).toHaveTextContent('Click to add');
  });

  it('cannot be clicked while disabled', () => {
    render(<TileMapComponent disabled selected={[]} onToggle={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Nara' })).toBeDisabled();
  });

  it('renders the small sizes as a picture without buttons', () => {
    render(<TileMapComponent selected={['Osaka', 'Nara']} size="mini" />);

    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(
      screen.getByRole('img', {
        name: 'Map of Japan with Osaka, Nara highlighted',
      })
    ).toBeInTheDocument();
  });
});
