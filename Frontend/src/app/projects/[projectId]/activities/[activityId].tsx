import { useLocalSearchParams, useRouter, Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActivityForm } from '../../../../features/activities/ActivityForm';
import { ApiError } from '../../../../shared/api/client';
import {
  useActivity,
  useDeleteActivity,
  useUpdateActivity,
} from '../../../../shared/api/queries';
import { colors } from '../../../../shared/theme/colors';
import { Button } from '../../../../shared/ui/Button';
import { ConfirmDialog } from '../../../../shared/ui/ConfirmDialog';
import { Screen } from '../../../../shared/ui/Screen';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../../shared/ui/States';

export default function EditActivityScreen() {
  const { projectId, activityId } = useLocalSearchParams<{
    projectId: string;
    activityId: string;
  }>();
  const router = useRouter();
  const activityQuery = useActivity(projectId, activityId);
  const updateActivity = useUpdateActivity(projectId, activityId);
  const deleteActivity = useDeleteActivity(projectId);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (activityQuery.isLoading)
    return (
      <Screen>
        <LoadingState label="Cargando actividad…" />
      </Screen>
    );
  if (activityQuery.error) {
    if (
      activityQuery.error instanceof ApiError &&
      activityQuery.error.status === 404
    ) {
      return (
        <Screen>
          <EmptyState
            title="Actividad no encontrada"
            description="La actividad pudo ser eliminada o no pertenece a este proyecto."
            action={{
              label: 'Volver al dashboard',
              onPress: () => router.replace(`/projects/${projectId}`),
            }}
          />
        </Screen>
      );
    }
    return (
      <Screen>
        <ErrorState
          message={activityQuery.error.message}
          onRetry={() => void activityQuery.refetch()}
        />
      </Screen>
    );
  }
  if (!activityQuery.data)
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );

  return (
    <Screen>
      <View style={styles.container}>
        <Link href={`/projects/${projectId}`} style={styles.back}>
          ← Volver al dashboard
        </Link>
        <Text style={styles.eyebrow}>EDITAR ACTIVIDAD</Text>
        <Text style={styles.title}>Actualiza los datos</Text>
        <View style={styles.formCard}>
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}
          <ActivityForm
            key={activityQuery.data.activityId}
            activity={activityQuery.data}
            submitting={updateActivity.isPending}
            onCancel={() => router.back()}
            onSubmit={async (input) => {
              setError(null);
              try {
                await updateActivity.mutateAsync(input);
                router.replace(`/projects/${projectId}`);
              } catch (cause) {
                setError(
                  cause instanceof ApiError && cause.status === 503
                    ? 'El servidor no está disponible. Tus datos siguen en el formulario; inténtalo de nuevo.'
                    : cause instanceof Error
                      ? cause.message
                      : 'No fue posible guardar los cambios.',
                );
              }
            }}
          />
          <View style={styles.deleteArea}>
            <Button variant="danger" onPress={() => setConfirmDelete(true)}>
              Eliminar actividad
            </Button>
          </View>
        </View>
      </View>
      <ConfirmDialog
        visible={confirmDelete}
        title="Eliminar actividad"
        message={`¿Quieres eliminar “${activityQuery.data.name}”? Esta acción no se puede deshacer.`}
        loading={deleteActivity.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          void deleteActivity
            .mutateAsync(activityId)
            .then(() => {
              router.replace(`/projects/${projectId}`);
            })
            .catch((cause: unknown) => {
              setConfirmDelete(false);
              setError(
                cause instanceof Error
                  ? cause.message
                  : 'No fue posible eliminar la actividad.',
              );
            });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: 12 },
  back: {
    color: colors.brand,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    textDecorationLine: 'none',
  },
  eyebrow: {
    color: colors.brand,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  title: { color: colors.ink, fontSize: 31, fontWeight: '900' },
  formCard: {
    padding: 24,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 16,
  },
  error: { color: colors.bad, fontSize: 14, lineHeight: 20 },
  deleteArea: {
    alignItems: 'flex-start',
    borderTopWidth: 1,
    borderColor: colors.line,
    paddingTop: 16,
  },
});
