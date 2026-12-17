import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected an OpenAPI object');
  }
  return value as Record<string, unknown>;
}

describe('EVM API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the health response contract', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/evm/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('serves Swagger UI at the documented local path', async () => {
    await request(app.getHttpServer())
      .get('/api-docs')
      .expect(200)
      .expect('Content-Type', /text\/html/);
  });

  it('returns consolidated and activity-level EVM response contracts', async () => {
    const activity = {
      activityId: 'activity-001',
      name: 'Diseño',
      bac: 1000,
      plannedPercentage: 50,
      completedPercentage: 40,
      ac: 500,
    };

    const response = await request(app.getHttpServer())
      .post('/api/v1/evm/calculate')
      .send({
        projectId: 'project-001',
        projectName: 'Modernización de plataforma',
        cutDate: '2026-12-16',
        activities: [activity],
      })
      .expect(200);

    expect(response.body).toMatchObject({
      projectId: 'project-001',
      projectName: 'Modernización de plataforma',
      cutDate: '2026-12-16',
      consolidated: {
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
        status: 'EN_RIESGO',
      },
      activities: [
        {
          activityId: 'activity-001',
          name: 'Diseño',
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
        },
      ],
    });
  });

  it('accepts an empty activity list and returns a no-data project', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/evm/calculate')
      .send({
        projectId: 'project-empty',
        projectName: 'Proyecto sin actividades',
        activities: [],
      })
      .expect(200);

    expect(response.body).toMatchObject({
      consolidated: {
        bac: 0,
        pv: 0,
        ev: 0,
        cpi: null,
        spi: null,
        status: 'SIN_DATOS',
      },
      activities: [],
    });
  });

  it('rejects invalid activity percentages with a validation error contract', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/evm/calculate')
      .send({
        projectId: 'project-001',
        projectName: 'Modernización de plataforma',
        activities: [
          {
            activityId: 'activity-001',
            name: 'Diseño',
            bac: 1000,
            plannedPercentage: 110,
            completedPercentage: 40,
            ac: 500,
          },
        ],
      })
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
      message: ['activities.0.plannedPercentage must not be greater than 100'],
    });
  });

  it('publishes the request, response, and error schemas in OpenAPI', async () => {
    const response = await request(app.getHttpServer())
      .get('/api-docs-json')
      .expect(200);
    const document: unknown = JSON.parse(response.text);
    const paths = asRecord(asRecord(document).paths);
    const health = asRecord(paths['/api/v1/evm/health']);
    const healthOperation = asRecord(health.get);
    const healthResponses = asRecord(healthOperation.responses);
    const healthSuccess = asRecord(healthResponses['200']);
    const healthSuccessContent = asRecord(healthSuccess.content);
    const healthResponseSchema = asRecord(
      asRecord(healthSuccessContent['application/json']).schema,
    );
    const calculate = asRecord(paths['/api/v1/evm/calculate']);
    const calculateOperation = asRecord(calculate.post);
    const calculateResponses = asRecord(calculateOperation.responses);
    const requestBody = asRecord(calculateOperation.requestBody);
    const requestContent = asRecord(requestBody.content);
    const requestSchema = asRecord(
      asRecord(requestContent['application/json']).schema,
    );
    const successResponse = asRecord(calculateResponses['200']);
    const successContent = asRecord(successResponse.content);
    const responseSchema = asRecord(
      asRecord(successContent['application/json']).schema,
    );

    expect(healthResponses).toHaveProperty('200');
    expect(healthResponses).toHaveProperty('500');
    expect(healthResponseSchema.$ref).toContain('HealthResponseDto');
    expect(calculateResponses).toHaveProperty('200');
    expect(calculateResponses).toHaveProperty('400');
    expect(calculateResponses).toHaveProperty('500');
    expect(requestSchema.$ref).toContain('CalculateEvmRequestDto');
    expect(responseSchema.$ref).toContain('CalculateEvmResponseDto');
  });
});
