import type { components } from './schema';

export type Project = components['schemas']['Project'];
export type ProjectInput = components['schemas']['ProjectInput'];
export type ProjectPage = components['schemas']['ProjectPage'];
export type Activity = components['schemas']['Activity'];
export type ActivityInput = components['schemas']['ActivityInput'];
export type ProjectEvm = components['schemas']['ProjectEvm'];
export type ActivityEvm = components['schemas']['ActivityEvm'];
export type EvmValues = components['schemas']['EvmValues'];
export type ConsolidatedEvm = components['schemas']['ConsolidatedEvm'];
export type ProblemDetails = components['schemas']['ProblemDetails'];

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly problem?: ProblemDetails,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json, application/problem+json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(
      'No fue posible conectarse al servidor. Verifica tu conexión e inténtalo de nuevo.',
      0,
    );
  }

  if (response.status === 204) {
    if (!response.ok)
      throw new ApiError('La solicitud no pudo completarse.', response.status);
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const body: unknown = contentType.includes('json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const problem = isProblemDetails(body) ? body : undefined;
    const message =
      problem?.detail ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.';
    throw new ApiError(message, response.status, problem);
  }

  return body as T;
}

export const projectApi = {
  list: (page = 1, limit = 20) =>
    apiRequest<ProjectPage>(`/api/v1/projects?page=${page}&limit=${limit}`),
  get: (projectId: string) =>
    apiRequest<Project>(`/api/v1/projects/${encodeURIComponent(projectId)}`),
  create: (input: ProjectInput) =>
    apiRequest<Project>('/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (projectId: string, input: ProjectInput) =>
    apiRequest<Project>(`/api/v1/projects/${encodeURIComponent(projectId)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  delete: (projectId: string) =>
    apiRequest<void>(`/api/v1/projects/${encodeURIComponent(projectId)}`, {
      method: 'DELETE',
    }),
  listActivities: (projectId: string) =>
    apiRequest<Activity[]>(
      `/api/v1/projects/${encodeURIComponent(projectId)}/activities`,
    ),
  getActivity: (projectId: string, activityId: string) =>
    apiRequest<Activity>(
      `/api/v1/projects/${encodeURIComponent(projectId)}/activities/${encodeURIComponent(activityId)}`,
    ),
  createActivity: (projectId: string, input: ActivityInput) =>
    apiRequest<Activity>(
      `/api/v1/projects/${encodeURIComponent(projectId)}/activities`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    ),
  updateActivity: (
    projectId: string,
    activityId: string,
    input: ActivityInput,
  ) =>
    apiRequest<Activity>(
      `/api/v1/projects/${encodeURIComponent(projectId)}/activities/${encodeURIComponent(activityId)}`,
      { method: 'PUT', body: JSON.stringify(input) },
    ),
  deleteActivity: (projectId: string, activityId: string) =>
    apiRequest<void>(
      `/api/v1/projects/${encodeURIComponent(projectId)}/activities/${encodeURIComponent(activityId)}`,
      { method: 'DELETE' },
    ),
  evm: (projectId: string) =>
    apiRequest<ProjectEvm>(
      `/api/v1/projects/${encodeURIComponent(projectId)}/evm`,
    ),
};

function isProblemDetails(value: unknown): value is ProblemDetails {
  if (typeof value !== 'object' || value === null) return false;
  const problem = value as Partial<ProblemDetails>;
  return (
    typeof problem.status === 'number' && typeof problem.detail === 'string'
  );
}
