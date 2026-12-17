import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { Activity, ActivityInput } from '../../shared/api/client';
import { colors } from '../../shared/theme/colors';
import { Button } from '../../shared/ui/Button';
import { TextField } from '../../shared/ui/TextField';
import { ActivityFormValues, activitySchema, parseAmount } from './validation';

export function ActivityForm({
  activity,
  submitting,
  onSubmit,
  onCancel,
}: {
  activity?: Activity;
  submitting: boolean;
  onSubmit: (input: ActivityInput) => Promise<void>;
  onCancel: () => void;
}) {
  const { control, handleSubmit } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      name: activity?.name ?? '',
      budgetAtCompletion: activity ? String(activity.budgetAtCompletion) : '',
      plannedPercentage: activity ? String(activity.plannedPercentage) : '',
      completedPercentage: activity ? String(activity.completedPercentage) : '',
      actualCost: activity ? String(activity.actualCost) : '',
    },
  });

  const submit = handleSubmit((values) =>
    onSubmit({
      name: values.name.trim(),
      budgetAtCompletion: parseAmount(values.budgetAtCompletion),
      plannedPercentage: parseAmount(values.plannedPercentage),
      completedPercentage: parseAmount(values.completedPercentage),
      actualCost: parseAmount(values.actualCost),
    }),
  );

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            label="Nombre de la actividad"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            maxLength={120}
            placeholder="Ej. Diseño de arquitectura"
          />
        )}
      />
      <View style={styles.row}>
        <View style={styles.field}>
          <Controller
            control={control}
            name="budgetAtCompletion"
            render={({ field, fieldState }) => (
              <TextField
                label="BAC · Presupuesto"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                keyboardType="decimal-pad"
                inputMode="decimal"
                placeholder="0,00"
                hint="Monto mayor o igual a cero."
              />
            )}
          />
        </View>
        <View style={styles.field}>
          <Controller
            control={control}
            name="actualCost"
            render={({ field, fieldState }) => (
              <TextField
                label="AC · Costo real"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                keyboardType="decimal-pad"
                inputMode="decimal"
                placeholder="0,00"
                hint="Monto mayor o igual a cero."
              />
            )}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.field}>
          <Controller
            control={control}
            name="plannedPercentage"
            render={({ field, fieldState }) => (
              <TextField
                label="% planificado"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                keyboardType="decimal-pad"
                inputMode="decimal"
                placeholder="0"
                hint="Porcentaje entre 0 y 100."
              />
            )}
          />
        </View>
        <View style={styles.field}>
          <Controller
            control={control}
            name="completedPercentage"
            render={({ field, fieldState }) => (
              <TextField
                label="% completado"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                keyboardType="decimal-pad"
                inputMode="decimal"
                placeholder="0"
                hint="Porcentaje entre 0 y 100."
              />
            )}
          />
        </View>
      </View>
      <Text style={styles.note}>
        Puedes usar coma o punto para separar decimales.
      </Text>
      <View style={styles.actions}>
        <Button variant="secondary" onPress={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button onPress={() => void submit()} loading={submitting}>
          {activity ? 'Guardar cambios' : 'Crear actividad'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 18 },
  row: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  field: { flex: 1, minWidth: 240 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 4,
  },
  note: { color: colors.muted, fontSize: 12 },
});
