import { useState } from 'react';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import {
  ProjectForm,
  getFormError,
} from '../../../features/projects/ProjectForm';
import { ApiError } from '../../../shared/api/client';
import { useProject, useUpdateProject } from '../../../shared/api/queries';
import { colors } from '../../../shared/theme/colors';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../shared/ui/States';
import { Screen } from '../../../shared/ui/Screen';

export default function EditProjectScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const router = useRouter();
  const projectQuery = useProject(projectId);
  const updateProject = useUpdateProject(projectId);
  const [formError, setFormError] = useState<string | null>(null);

  if (projectQuery.isLoading)
    return (
      <Screen>
        <LoadingState label="Cargando proyecto…" />
      </Screen>
    );
  if (projectQuery.error) {
    if (
      projectQuery.error instanceof ApiError &&
      projectQuery.error.status === 404
    ) {
      return (
        <Screen>
          <EmptyState
            title="Proyecto no encontrado"
            description="Es posible que se haya eliminado."
            action={{
              label: 'Volver a proyectos',
              onPress: () => router.replace('/'),
            }}
          />
        </Screen>
      );
    }
    return (
      <Screen>
        <ErrorState
          message={projectQuery.error.message}
          onRetry={() => void projectQuery.refetch()}
        />
      </Screen>
    );
  }
  if (!projectQuery.data)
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
        <Text style={styles.eyebrow}>EDITAR PROYECTO</Text>
        <Text style={styles.title}>Actualiza los datos</Text>
        <View style={styles.formCard}>
          {formError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {formError}
            </Text>
          ) : null}
          <ProjectForm
            key={projectQuery.data.projectId}
            initialProject={projectQuery.data}
            submitting={updateProject.isPending}
            onCancel={() => router.back()}
            onSubmit={async (input) => {
              setFormError(null);
              try {
                await updateProject.mutateAsync(input);
                router.replace(`/projects/${projectId}`);
              } catch (error) {
                setFormError(getFormError(error));
              }
            }}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 700, alignSelf: 'center', gap: 12 },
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
});
