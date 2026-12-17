import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { Button } from './Button';

export function LoadingState({
  label = 'Cargando información…',
}: {
  label?: string;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={styles.container}
    >
      <View style={styles.skeletonHeader} />
      <View style={styles.skeletonRow}>
        <View style={styles.skeletonCard} />
        <View style={styles.skeletonCard} />
        <View style={styles.skeletonCard} />
      </View>
      <View style={styles.skeletonBody} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <View accessibilityRole="alert" style={styles.messageCard}>
      <Text style={styles.title}>No pudimos cargar la información</Text>
      <Text style={styles.muted}>{message}</Text>
      <Button variant="secondary" onPress={onRetry}>
        Reintentar
      </Button>
    </View>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.messageCard}>
      <Text style={styles.emptyIcon} accessibilityElementsHidden>
        ○
      </Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.muted}>{description}</Text>
      {action ? <Button onPress={action.onPress}>{action.label}</Button> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, paddingTop: 16 },
  skeletonHeader: {
    height: 34,
    width: '48%',
    borderRadius: 8,
    backgroundColor: '#E4EAF1',
  },
  skeletonRow: { flexDirection: 'row', gap: 12 },
  skeletonCard: {
    flex: 1,
    height: 104,
    borderRadius: 14,
    backgroundColor: '#E4EAF1',
  },
  skeletonBody: { height: 240, borderRadius: 14, backgroundColor: '#E4EAF1' },
  messageCard: {
    padding: 28,
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  emptyIcon: { color: colors.muted, fontSize: 34 },
  title: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
});
