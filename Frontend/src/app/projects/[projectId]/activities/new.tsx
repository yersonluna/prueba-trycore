import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActivityForm } from '../../../../features/activities/ActivityForm';
import { useCreateActivity } from '../../../../shared/api/queries';
import { ApiError } from '../../../../shared/api/client';
import { colors } from '../../../../shared/theme/colors';
import { Screen } from '../../../../shared/ui/Screen';

export default function NewActivityScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const router = useRouter();
  const createActivity = useCreateActivity(projectId);
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen>
      <View style={styles.container}>
        <Link href={`/projects/${projectId}`} style={styles.back}>
          ← Volver al dashboard
        </Link>
        <Text style={styles.eyebrow}>NUEVA ACTIVIDAD</Text>
        <Text style={styles.title}>Registra una actividad</Text>
        <Text style={styles.description}>
          Ingresa el presupuesto, el avance planeado y el avance real.
        </Text>
        <View style={styles.formCard}>
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}
          <ActivityForm
            submitting={createActivity.isPending}
            onCancel={() => router.back()}
            onSubmit={async (input) => {
              setError(null);
              try {
                await createActivity.mutateAsync(input);
                router.replace(`/projects/${projectId}`);
              } catch (cause) {
                setError(
                  cause instanceof ApiError && cause.status === 503
                    ? 'El servidor no está disponible. Tus datos siguen en el formulario; inténtalo de nuevo.'
                    : cause instanceof Error
                      ? cause.message
                      : 'No fue posible guardar la actividad.',
                );
              }
            }}
          />
        </View>
      </View>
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
