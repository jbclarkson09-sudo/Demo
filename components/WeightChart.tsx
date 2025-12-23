import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { WeightEntry, WeightGoal } from '@/types/weightEntry';
import { UnitPreference } from '@/types/user';
import { Info } from 'lucide-react-native';
import { useMemo } from 'react';

interface WeightChartProps {
  weightHistory: WeightEntry[];
  weightGoal: WeightGoal | null;
  unitPreference: UnitPreference;
  onInfoPress?: () => void;
}

const CHART_WIDTH = Dimensions.get('window').width - 48;
const CHART_HEIGHT = 200;
const POINT_RADIUS = 6;
const LINE_STROKE_WIDTH = 3;

export default function WeightChart({ weightHistory, weightGoal, unitPreference, onInfoPress }: WeightChartProps) {
  const chartData = useMemo(() => {
    if (weightHistory.length === 0 || !weightGoal) {
      return { points: [], minWeight: 0, maxWeight: 0, gradient: { start: '#EF4444', end: '#10B981' } };
    }

    const sortedHistory = [...weightHistory].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const weights = sortedHistory.map(e => e.weight);
    const minWeight = Math.min(...weights, weightGoal.targetWeight);
    const maxWeight = Math.max(...weights, weightGoal.startWeight);
    const weightRange = maxWeight - minWeight || 1;

    const points = sortedHistory.map((entry, index) => {
      const x = (index / Math.max(sortedHistory.length - 1, 1)) * (CHART_WIDTH - 40) + 20;
      const normalizedY = (maxWeight - entry.weight) / weightRange;
      const y = normalizedY * (CHART_HEIGHT - 60) + 30;

      return { x, y, weight: entry.weight, timestamp: entry.timestamp, entry };
    });

    let gradient = { start: '#8B5CF6', end: '#3B82F6' };
    
    if (weightGoal.goalType === 'lose') {
      gradient = { start: '#EF4444', end: '#10B981' };
    } else if (weightGoal.goalType === 'gain') {
      gradient = { start: '#10B981', end: '#F59E0B' };
    } else if (weightGoal.goalType === 'maintain') {
      gradient = { start: '#F59E0B', end: '#F59E0B' };
    }

    return { points, minWeight, maxWeight, gradient };
  }, [weightHistory, weightGoal]);



  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatWeight = (weight: number) => {
    const rounded = Math.round(weight * 10) / 10;
    return `${rounded}${unitPreference === 'metric' ? 'kg' : 'lb'}`;
  };

  if (chartData.points.length === 0 || !weightGoal) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No weight data yet</Text>
        <Text style={styles.emptySubtext}>Start logging your weight to see progress</Text>
      </View>
    );
  }

  const { points, minWeight, maxWeight, gradient } = chartData;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weight Progress</Text>
        {onInfoPress && (
          <View style={styles.infoButton}>
            <Info size={18} color="#6B7280" onPress={onInfoPress} />
          </View>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartScroll}>
        <View style={[styles.chartContainer, { width: Math.max(CHART_WIDTH, points.length * 60) }]}>
          <View style={styles.yAxis}>
            <Text style={styles.yAxisLabel}>{formatWeight(maxWeight)}</Text>
            <Text style={styles.yAxisLabel}>{formatWeight((maxWeight + minWeight) / 2)}</Text>
            <Text style={styles.yAxisLabel}>{formatWeight(minWeight)}</Text>
          </View>

          <View style={styles.chartArea}>
            <View style={styles.gridLines}>
              {[0, 1, 2].map((index) => (
                <View key={index} style={styles.gridLine} />
              ))}
            </View>

            <View style={styles.svgContainer}>
              {points.length > 1 && (
                <View
                  style={[
                    styles.line,
                    {
                      position: 'absolute' as const,
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                    },
                  ]}
                >
                  {points.map((point, index) => {
                    if (index === 0) return null;
                    const prevPoint = points[index - 1];
                    
                    const dx = point.x - prevPoint.x;
                    const dy = point.y - prevPoint.y;
                    const length = Math.sqrt(dx * dx + dy * dy);
                    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

                    const progress = index / (points.length - 1);
                    const lineColor = interpolateColor(gradient.start, gradient.end, progress);

                    return (
                      <View
                        key={index}
                        style={[
                          styles.lineSegment,
                          {
                            position: 'absolute' as const,
                            left: prevPoint.x,
                            top: prevPoint.y,
                            width: length,
                            height: LINE_STROKE_WIDTH,
                            backgroundColor: lineColor,
                            transform: [{ rotate: `${angle}deg` }],
                            transformOrigin: 'left center',
                          },
                        ]}
                      />
                    );
                  })}
                </View>
              )}

              {points.map((point, index) => {
                const progress = index / Math.max(points.length - 1, 1);
                const pointColor = interpolateColor(gradient.start, gradient.end, progress);

                return (
                  <View
                    key={point.entry.id}
                    style={[
                      styles.point,
                      {
                        position: 'absolute' as const,
                        left: point.x - POINT_RADIUS,
                        top: point.y - POINT_RADIUS,
                        backgroundColor: pointColor,
                      },
                    ]}
                  >
                    <View style={styles.pointInner} />
                  </View>
                );
              })}
            </View>

            <View style={styles.xAxis}>
              {points.map((point) => (
                <View
                  key={point.entry.id}
                  style={[styles.xAxisLabel, { position: 'absolute' as const, left: point.x - 30 }]}
                >
                  <Text style={styles.xAxisText}>{formatDate(point.entry.timestamp)}</Text>
                  <Text style={styles.weightText}>{formatWeight(point.weight)}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function interpolateColor(color1: string, color2: string, factor: number): string {
  const hex1 = color1.replace('#', '');
  const hex2 = color2.replace('#', '');
  
  const r1 = parseInt(hex1.substring(0, 2), 16);
  const g1 = parseInt(hex1.substring(2, 4), 16);
  const b1 = parseInt(hex1.substring(4, 6), 16);
  
  const r2 = parseInt(hex2.substring(0, 2), 16);
  const g2 = parseInt(hex2.substring(2, 4), 16);
  const b2 = parseInt(hex2.substring(4, 6), 16);
  
  const r = Math.round(r1 + factor * (r2 - r1));
  const g = Math.round(g1 + factor * (g2 - g1));
  const b = Math.round(b1 + factor * (b2 - b1));
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  infoButton: {
    padding: 4,
  },
  emptyContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  chartScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  chartContainer: {
    height: CHART_HEIGHT + 60,
    flexDirection: 'row',
  },
  yAxis: {
    width: 50,
    justifyContent: 'space-between',
    paddingVertical: 30,
  },
  yAxisLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600' as const,
  },
  chartArea: {
    flex: 1,
    position: 'relative',
  },
  gridLines: {
    position: 'absolute',
    top: 30,
    left: 0,
    right: 0,
    height: CHART_HEIGHT - 60,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  svgContainer: {
    position: 'relative',
    height: CHART_HEIGHT,
  },
  line: {
    overflow: 'visible',
  },
  lineSegment: {
    borderRadius: LINE_STROKE_WIDTH / 2,
  },
  point: {
    width: POINT_RADIUS * 2,
    height: POINT_RADIUS * 2,
    borderRadius: POINT_RADIUS,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  pointInner: {
    width: POINT_RADIUS,
    height: POINT_RADIUS,
    borderRadius: POINT_RADIUS / 2,
    backgroundColor: '#FFFFFF',
  },
  xAxis: {
    position: 'relative',
    height: 40,
    marginTop: 10,
  },
  xAxisLabel: {
    width: 60,
    alignItems: 'center',
  },
  xAxisText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  weightText: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '600' as const,
    marginTop: 2,
  },
});
