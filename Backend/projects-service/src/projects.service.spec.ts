import { NotFoundException } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { MongoService } from './mongo.service';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  const collection = {
    insertOne: jest.fn(),
    findOne: jest.fn(),
    deleteOne: jest.fn(),
  };
  const mongo = {
    collection: jest.fn(() => collection),
  } as unknown as MongoService;
  const service = new ProjectsService(mongo);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a project with an API-safe representation', async () => {
    collection.insertOne.mockResolvedValue({ acknowledged: true });

    const result = await service.createProject({
      name: ' Proyecto ',
      description: 'Descripción',
      cutDate: null,
    });

    expect(collection.insertOne).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Proyecto',
        description: 'Descripción',
        cutDate: null,
        activities: [],
      }),
    );
    expect(result).toMatchObject({
      name: 'Proyecto',
      description: 'Descripción',
      cutDate: null,
    });
    expect(result.projectId).toMatch(/^[\da-f]{24}$/);
  });

  it('returns not found for malformed project identifiers', async () => {
    await expect(service.getProject('invalid-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(collection.findOne).not.toHaveBeenCalled();
  });

  it('deletes an existing project and reports a missing project', async () => {
    collection.deleteOne
      .mockResolvedValueOnce({ deletedCount: 1 })
      .mockResolvedValueOnce({ deletedCount: 0 });

    await expect(
      service.deleteProject(new ObjectId().toHexString()),
    ).resolves.toBeUndefined();
    await expect(
      service.deleteProject(new ObjectId().toHexString()),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
