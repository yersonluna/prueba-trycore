import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';

import { ActivityEvm } from '../../shared/api/client';
import { formatAmount } from '../../shared/format/format';
import { colors } from '../../shared/theme/colors';
import { EmptyState } from '../../shared/ui/States';

const CHART_HEIGHT = 240;
const CATEGORY_WIDTH = 86;
const BAR_WIDTH = 12;
const BAR_GAP = 4;
const SERIES = [
  { key: 'pv', label: 'PV', color: '#3478B8' },
  { key: 'ev', label: 'EV', color: '#198754' },
  { key: 'ac', label: 'AC', color: '#E59B27' },
] as const;

export function EvmChart({
  activities,
  onCreate,
}: {
  activities: ActivityEvm[];
  onCreate: () => void;
}) {
  const [selected, setSelected] = useState<{
    activity: string;
    label: string;
    value: number;
  } | null>(null);
  const chartWidth = Math.max(560, activities.length * CATEGORY_WIDTH + 48);
  const maxAmount = useMemo(
    () =>
      Math.max(
        1,
        ...activities.flatMap((activity) =>
          SERIES.map(({ key }) => activity[key] ?? 0),
        ),
      ),
    [activities],
  );
  const plotHeight = CHART_HEIGHT - 50;

  if (activities.length === 0) {
    return (
      <EmptyState
        title="Aún no hay actividades para comparar"
        description="Agrega la primera actividad para visualizar el valor planificado, ganado y el costo real."
        action={{ label: 'Crear primera actividad', onPress: onCreate }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.title}>PV, EV y AC por actividad</Text>
          <Text style={styles.subtitle}>
            Comparación del valor planificado, ganado y costo real
          </Text>
        </View>
        <View style={styles.legend}>
          {SERIES.map((series) => (
            <View key={series.key} style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: series.color }]}
              />
              <Text style={styles.legendLabel}>{series.label}</Text>
            </View>
          ))}
        </View>
      </View>
      {selected ? (
        <View accessibilityRole="status" style={styles.tooltip}>
          <Text style={styles.tooltipText}>
            {selected.activity} · {selected.label}:{' '}
            {formatAmount(selected.value)}
          </Text>
        </View>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        accessibilityLabel="Gráfica desplazable por actividad"
      >
        <Svg
          width={chartWidth}
          height={CHART_HEIGHT}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Gráfica de barras agrupadas de PV, EV y AC"
        >
          {[0, 0.5, 1].map((fraction) => {
            const y = 8 + plotHeight * (1 - fraction);
            return (
              <G key={`tick-${fraction}`}>
                <Line
                  x1={38}
                  y1={y}
                  x2={chartWidth - 8}
                  y2={y}
                  stroke="#DDE5EF"
                  strokeDasharray="4 5"
                />
                <SvgText
                  x={34}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={9}
                  fill={colors.muted}
                >
                  {formatAmount(maxAmount * fraction)}
                </SvgText>
              </G>
            );
          })}
          {activities.map((activity, index) => {
            const centerX = 44 + index * CATEGORY_WIDTH + CATEGORY_WIDTH / 2;
            return (
              <SvgText
                key={`${activity.activityId}-name`}
                x={centerX}
                y={CHART_HEIGHT - 8}
                textAnchor="middle"
                fontSize={10}
                fill={colors.muted}
              >
                {activity.name.length > 12
                  ? `${activity.name.slice(0, 11)}…`
                  : activity.name}
              </SvgText>
            );
          })}
          {activities.flatMap((activity, index) => {
            const centerX = 44 + index * CATEGORY_WIDTH + CATEGORY_WIDTH / 2;
            const groupWidth =
              SERIES.length * BAR_WIDTH + (SERIES.length - 1) * BAR_GAP;
            return SERIES.map((series, seriesIndex) => {
              const value = activity[series.key] ?? 0;
              const barHeight = (value / maxAmount) * plotHeight;
              const x =
                centerX - groupWidth / 2 + seriesIndex * (BAR_WIDTH + BAR_GAP);
              const y = 8 + plotHeight - barHeight;
              return (
                <Rect
                  key={`${activity.activityId}-${series.key}`}
                  x={x}
                  y={y}
                  width={BAR_WIDTH}
                  height={Math.max(1, barHeight)}
                  rx={3}
                  fill={series.color}
                  onPress={() =>
                    setSelected({
                      activity: activity.name,
                      label: series.label,
                      value,
                    })
                  }
                  onPressIn={() =>
                    setSelected({
                      activity: activity.name,
                      label: series.label,
                      value,
                    })
                  }
                  accessibilityLabel={`${activity.name}, ${series.label}: ${formatAmount(value)}`}
                />
              );
            });
          })}
        </Svg>
      </ScrollView>
      <Text style={styles.chartHint}>
        Selecciona una barra para ver el valor exacto.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 14,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
  },
  title: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  legend: { flexDirection: 'row', gap: 13, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendLabel: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  tooltip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: colors.brandSoft,
  },
  tooltipText: { color: colors.brandDark, fontSize: 13, fontWeight: '700' },
  chartHint: { color: colors.muted, fontSize: 12 },
});
