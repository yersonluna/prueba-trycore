import { Injectable, NotFoundException } from '@nestjs/common';
import { Collection, ObjectId } from 'mongodb';
import { ActivityInputDto, ProjectInputDto } from './dto';
import { MongoService } from './mongo.service';

interface ActivityRecord {
  activityId: string;
  name: string;
  budgetAtCompletion: number;
  bac: number;
  plannedPercentage: number;
  completedPercentage: number;
  actualCost: number;
  ac: number;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectRecord {
  _id: ObjectId;
  name: string;
  description: string;
  cutDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  activities: ActivityRecord[];
}

@Injectable()
export class ProjectsService {
  private readonly projects: Collection<ProjectRecord>;

  constructor(mongo: MongoService) {
    this.projects = mongo.collection<ProjectRecord>('projects');
  }

  async listProjects(page: number, limit: number) {
    const [documents, total] = await Promise.all([
      this.projects
        .find({})
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      this.projects.countDocuments(),
    ]);

    return {
      items: documents.map((project) => this.toProject(project)),
      page,
      limit,
      total,
    };
  }

  async createProject(input: ProjectInputDto) {
    const now = new Date();
    const project: ProjectRecord = {
      _id: new ObjectId(),
      name: input.name.trim(),
      description: input.description ?? '',
      cutDate: input.cutDate ? new Date(input.cutDate) : null,
      createdAt: now,
      updatedAt: now,
      activities: [],
    };
    await this.projects.insertOne(project);
    return this.toProject(project);
  }

  async getProject(projectId: string) {
    return this.toProject(await this.findProject(projectId));
  }

  async updateProject(projectId: string, input: ProjectInputDto) {
    const project = await this.findProject(projectId);
    const updatedAt = new Date();
    await this.projects.updateOne(
      { _id: project._id },
      {
        $set: {
          name: input.name.trim(),
          description: input.description ?? '',
          cutDate: input.cutDate ? new Date(input.cutDate) : null,
          updatedAt,
        },
      },
    );
    return this.toProject({
      ...project,
      name: input.name.trim(),
      description: input.description ?? '',
      cutDate: input.cutDate ? new Date(input.cutDate) : null,
      updatedAt,
    });
  }

  async deleteProject(projectId: string) {
    const result = await this.projects.deleteOne({
      _id: this.parseId(projectId),
    });
    if (result.deletedCount === 0) {
      throw new NotFoundException('No se encontró el proyecto solicitado');
    }
  }

  async listActivities(projectId: string) {
    const project = await this.findProject(projectId);
    return project.activities.map((activity) =>
      this.toActivity(project._id, activity),
    );
  }

  async createActivity(projectId: string, input: ActivityInputDto) {
    const project = await this.findProject(projectId);
    const now = new Date();
    const activity: ActivityRecord = {
      activityId: new ObjectId().toHexString(),
      name: input.name.trim(),
      budgetAtCompletion: input.budgetAtCompletion,
      bac: input.budgetAtCompletion,
      plannedPercentage: input.plannedPercentage,
      completedPercentage: input.completedPercentage,
      actualCost: input.actualCost,
      ac: input.actualCost,
      createdAt: now,
      updatedAt: now,
    };
    await this.projects.updateOne(
      { _id: project._id },
      { $push: { activities: activity }, $set: { updatedAt: now } },
    );
    return this.toActivity(project._id, activity);
  }

  async getActivity(projectId: string, activityId: string) {
    const project = await this.findProject(projectId);
    const activity = project.activities.find(
      (item) => item.activityId === activityId,
    );
    if (!activity) {
      throw new NotFoundException('No se encontró la actividad solicitada');
    }
    return this.toActivity(project._id, activity);
  }

  async updateActivity(
    projectId: string,
    activityId: string,
    input: ActivityInputDto,
  ) {
    const project = await this.findProject(projectId);
    const existing = project.activities.find(
      (item) => item.activityId === activityId,
    );
    if (!existing) {
      throw new NotFoundException('No se encontró la actividad solicitada');
    }
    const updatedAt = new Date();
    const activity: ActivityRecord = {
      ...existing,
      name: input.name.trim(),
      budgetAtCompletion: input.budgetAtCompletion,
      bac: input.budgetAtCompletion,
      plannedPercentage: input.plannedPercentage,
      completedPercentage: input.completedPercentage,
      actualCost: input.actualCost,
      ac: input.actualCost,
      updatedAt,
    };
    await this.projects.updateOne(
      { _id: project._id, 'activities.activityId': activityId },
      {
        $set: {
          'activities.$.name': activity.name,
          'activities.$.budgetAtCompletion': activity.budgetAtCompletion,
          'activities.$.bac': activity.bac,
          'activities.$.plannedPercentage': activity.plannedPercentage,
          'activities.$.completedPercentage': activity.completedPercentage,
          'activities.$.actualCost': activity.actualCost,
          'activities.$.ac': activity.ac,
          'activities.$.updatedAt': activity.updatedAt,
          updatedAt,
        },
      },
    );
    return this.toActivity(project._id, activity);
  }

  async deleteActivity(projectId: string, activityId: string) {
    const project = await this.findProject(projectId);
    const result = await this.projects.updateOne(
      { _id: project._id, 'activities.activityId': activityId },
      {
        $pull: { activities: { activityId } },
        $set: { updatedAt: new Date() },
      },
    );
    if (result.modifiedCount === 0) {
      throw new NotFoundException('No se encontró la actividad solicitada');
    }
  }

  private async findProject(projectId: string) {
    const project = await this.projects.findOne({
      _id: this.parseId(projectId),
    });
    if (!project) {
      throw new NotFoundException('No se encontró el proyecto solicitado');
    }
    return project;
  }

  private parseId(value: string) {
    if (!/^[\da-f]{24}$/i.test(value)) {
      throw new NotFoundException('No se encontró el proyecto solicitado');
    }
    return new ObjectId(value);
  }

  private toProject(project: ProjectRecord) {
    return {
      projectId: project._id.toHexString(),
      name: project.name,
      description: project.description,
      cutDate: project.cutDate?.toISOString() ?? null,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  private toActivity(projectId: ObjectId, activity: ActivityRecord) {
    return {
      activityId: activity.activityId,
      projectId: projectId.toHexString(),
      name: activity.name,
      budgetAtCompletion: activity.budgetAtCompletion,
      bac: activity.bac,
      plannedPercentage: activity.plannedPercentage,
      completedPercentage: activity.completedPercentage,
      actualCost: activity.actualCost,
      ac: activity.ac,
      createdAt: activity.createdAt.toISOString(),
      updatedAt: activity.updatedAt.toISOString(),
    };
  }
}
