import { useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { ActivityEvm } from '../../shared/api/client';
import {
  formatAmount,
  formatIndex,
  getIndexTone,
} from '../../shared/format/format';
import { colors } from '../../shared/theme/colors';
import { Button } from '../../shared/ui/Button';
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog';
import { EmptyState } from '../../shared/ui/States';

const columns = [
  { key: 'bac', label: 'BAC', width: 110 },
  { key: 'pv', label: 'PV', width: 110 },
  { key: 'ev', label: 'EV', width: 110 },
  { key: 'ac', label: 'AC', width: 110 },
  { key: 'cv', label: 'CV', width: 110 },
  { key: 'sv', label: 'SV', width: 110 },
  { key: 'cpi', label: 'CPI', width: 90 },
  { key: 'spi', label: 'SPI', width: 90 },
  { key: 'eac', label: 'EAC', width: 110 },
  { key: 'vac', label: 'VAC', width: 110 },
] as const;

export function ActivityTable({
  projectId,
  activities,
  onDelete,
  deleting,
}: {
  projectId: string;
  activities: ActivityEvm[];
  onDelete: (activityId: string) => void;
  deleting: boolean;
}) {
  const router = useRouter();
  const [activityToDelete, setActivityToDelete] = useState<ActivityEvm | null>(
    null,
  );
  const width =
    196 + columns.reduce((total, column) => total + column.width, 0);

  if (activities.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay actividades"
        description="Crea una actividad para empezar a registrar el avance y el costo real."
      />
    );
  }

  return (
    <>
      <View style={styles.card}>
        <View style={styles.heading}>
          <View>
            <Text style={styles.title}>Actividades</Text>
            <Text style={styles.subtitle}>
              {activities.length}{' '}
              {activities.length === 1 ? 'actividad' : 'actividades'}
            </Text>
          </View>
          <Button
            onPress={() => router.push(`/projects/${projectId}/activities/new`)}
          >
            + Nueva actividad
          </Button>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          accessibilityLabel="Tabla desplazable de indicadores por actividad"
        >
          <View style={{ width }}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerText, styles.nameCell]}>
                Actividad
              </Text>
              {columns.map((column) => (
                <Text
                  key={column.key}
                  style={[styles.headerText, { width: column.width }]}
                >
                  {column.label}
                </Text>
              ))}
              <Text style={[styles.headerText, styles.actionsCell]}>
                Acciones
              </Text>
            </View>
            <FlatList
              data={activities}
              keyExtractor={(item) => item.activityId}
              initialNumToRender={20}
              maxToRenderPerBatch={30}
              windowSize={8}
              removeClippedSubviews
              renderItem={({ item }) => (
                <View style={styles.row}>
                  <Text
                    numberOfLines={2}
                    style={[styles.nameCell, styles.nameText]}
                  >
                    {item.name}
                  </Text>
                  {columns.map((column) => (
                    <Text
                      key={column.key}
                      style={[
                        styles.valueCell,
                        { width: column.width },
                        (column.key === 'cpi' || column.key === 'spi') &&
                          styles[getIndexTone(item[column.key])],
                      ]}
                    >
                      {column.key === 'cpi' || column.key === 'spi'
                        ? formatIndex(item[column.key])
                        : formatAmount(item[column.key])}
                    </Text>
                  ))}
                  <View style={[styles.rowActions, styles.actionsCell]}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Editar actividad ${item.name}`}
                      onPress={() =>
                        router.push(
                          `/projects/${projectId}/activities/${item.activityId}`,
                        )
                      }
                    >
                      <Text style={styles.editAction}>Editar</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Eliminar actividad ${item.name}`}
                      onPress={() => setActivityToDelete(item)}
                    >
                      <Text style={styles.deleteAction}>Eliminar</Text>
                    </Pressable>
                  </View>
                </View>
              )}
              getItemLayout={(_, index) => ({
                length: 58,
                offset: 58 * index,
                index,
              })}
            />
          </View>
        </ScrollView>
      </View>
      <ConfirmDialog
        visible={Boolean(activityToDelete)}
        title="Eliminar actividad"
        message={`¿Quieres eliminar “${activityToDelete?.name ?? ''}”? Los indicadores se actualizarán después.`}
        loading={deleting}
        onCancel={() => setActivityToDelete(null)}
        onConfirm={() => {
          if (activityToDelete) onDelete(activityToDelete.activityId);
          setActivityToDelete(null);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  heading: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  title: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  headerRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F8FC',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#E8EDF3',
  },
  headerText: {
    paddingHorizontal: 10,
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },
  nameCell: { width: 180, paddingHorizontal: 14 },
  actionsCell: { width: 196, paddingHorizontal: 10 },
  nameText: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  valueCell: {
    paddingHorizontal: 8,
    color: colors.ink,
    textAlign: 'right',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  rowActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 14 },
  editAction: { color: colors.brand, fontSize: 12, fontWeight: '700' },
  deleteAction: { color: colors.bad, fontSize: 12, fontWeight: '700' },
  good: { color: colors.good, fontWeight: '800' },
  bad: { color: colors.bad, fontWeight: '800' },
  neutral: { color: colors.neutral },
});
