import { Modal, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';
import { Button } from './Button';

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Eliminar',
  loading = false,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={styles.dialog}
        >
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <Button variant="secondary" onPress={onCancel} disabled={loading}>
              Cancelar
            </Button>
            <Button variant="danger" onPress={onConfirm} loading={loading}>
              {confirmLabel}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(16, 29, 46, 0.48)',
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    gap: 14,
    padding: 24,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  title: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  message: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    flexWrap: 'wrap',
  },
});
