import { fireEvent, render } from '@testing-library/react-native';

import { EvmChart } from '../../features/evm/EvmChart';
import { ActivityEvm } from '../api/client';
import { formatDate } from './date';
import {
  formatAmount,
  formatIndex,
  getIndexIcon,
  getIndexTone,
  getProjectStatusLabel,
  getProjectStatusTone,
} from './format';

describe('EVM presentation formatting', () => {
  it('formats Colombian amounts and null values', () => {
    expect(formatAmount(2785.71)).toBe('2.785,71');
    expect(formatAmount(null)).toBe('—');
  });

  it('formats indices to two decimals and uses the displayed threshold', () => {
    expect(formatIndex(0.999)).toBe('1,00');
    expect(getIndexTone(0.999)).toBe('good');
    expect(getIndexTone(0.994)).toBe('bad');
    expect(getIndexTone(null)).toBe('neutral');
    expect(getIndexIcon(null)).toBe('○');
    expect(getIndexIcon(1)).toBe('✓');
  });

  it('maps all project states to accessible labels and tones', () => {
    expect(getProjectStatusLabel('SALUDABLE')).toBe('Saludable');
    expect(getProjectStatusLabel('EN_RIESGO')).toBe('En riesgo');
    expect(getProjectStatusLabel('SIN_DATOS')).toBe('Sin datos');
    expect(getProjectStatusTone('SALUDABLE')).toBe('good');
    expect(getProjectStatusTone('EN_RIESGO')).toBe('bad');
    expect(getProjectStatusTone('SIN_DATOS')).toBe('neutral');
  });

  it('formats Colombian dates and handles malformed input', () => {
    expect(formatDate('2026-12-15T00:00:00.000Z')).toContain('2026');
    expect(formatDate('no-es-fecha')).toBe('Fecha no disponible');
  });
});

describe('EVM chart empty state', () => {
  it('offers a way to create the first activity when no data exists', async () => {
    const onCreate = jest.fn();
    const view = await render(
      <EvmChart activities={[] as ActivityEvm[]} onCreate={onCreate} />,
    );
    await fireEvent.press(
      view.getByRole('button', { name: 'Crear primera actividad' }),
    );
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(view.getByText('Aún no hay actividades para comparar')).toBeTruthy();
  });
});
