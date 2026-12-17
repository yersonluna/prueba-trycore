import { useState } from 'react';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ActivityTable } from '../../../features/evm/ActivityTable';
import { EvmChart } from '../../../features/evm/EvmChart';
import { IndicatorCard, IndexLight } from '../../../features/evm/IndicatorCard';
import { ApiError } from '../../../shared/api/client';
import {
  useDeleteActivity,
  useDeleteProject,
  useProjectEvm,
} from '../../../shared/api/queries';
import { getIndexTone } from '../../../shared/format/format';
import { formatDate } from '../../../shared/format/date';
import { colors } from '../../../shared/theme/colors';
import { Button } from '../../../shared/ui/Button';
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog';
import { Screen } from '../../../shared/ui/Screen';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../shared/ui/States';
import { StatusBadge } from '../../../shared/ui/StatusBadge';

export default function ProjectDashboardScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const router = useRouter();
  const evmQuery = useProjectEvm(projectId);
  const deleteProject = useDeleteProject();
  const deleteActivity = useDeleteActivity(projectId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);

  if (evmQuery.isLoading)
    return (
      <Screen>
        <LoadingState label="Cargando indicadores del proyecto…" />
      </Screen>
    );
  if (evmQuery.error) {
    if (evmQuery.error instanceof ApiError && evmQuery.error.status === 404) {
      return (
        <Screen>
          <EmptyState
            title="Proyecto no encontrado"
            description="El proyecto pudo ser eliminado o el enlace ya no está disponible."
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
          message={evmQuery.error.message}
          onRetry={() => void evmQuery.refetch()}
        />
      </Screen>
    );
  }
  if (!evmQuery.data)
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );

  const { consolidated, activities, projectName, cutDate } = evmQuery.data;
  const summaryCards = [
    {
      key: 'bac',
      label: 'BAC',
      value: consolidated.bac,
      helper: 'Presupuesto total',
    },
    {
      key: 'pv',
      label: 'PV',
      value: consolidated.pv,
      helper: 'Valor planificado',
    },
    { key: 'ev', label: 'EV', value: consolidated.ev, helper: 'Valor ganado' },
    { key: 'ac', label: 'AC', value: consolidated.ac, helper: 'Costo real' },
    {
      key: 'cv',
      label: 'CV',
      value: consolidated.cv,
      helper: 'Variación de costo',
    },
    {
      key: 'sv',
      label: 'SV',
      value: consolidated.sv,
      helper: 'Variación de cronograma',
    },
    {
      key: 'eac',
      label: 'EAC',
      value: consolidated.eac,
      helper: 'Estimado al finalizar',
    },
    {
      key: 'vac',
      label: 'VAC',
      value: consolidated.vac,
      helper: 'Variación al finalizar',
    },
  ] as const;

  return (
    <Screen>
      <View style={styles.breadcrumbs}>
        <Link href="/" style={styles.back}>
          ← Proyectos
        </Link>
        <Text style={styles.separator}>/</Text>
        <Text numberOfLines={1} style={styles.current}>
          {projectName}
        </Text>
      </View>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>DASHBOARD DEL PROYECTO</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {projectName}
          </Text>
          <Text style={styles.cutDate}>
            Fecha de corte: {cutDate ? formatDate(cutDate) : 'Sin definir'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <StatusBadge status={consolidated.status} />
          <Button
            variant="secondary"
            onPress={() => void evmQuery.refetch()}
            loading={evmQuery.isFetching}
            accessibilityLabel="Actualizar indicadores"
          >
            ↻ Actualizar
          </Button>
          <Button
            variant="secondary"
            onPress={() => router.push(`/projects/${projectId}/edit`)}
          >
            Editar proyecto
          </Button>
          <Button variant="danger" onPress={() => setConfirmDelete(true)}>
            Eliminar
          </Button>
        </View>
      </View>
      {writeError ? (
        <View accessibilityRole="alert" style={styles.errorBanner}>
          <Text style={styles.errorText}>{writeError}</Text>
        </View>
      ) : null}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Indicadores de desempeño</Text>
        <View style={styles.indexGrid}>
          <IndexLight
            label="CPI · Desempeño de costo"
            value={consolidated.cpi}
            interpretation={consolidated.cpiInterpretation}
            tone={getIndexTone(consolidated.cpi)}
          />
          <IndexLight
            label="SPI · Desempeño de cronograma"
            value={consolidated.spi}
            interpretation={consolidated.spiInterpretation}
            tone={getIndexTone(consolidated.spi)}
          />
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumen consolidado</Text>
        <View style={styles.metricGrid}>
          {summaryCards.map((card) => (
            <IndicatorCard
              key={card.key}
              label={card.label}
              value={card.value}
              helper={card.helper}
              emphasis={card.key === 'ev'}
            />
          ))}
          <IndicatorCard
            label="CPI"
            value={consolidated.cpi}
            helper="Índice de costo"
          />
          <IndicatorCard
            label="SPI"
            value={consolidated.spi}
            helper="Índice de cronograma"
          />
        </View>
      </View>
      <EvmChart
        activities={activities}
        onCreate={() => router.push(`/projects/${projectId}/activities/new`)}
      />
      <ActivityTable
        projectId={projectId}
        activities={activities}
        deleting={deleteActivity.isPending}
        onDelete={(activityId) => {
          setWriteError(null);
          void deleteActivity
            .mutateAsync(activityId)
            .catch((error: unknown) => {
              setWriteError(
                error instanceof Error
                  ? error.message
                  : 'No fue posible eliminar la actividad.',
              );
            });
        }}
      />
      {deleteProject.error ? (
        <Text style={styles.errorText}>{deleteProject.error.message}</Text>
      ) : null}
      <ConfirmDialog
        visible={confirmDelete}
        title="Eliminar proyecto"
        message={`¿Eliminar “${projectName}”? También se eliminarán todas sus actividades.`}
        loading={deleteProject.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setWriteError(null);
          void deleteProject
            .mutateAsync(projectId)
            .then(() => router.replace('/'))
            .catch((error: unknown) => {
              setConfirmDelete(false);
              setWriteError(
                error instanceof Error
                  ? error.message
                  : 'No fue posible eliminar el proyecto.',
              );
            });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  breadcrumbs: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  back: {
    color: colors.brand,
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'none',
  },
  separator: { color: colors.muted },
  current: { flexShrink: 1, color: colors.muted, fontSize: 13 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: 18,
  },
  headerText: { flex: 1, minWidth: 250, gap: 6 },
  eyebrow: {
    color: colors.brand,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  title: { color: colors.ink, fontSize: 31, fontWeight: '900' },
  cutDate: { color: colors.muted, fontSize: 13 },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 9,
  },
  section: { gap: 12 },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  indexGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  errorBanner: {
    padding: 12,
    borderRadius: 9,
    backgroundColor: colors.badSoft,
  },
  errorText: { color: colors.bad, fontSize: 14 },
});
