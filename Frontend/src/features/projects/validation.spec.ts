import { projectSchema } from './validation';

describe('project validation', () => {
  const validProject = { name: 'Proyecto EVM', description: '', cutDate: '' };

  it('accepts a required name and optional empty fields', () => {
    expect(projectSchema.safeParse(validProject).success).toBe(true);
  });

  it('rejects blank or oversized project names', () => {
    expect(
      projectSchema.safeParse({ ...validProject, name: ' ' }).success,
    ).toBe(false);
    expect(
      projectSchema.safeParse({ ...validProject, name: 'x'.repeat(151) })
        .success,
    ).toBe(false);
  });

  it('rejects invalid cut dates', () => {
    expect(
      projectSchema.safeParse({ ...validProject, cutDate: 'no-es-fecha' })
        .success,
    ).toBe(false);
  });
});
