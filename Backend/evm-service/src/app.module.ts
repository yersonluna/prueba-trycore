import { Module } from '@nestjs/common';
import { EvmCalculator } from './domain/evm.calculator';
import { EvmController } from './evm.controller';

@Module({
  controllers: [EvmController],
  providers: [EvmCalculator],
})
export class AppModule {}
