import { StyleSheet, Text, View } from 'react-native';

import { getProjectStatusLabel, getProjectStatusTone } from '../format/format';
import { colors } from '../theme/colors';

export function StatusBadge({ status }: { status: string }) {
  const tone = getProjectStatusTone(status);
  const badgeStyle =
    tone === 'good'
      ? styles.goodBadge
      : tone === 'bad'
        ? styles.badBadge
        : styles.neutralBadge;
  const textStyle =
    tone === 'good'
      ? styles.goodText
      : tone === 'bad'
        ? styles.badText
        : styles.neutralText;
  return (
    <View accessibilityRole="text" style={[styles.badge, badgeStyle]}>
      <Text style={[styles.dot, textStyle]} accessibilityElementsHidden>
        {tone === 'good' ? '✓' : tone === 'bad' ? '!' : '○'}
      </Text>
      <Text style={[styles.label, textStyle]}>
        {getProjectStatusLabel(status)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    minHeight: 30,
    paddingHorizontal: 11,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goodBadge: { backgroundColor: colors.goodSoft },
  badBadge: { backgroundColor: colors.badSoft },
  neutralBadge: { backgroundColor: colors.neutralSoft },
  dot: { fontSize: 12, fontWeight: '800' },
  label: { fontSize: 12, fontWeight: '800' },
  goodText: { color: colors.good },
  badText: { color: colors.bad },
  neutralText: { color: colors.neutral },
});
