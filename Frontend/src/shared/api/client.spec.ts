import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { apiRequest, projectApi } from './client';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('apiRequest', () => {
  it('sends JSON requests with default and caller-provided headers', async () => {
    const fetch = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse({ projectId: 'project-1' }));

    await apiRequest('/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Proyecto' }),
      headers: { 'x-request-id': 'request-1' },
    });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/projects$/),
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json, application/problem+json',
          'Content-Type': 'application/json',
          'x-request-id': 'request-1',
        },
      }),
    );
  });

  it('returns undefined for successful no-content responses', async () => {
    const fetch = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }));

    await expect(
      apiRequest('/api/v1/projects/project-1', { method: 'DELETE' }),
    ).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('uses problem details when the API returns an error response', async () => {
    const problem = {
      type: 'https://tools.ietf.org/html/rfc9457',
      title: 'Not Found',
      status: 404,
      detail: 'No se encontró el proyecto',
      instance: '/api/v1/projects/missing',
    };
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse(problem, 404));

    await expect(apiRequest('/api/v1/projects/missing')).rejects.toMatchObject({
      name: 'ApiError',
      message: problem.detail,
      status: 404,
      problem,
    });
  });

  it('converts network failures into a retryable API error', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(apiRequest('/api/v1/projects')).rejects.toEqual(
      expect.objectContaining({
        name: 'ApiError',
        message:
          'No fue posible conectarse al servidor. Verifica tu conexión e inténtalo de nuevo.',
        status: 0,
      }),
    );
  });
});

describe('projectApi', () => {
  it('URL-encodes identifiers when requesting a project', async () => {
    const fetch = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse({ projectId: 'project/a b' }));

    await projectApi.get('project/a b');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/projects\/project%2Fa%20b$/),
      expect.any(Object),
    );
  });
});
