import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ActivityInputDto, ProjectInputDto, ProjectListQueryDto } from './dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@Query() query: ProjectListQueryDto) {
    return this.projects.listProjects(query.page, query.limit);
  }

  @Post()
  create(@Body() input: ProjectInputDto) {
    return this.projects.createProject(input);
  }

  @Get(':projectId')
  get(@Param('projectId') projectId: string) {
    return this.projects.getProject(projectId);
  }

  @Put(':projectId')
  update(
    @Param('projectId') projectId: string,
    @Body() input: ProjectInputDto,
  ) {
    return this.projects.updateProject(projectId, input);
  }

  @Delete(':projectId')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('projectId') projectId: string) {
    return this.projects.deleteProject(projectId);
  }

  @Get(':projectId/activities')
  listActivities(@Param('projectId') projectId: string) {
    return this.projects.listActivities(projectId);
  }

  @Post(':projectId/activities')
  createActivity(
    @Param('projectId') projectId: string,
    @Body() input: ActivityInputDto,
  ) {
    return this.projects.createActivity(projectId, input);
  }

  @Get(':projectId/activities/:activityId')
  getActivity(
    @Param('projectId') projectId: string,
    @Param('activityId') activityId: string,
  ) {
    return this.projects.getActivity(projectId, activityId);
  }

  @Put(':projectId/activities/:activityId')
  updateActivity(
    @Param('projectId') projectId: string,
    @Param('activityId') activityId: string,
    @Body() input: ActivityInputDto,
  ) {
    return this.projects.updateActivity(projectId, activityId, input);
  }

  @Delete(':projectId/activities/:activityId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteActivity(
    @Param('projectId') projectId: string,
    @Param('activityId') activityId: string,
  ) {
    return this.projects.deleteActivity(projectId, activityId);
  }
}
