import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render } from '@testing-library/react-native';
import { ReactNode, createElement as mockCreateElement } from 'react';
import { Text as mockText } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ProjectDashboardScreen from '../../app/projects/[projectId]';
import { ProjectEvm } from '../../shared/api/client';

jest.mock('expo-router', () => ({
  Link: ({ children }: { children: ReactNode }) =>
    mockCreateElement(mockText, null, children),
  useLocalSearchParams: () => ({ projectId: 'project-demo' }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

const example: ProjectEvm = {
  projectId: 'project-demo',
  projectName: 'Proyecto de referencia',
  cutDate: null,
  consolidated: {
    bac: 3000,
    pv: 1100,
    ev: 1400,
    ac: 1300,
    cv: 100,
    sv: 300,
    cpi: 1.0769,
    spi: 1.2727,
    eac: 2785.71,
    vac: 214.29,
    cpiInterpretation: { category: 'UNDER_BUDGET', text: 'Bajo presupuesto' },
    spiInterpretation: {
      category: 'AHEAD',
      text: 'Adelantado respecto al cronograma',
    },
    status: 'SALUDABLE',
  },
  activities: [
    {
      activityId: 'activity-a',
      name: 'Actividad A',
      bac: 1000,
      pv: 500,
      ev: 400,
      ac: 500,
      cv: -100,
      sv: -100,
      cpi: 0.8,
      spi: 0.8,
      eac: 1250,
      vac: -250,
      cpiInterpretation: { category: 'OVER_BUDGET', text: 'Sobre presupuesto' },
      spiInterpretation: { category: 'BEHIND', text: 'Atrasado' },
    },
    {
      activityId: 'activity-b',
      name: 'Actividad B',
      bac: 2000,
      pv: 600,
      ev: 1000,
      ac: 800,
      cv: 200,
      sv: 400,
      cpi: 1.25,
      spi: 1.6667,
      eac: 1600,
      vac: 400,
      cpiInterpretation: { category: 'UNDER_BUDGET', text: 'Bajo presupuesto' },
      spiInterpretation: { category: 'AHEAD', text: 'Adelantado' },
    },
  ],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const queryClients: QueryClient[] = [];

function createQueryClient() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  queryClients.push(queryClient);
  return queryClient;
}

afterEach(() => {
  queryClients.forEach((queryClient) => queryClient.clear());
  queryClients.length = 0;
  jest.restoreAllMocks();
});

describe('project dashboard integration', () => {
  it('renders the backend EVM example without recalculating it', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(jsonResponse(example));
    const queryClient = createQueryClient();
    const view = await render(
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider
          initialMetrics={{
            frame: { x: 0, y: 0, width: 0, height: 0 },
            insets: { top: 0, right: 0, bottom: 0, left: 0 },
          }}
        >
          <ProjectDashboardScreen />
        </SafeAreaProvider>
      </QueryClientProvider>,
    );

    expect(await view.findAllByText('Proyecto de referencia')).toHaveLength(2);
    expect(view.getByText('Saludable')).toBeTruthy();
    expect(view.getAllByText('Bajo presupuesto').length).toBeGreaterThan(0);
    expect(view.getByText('Adelantado respecto al cronograma')).toBeTruthy();
    expect(view.getAllByText('1,08').length).toBeGreaterThan(0);
    expect(view.getAllByText('1,27').length).toBeGreaterThan(0);
    expect(view.getByText('Actividad A')).toBeTruthy();
    expect(view.getByText('2.785,71')).toBeTruthy();
  });

  it('shows a retryable service error when the gateway is unavailable', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ status: 503, detail: 'Gateway no disponible' }, 503),
      )
      .mockResolvedValueOnce(jsonResponse(example));
    const queryClient = createQueryClient();
    const view = await render(
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider
          initialMetrics={{
            frame: { x: 0, y: 0, width: 0, height: 0 },
            insets: { top: 0, right: 0, bottom: 0, left: 0 },
          }}
        >
          <ProjectDashboardScreen />
        </SafeAreaProvider>
      </QueryClientProvider>,
    );

    expect(
      await view.findByText('No pudimos cargar la información'),
    ).toBeTruthy();
    expect(view.getByText('Gateway no disponible')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Reintentar' }));
    expect(await view.findAllByText('Proyecto de referencia')).toHaveLength(2);
  });
});
