import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { ApiError, Project } from '../../shared/api/client';
import { colors } from '../../shared/theme/colors';
import { Button } from '../../shared/ui/Button';
import { TextField } from '../../shared/ui/TextField';
import { ProjectFormValues, projectSchema } from './validation';

export function ProjectForm({
  initialProject,
  submitting,
  onSubmit,
  onCancel,
}: {
  initialProject?: Project;
  submitting: boolean;
  onSubmit: (input: {
    name: string;
    description?: string;
    cutDate?: string;
  }) => Promise<void>;
  onCancel: () => void;
}) {
  const { control, handleSubmit } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: initialProject?.name ?? '',
      description: initialProject?.description ?? '',
      cutDate: initialProject?.cutDate?.slice(0, 10) ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    await onSubmit({
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      cutDate: values.cutDate
        ? new Date(`${values.cutDate}T00:00:00Z`).toISOString()
        : undefined,
    });
  });

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            label="Nombre del proyecto"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            maxLength={150}
            placeholder="Ej. Implementación de plataforma"
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => (
          <TextField
            label="Descripción"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            multiline
            maxLength={500}
            placeholder="Describe brevemente el objetivo del proyecto"
          />
        )}
      />
      <Controller
        control={control}
        name="cutDate"
        render={({ field, fieldState }) => (
          <TextField
            label="Fecha de corte (opcional)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            placeholder="AAAA-MM-DD"
            hint="Fecha informativa; no altera los cálculos."
          />
        )}
      />
      {initialProject && initialProject.updatedAt ? (
        <Text style={styles.info}>
          Los indicadores se recalculan al consultar el dashboard.
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Button variant="secondary" onPress={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button onPress={() => void submit()} loading={submitting}>
          {initialProject ? 'Guardar cambios' : 'Crear proyecto'}
        </Button>
      </View>
    </View>
  );
}

export function getFormError(error: unknown): string | null {
  if (error instanceof ApiError) {
    if (error.status === 503)
      return 'El servidor no está disponible. Tus datos siguen en el formulario; inténtalo de nuevo.';
    if (error.status === 400)
      return (
        error.problem?.detail ??
        'Revisa los datos ingresados e inténtalo de nuevo.'
      );
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : 'No fue posible guardar los cambios.';
}

const styles = StyleSheet.create({
  form: { gap: 18 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 4,
  },
  info: { color: colors.muted, fontSize: 13 },
});
