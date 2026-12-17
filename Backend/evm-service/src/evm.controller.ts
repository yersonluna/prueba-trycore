import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { EvmCalculator } from './domain/evm.calculator';
import { EvmActivityInput } from './domain/evm.types';

interface CalculateRequest {
  projectId: string;
  projectName: string;
  cutDate?: string;
  activities: EvmActivityInput[];
}

@ApiTags('EVM')
@Controller('evm')
export class EvmController {
  private readonly calculator = new EvmCalculator();

  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Post('calculate')
  @ApiOperation({ summary: 'Calcula los indicadores EVM consolidados y por actividad' })
  @ApiOkResponse({ description: 'Resultado EVM calculado' })
  calculate(@Body() request: CalculateRequest) {
    const consolidated = this.calculator.calculateConsolidated(request.activities);
    const hasBac = consolidated.bac > 0;
    const status = request.activities.length === 0
      ? 'SIN_DATOS'
      : !hasBac
        ? 'SIN_DATOS'
        : consolidated.cpi !== null &&
            consolidated.spi !== null &&
            consolidated.cpi >= 1 &&
            consolidated.spi >= 1
          ? 'SALUDABLE'
          : 'EN_RIESGO';

    return {
      projectId: request.projectId,
      projectName: request.projectName,
      cutDate: request.cutDate ?? null,
      consolidated: { ...consolidated, status },
      activities: request.activities.map((activity) => ({
        activityId: activity.activityId,
        name: activity.name,
        ...this.calculator.calculateActivity(activity),
      })),
    };
  }
}
