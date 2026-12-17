import { StyleSheet, Text, View } from 'react-native';

import { EvmValues } from '../../shared/api/client';
import { formatAmount, getIndexIcon } from '../../shared/format/format';
import { colors } from '../../shared/theme/colors';

export function IndicatorCard({
  label,
  value,
  helper,
  emphasis = false,
}: {
  label: string;
  value: number | null;
  helper?: string;
  emphasis?: boolean;
}) {
  return (
    <View style={[styles.card, emphasis && styles.emphasis]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, emphasis && styles.emphasisValue]}>
        {formatAmount(value)}
      </Text>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

export function IndexLight({
  label,
  value,
  interpretation,
  tone,
}: {
  label: string;
  value: number | null;
  interpretation: EvmValues['cpiInterpretation'];
  tone: 'good' | 'bad' | 'neutral';
}) {
  const display =
    value === null
      ? '—'
      : new Intl.NumberFormat('es-CO', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(value);
  const symbol = getIndexIcon(value);
  const toneCardStyle =
    tone === 'good'
      ? styles.goodIndex
      : tone === 'bad'
        ? styles.badIndex
        : styles.neutralIndex;
  const toneTextStyle =
    tone === 'good'
      ? styles.goodText
      : tone === 'bad'
        ? styles.badText
        : styles.neutralText;
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={`${label}: ${display}. ${interpretation?.text ?? 'Sin información'}`}
      style={[styles.indexCard, toneCardStyle]}
    >
      <View style={styles.indexHeading}>
        <Text
          style={[styles.symbol, toneTextStyle]}
          accessibilityElementsHidden
        >
          {symbol}
        </Text>
        <Text style={styles.indexLabel}>{label}</Text>
      </View>
      <Text style={[styles.indexValue, toneTextStyle]}>{display}</Text>
      <Text style={[styles.indexCopy, toneTextStyle]}>
        {interpretation?.text ?? 'Sin información'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: 140,
    minWidth: 130,
    padding: 18,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 7,
  },
  emphasis: { borderColor: '#B9CBE0', backgroundColor: '#F8FBFF' },
  label: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  value: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  emphasisValue: { color: colors.brand, fontSize: 23 },
  helper: { color: colors.muted, fontSize: 12 },
  indexCard: {
    flex: 1,
    minWidth: 220,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    gap: 8,
  },
  goodIndex: { backgroundColor: colors.goodSoft, borderColor: '#B9E2C8' },
  badIndex: { backgroundColor: colors.badSoft, borderColor: '#F1C0BB' },
  neutralIndex: {
    backgroundColor: colors.neutralSoft,
    borderColor: colors.line,
  },
  indexHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  symbol: { fontWeight: '900' },
  indexLabel: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  indexValue: {
    fontSize: 32,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  indexCopy: { fontSize: 13, lineHeight: 19 },
  goodText: { color: colors.good },
  badText: { color: colors.bad },
  neutralText: { color: colors.neutral },
});
