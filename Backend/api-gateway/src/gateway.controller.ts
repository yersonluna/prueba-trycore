import { All, Controller, Delete, Get, Param, Post, Put, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

const PROJECTS_URL = process.env.PROJECTS_SERVICE_URL ?? 'http://localhost:3001';
const EVM_URL = process.env.EVM_SERVICE_URL ?? 'http://localhost:3002';

@Controller()
export class GatewayController {
  @Get('health')
  async health(@Res() response: Response) {
    const services = await Promise.all([this.check(PROJECTS_URL), this.check(EVM_URL)]);
    if (services.some((ok) => !ok)) {
      response.status(503).json({
        type: 'https://tools.ietf.org/html/rfc9457',
        title: 'Service Unavailable',
        status: 503,
        detail: 'Uno o más servicios no están disponibles',
        instance: '/health',
      });
      return;
    }
    response.json({ status: 'ok' });
  }

  @All(['api/v1/projects', 'api/v1/projects/*path'])
  async projectsProxy(@Req() request: Request, @Res() response: Response) {
    if (request.path.endsWith('/evm')) {
      await this.composeEvm(request, response);
      return;
    }
    await this.proxy(PROJECTS_URL, request, response);
  }

  private async composeEvm(request: Request, response: Response) {
    const projectId = request.params.projectId ?? request.path.split('/')[4];
    if (!projectId) {
      response.status(400).json(this.problem(400, 'Bad Request', 'Identificador de proyecto inválido', request.path));
      return;
    }

    const [projectResult, activitiesResult] = await Promise.all([
      this.requestJson(`${PROJECTS_URL}/api/v1/projects/${projectId}`),
      this.requestJson(`${PROJECTS_URL}/api/v1/projects/${projectId}/activities`),
    ]);

    if (!projectResult.ok) {
      await this.copyResult(projectResult, response);
      return;
    }
    if (!activitiesResult.ok) {
      await this.copyResult(activitiesResult, response);
      return;
    }

    const project = projectResult.body;
    const activities = activitiesResult.body;
    const result = await this.requestJson(`${EVM_URL}/api/v1/evm/calculate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-request-id': this.requestId(request) },
      body: JSON.stringify({
        projectId,
        projectName: project.name,
        cutDate: project.cutDate,
        activities: activities.map((activity: any) => ({
          activityId: activity.activityId,
          name: activity.name,
          bac: activity.bac,
          plannedPercentage: activity.plannedPercentage,
          completedPercentage: activity.completedPercentage,
          ac: activity.ac,
        })),
      }),
    });
    await this.copyResult(result, response);
  }

  private async proxy(baseUrl: string, request: Request, response: Response) {
    const url = `${baseUrl}${request.originalUrl}`;
    const headers: Record<string, string> = { 'x-request-id': this.requestId(request) };
    if (request.headers['content-type']) headers['content-type'] = String(request.headers['content-type']);

    const result = await this.requestJson(url, {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : JSON.stringify(request.body),
    });
    await this.copyResult(result, response);
  }

  private async requestJson(url: string, options?: RequestInit): Promise<{ ok: boolean; status: number; body: any }> {
    try {
      const response = await fetch(url, options);
      const text = await response.text();
      let body: any = null;
      if (text) {
        try {
          body = JSON.parse(text);
        } catch {
          body = text;
        }
      }
      return { ok: response.ok, status: response.status, body };
    } catch {
      return {
        ok: false,
        status: 503,
        body: this.problem(503, 'Service Unavailable', 'El servicio requerido no está disponible', url),
      };
    }
  }

  private async copyResult(result: { status: number; body: any }, response: Response) {
    response.status(result.status);
    if (result.body && typeof result.body === 'object') {
      response.json(result.body);
    } else if (result.status === 204) {
      response.send();
    } else {
      response.send(result.body);
    }
  }

  private async check(baseUrl: string) {
    const healthPath = baseUrl === EVM_URL ? '/api/v1/evm/health' : '/api/v1/health';
    const result = await this.requestJson(`${baseUrl}${healthPath}`);
    return result.ok;
  }

  private requestId(request: Request) {
    return String(request.headers['x-request-id'] ?? cryptoRandomId());
  }

  private problem(status: number, title: string, detail: string, instance: string) {
    return {
      type: 'https://tools.ietf.org/html/rfc9457',
      title,
      status,
      detail,
      instance,
    };
  }
}

function cryptoRandomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
