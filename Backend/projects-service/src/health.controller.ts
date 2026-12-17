import { Controller, Get } from '@nestjs/common';
import { MongoService } from './mongo.service';

@Controller('health')
export class HealthController {
  constructor(private readonly mongo: MongoService) {}

  @Get()
  async health() {
    await this.mongo.ping();
    return { status: 'ok' };
  }
}
