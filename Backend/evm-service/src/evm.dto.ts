import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  EVM_INTERPRETATION_CATEGORY,
  EVM_PROJECT_STATUS,
} from './domain/evm.types';
import type {
  EvmActivityInput,
  EvmInterpretationCategory,
  EvmProjectStatus,
} from './domain/evm.types';

function trimString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class EvmActivityRequestDto implements EvmActivityInput {
  @ApiProperty({
    description: 'Identificador único de la actividad',
    example: 'activity-001',
  })
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  activityId!: string;

  @ApiProperty({ description: 'Nombre de la actividad', example: 'Diseño' })
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiProperty({
    description: 'Presupuesto al completar la actividad',
    example: 1000,
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  bac!: number;

  @ApiProperty({
    description: 'Porcentaje planificado (0 a 100)',
    example: 50,
    minimum: 0,
    maximum: 100,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  plannedPercentage!: number;

  @ApiProperty({
    description: 'Porcentaje completado (0 a 100)',
    example: 40,
    minimum: 0,
    maximum: 100,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  completedPercentage!: number;

  @ApiProperty({
    description: 'Costo real de la actividad',
    example: 500,
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ac!: number;
}

export class CalculateEvmRequestDto {
  @ApiProperty({
    description: 'Identificador del proyecto',
    example: 'project-001',
  })
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  projectId!: string;

  @ApiProperty({
    description: 'Nombre del proyecto',
    example: 'Modernización de plataforma',
  })
  @Transform(({ value }) => trimString(value))
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  projectName!: string;

  @ApiPropertyOptional({
    description: 'Fecha de corte ISO 8601',
    example: '2026-12-16',
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  cutDate?: string | null;

  @ApiProperty({
    description: 'Actividades a consolidar; se permite una lista vacía',
    type: [EvmActivityRequestDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EvmActivityRequestDto)
  activities!: EvmActivityRequestDto[];
}

export class EvmInterpretationResponseDto {
  @ApiProperty({ enum: Object.values(EVM_INTERPRETATION_CATEGORY) })
  category!: EvmInterpretationCategory;

  @ApiProperty({ example: 'Atrasado respecto al cronograma' })
  text!: string;
}

export class EvmValuesResponseDto {
  @ApiProperty({ description: 'Presupuesto al completar', example: 1000 })
  bac!: number;

  @ApiProperty({ description: 'Valor planificado', example: 500 })
  pv!: number;

  @ApiProperty({ description: 'Valor ganado', example: 400 })
  ev!: number;

  @ApiProperty({ description: 'Costo real', example: 500 })
  ac!: number;

  @ApiProperty({ description: 'Variación de costo', example: -100 })
  cv!: number;

  @ApiProperty({ description: 'Variación del cronograma', example: -100 })
  sv!: number;

  @ApiProperty({
    description: 'Índice de rendimiento del costo',
    example: 0.8,
    nullable: true,
  })
  cpi!: number | null;

  @ApiProperty({
    description: 'Índice de rendimiento del cronograma',
    example: 0.8,
    nullable: true,
  })
  spi!: number | null;

  @ApiProperty({
    description: 'Estimación al completar',
    example: 1250,
    nullable: true,
  })
  eac!: number | null;

  @ApiProperty({
    description: 'Variación al completar',
    example: -250,
    nullable: true,
  })
  vac!: number | null;

  @ApiProperty({ type: EvmInterpretationResponseDto })
  cpiInterpretation!: EvmInterpretationResponseDto;

  @ApiProperty({ type: EvmInterpretationResponseDto })
  spiInterpretation!: EvmInterpretationResponseDto;
}

export class EvmActivityResponseDto extends EvmValuesResponseDto {
  @ApiProperty({ example: 'activity-001' })
  activityId!: string;

  @ApiProperty({ example: 'Diseño' })
  name!: string;
}

export class EvmConsolidatedResponseDto extends EvmValuesResponseDto {
  @ApiProperty({
    enum: Object.values(EVM_PROJECT_STATUS),
    example: EVM_PROJECT_STATUS.AT_RISK,
  })
  status!: EvmProjectStatus;
}

export class CalculateEvmResponseDto {
  @ApiProperty({ example: 'project-001' })
  projectId!: string;

  @ApiProperty({ example: 'Modernización de plataforma' })
  projectName!: string;

  @ApiProperty({ type: String, nullable: true, example: '2026-12-16' })
  cutDate!: string | null;

  @ApiProperty({ type: EvmConsolidatedResponseDto })
  consolidated!: EvmConsolidatedResponseDto;

  @ApiProperty({ type: [EvmActivityResponseDto] })
  activities!: EvmActivityResponseDto[];
}

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status!: string;
}

export class BadRequestResponseDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message!: string | string[];

  @ApiProperty({ example: 'Bad Request' })
  error!: string;
}

export class InternalServerErrorResponseDto {
  @ApiProperty({ example: 500 })
  statusCode!: number;

  @ApiProperty({ example: 'Internal server error' })
  message!: string;
}
