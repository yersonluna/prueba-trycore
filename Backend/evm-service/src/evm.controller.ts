import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { EvmCalculator } from './domain/evm.calculator';
import {
  BadRequestResponseDto,
  CalculateEvmRequestDto,
  CalculateEvmResponseDto,
  HealthResponseDto,
  InternalServerErrorResponseDto,
} from './evm.dto';

@ApiTags('EVM')
@Controller('evm')
export class EvmController {
  constructor(private readonly calculator: EvmCalculator) {}

  @Get('health')
  @ApiOperation({ summary: 'Comprueba la disponibilidad del servicio EVM' })
  @ApiOkResponse({
    description: 'Servicio disponible',
    type: HealthResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Error interno al comprobar la disponibilidad',
    type: InternalServerErrorResponseDto,
  })
  health(): HealthResponseDto {
    return { status: 'ok' };
  }

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calcula los indicadores EVM consolidados y por actividad',
  })
  @ApiOkResponse({
    description: 'Resultado EVM calculado',
    type: CalculateEvmResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'El cuerpo de la solicitud no cumple el contrato',
    type: BadRequestResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Error interno al calcular los indicadores EVM',
    type: InternalServerErrorResponseDto,
  })
  calculate(@Body() request: CalculateEvmRequestDto): CalculateEvmResponseDto {
    const consolidated = this.calculator.calculateConsolidated(
      request.activities,
    );
    const status = this.calculator.calculateProjectStatus(
      consolidated,
      request.activities.length,
    );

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
