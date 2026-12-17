import { useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ProjectForm, getFormError } from '../../features/projects/ProjectForm';
import { useCreateProject } from '../../shared/api/queries';
import { colors } from '../../shared/theme/colors';
import { Screen } from '../../shared/ui/Screen';

export default function NewProjectScreen() {
  const router = useRouter();
  const createProject = useCreateProject();
  const [formError, setFormError] = useState<string | null>(null);

  return (
    <Screen>
      <View style={styles.container}>
        <Link href="/" style={styles.back}>
          ← Volver a proyectos
        </Link>
        <Text style={styles.eyebrow}>NUEVO PROYECTO</Text>
        <Text style={styles.title}>Crea un proyecto</Text>
        <Text style={styles.description}>
          Registra la información principal. Podrás agregar actividades al abrir
          el dashboard.
        </Text>
        <View style={styles.formCard}>
          {formError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {formError}
            </Text>
          ) : null}
          <ProjectForm
            submitting={createProject.isPending}
            onCancel={() => router.replace('/')}
            onSubmit={async (input) => {
              setFormError(null);
              try {
                const project = await createProject.mutateAsync(input);
                router.replace(`/projects/${project.projectId}`);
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
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 8,
  },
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
