import { useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import {
  useDeleteProject,
  useProjects,
  useProjectEvm,
} from '../shared/api/queries';
import { ApiError, Project } from '../shared/api/client';
import { formatDate } from '../shared/format/date';
import { colors } from '../shared/theme/colors';
import { Button } from '../shared/ui/Button';
import { ConfirmDialog } from '../shared/ui/ConfirmDialog';
import { Screen } from '../shared/ui/Screen';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/States';
import { StatusBadge } from '../shared/ui/StatusBadge';

const PAGE_SIZE = 20;

export default function ProjectsScreen() {
  const [page, setPage] = useState(1);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const projectsQuery = useProjects(page);
  const deleteProject = useDeleteProject();
  const router = useRouter();

  if (projectsQuery.isLoading)
    return (
      <Screen>
        <LoadingState label="Cargando proyectos…" />
      </Screen>
    );
  if (projectsQuery.error) {
    if (
      projectsQuery.error instanceof ApiError &&
      projectsQuery.error.status === 404
    ) {
      return (
        <Screen>
          <EmptyState
            title="No se encontraron proyectos"
            description="Vuelve a la lista e inténtalo nuevamente."
            action={{
              label: 'Actualizar',
              onPress: () => void projectsQuery.refetch(),
            }}
          />
        </Screen>
      );
    }
    return (
      <Screen>
        <ErrorState
          message={projectsQuery.error.message}
          onRetry={() => void projectsQuery.refetch()}
        />
      </Screen>
    );
  }

  const result = projectsQuery.data;
  const pages = Math.max(1, Math.ceil((result?.total ?? 0) / PAGE_SIZE));

  return (
    <Screen>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.eyebrow}>TRYCORE · GESTIÓN DE PROYECTOS</Text>
          <Text style={styles.title}>Proyectos</Text>
          <Text style={styles.description}>
            Haz seguimiento al presupuesto y al avance desde un solo lugar.
          </Text>
        </View>
        <Button onPress={() => router.push('/projects/new')}>
          + Crear proyecto
        </Button>
      </View>
      {result?.items.length ? (
        <View style={styles.grid}>
          {result.items.map((project) => (
            <ProjectCard
              key={project.projectId}
              project={project}
              onDelete={() => setProjectToDelete(project)}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          title="Aún no tienes proyectos"
          description="Crea el primer proyecto y registra sus actividades para comenzar a visualizar el valor ganado."
          action={{
            label: 'Crear primer proyecto',
            onPress: () => router.push('/projects/new'),
          }}
        />
      )}
      {result && result.total > PAGE_SIZE ? (
        <View style={styles.pagination}>
          <Button
            variant="secondary"
            disabled={page <= 1}
            onPress={() => setPage((current) => Math.max(1, current - 1))}
          >
            Anterior
          </Button>
          <Text style={styles.pageText}>
            Página {page} de {pages} · {result.total} proyectos
          </Text>
          <Button
            variant="secondary"
            disabled={page >= pages}
            onPress={() => setPage((current) => Math.min(pages, current + 1))}
          >
            Siguiente
          </Button>
        </View>
      ) : null}
      <ConfirmDialog
        visible={Boolean(projectToDelete)}
        title="Eliminar proyecto"
        message={`¿Eliminar “${projectToDelete?.name ?? ''}”? También se eliminarán todas sus actividades.`}
        loading={deleteProject.isPending}
        onCancel={() => setProjectToDelete(null)}
        onConfirm={() => {
          if (projectToDelete) {
            const deletingId = projectToDelete.projectId;
            void deleteProject
              .mutateAsync(deletingId)
              .then(() => {
                setProjectToDelete(null);
                if (result?.items.length === 1 && page > 1)
                  setPage((current) => current - 1);
              })
              .catch(() => {
                setProjectToDelete(null);
              });
          }
        }}
      />
      {deleteProject.error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {deleteProject.error.message}
        </Text>
      ) : null}
    </Screen>
  );
}

function ProjectCard({
  project,
  onDelete,
}: {
  project: Project;
  onDelete: () => void;
}) {
  const evmQuery = useProjectEvm(project.projectId);
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Text style={styles.cardIconText}>P</Text>
        </View>
        {evmQuery.data ? (
          <StatusBadge status={evmQuery.data.consolidated.status} />
        ) : (
          <Text style={styles.pendingLabel}>
            {evmQuery.isError ? 'Estado no disponible' : 'Consultando estado…'}
          </Text>
        )}
      </View>
      <Link href={`/projects/${project.projectId}`} style={styles.projectLink}>
        {project.name}
      </Link>
      {project.description ? (
        <Text numberOfLines={2} style={styles.projectDescription}>
          {project.description}
        </Text>
      ) : null}
      <View style={styles.metadata}>
        <Text style={styles.metadataLabel}>Fecha de corte</Text>
        <Text style={styles.metadataValue}>
          {project.cutDate ? formatDate(project.cutDate) : 'Sin definir'}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <Link href={`/projects/${project.projectId}`} style={styles.openLink}>
          Abrir dashboard →
        </Link>
        <Button
          variant="quiet"
          accessibilityLabel={`Eliminar proyecto ${project.name}`}
          onPress={onDelete}
        >
          <Text style={styles.deleteText}>Eliminar</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: 20,
  },
  eyebrow: {
    color: colors.brand,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  title: { color: colors.ink, fontSize: 34, fontWeight: '900', marginTop: 7 },
  description: { color: colors.muted, fontSize: 15, marginTop: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: {
    flexGrow: 1,
    flexBasis: 320,
    maxWidth: 580,
    minWidth: 270,
    minHeight: 230,
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconText: { color: colors.brand, fontWeight: '900', fontSize: 17 },
  pendingLabel: { color: colors.muted, fontSize: 12 },
  projectLink: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: '800',
    textDecorationLine: 'none',
  },
  projectDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    minHeight: 38,
  },
  metadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 11,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  metadataLabel: { color: colors.muted, fontSize: 12 },
  metadataValue: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  openLink: {
    color: colors.brand,
    fontSize: 13,
    fontWeight: '800',
    textDecorationLine: 'none',
  },
  deleteText: { color: colors.bad, fontSize: 13, fontWeight: '700' },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
  },
  pageText: { color: colors.muted, fontSize: 13 },
  error: { color: colors.bad, fontSize: 14 },
});
