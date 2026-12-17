import { Module } from '@nestjs/common';
import { EvmController } from './evm.controller';

@Module({
  imports: [],
  controllers: [EvmController],
})
export class AppModule {}
