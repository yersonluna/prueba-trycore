import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MongoService } from './mongo.service';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  controllers: [HealthController, ProjectsController],
  providers: [MongoService, ProjectsService],
})
export class AppModule {}
