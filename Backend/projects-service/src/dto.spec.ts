import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ActivityInputDto, ProjectInputDto } from './dto';

describe('request DTO validation', () => {
  it('trims project names before checking required values', async () => {
    const project = plainToInstance(ProjectInputDto, { name: ' Proyecto ' });
    const errors = await validate(project);

    expect(project.name).toBe('Proyecto');
    expect(errors).toHaveLength(0);

    const blankProject = plainToInstance(ProjectInputDto, { name: '   ' });
    expect(await validate(blankProject)).toHaveLength(1);
  });

  it('rejects whitespace-only activity names', async () => {
    const activity = plainToInstance(ActivityInputDto, {
      name: '   ',
      budgetAtCompletion: 100,
      plannedPercentage: 50,
      completedPercentage: 40,
      actualCost: 25,
    });

    expect(await validate(activity)).toEqual(
      expect.arrayContaining([expect.objectContaining({ property: 'name' })]),
    );
  });
});
