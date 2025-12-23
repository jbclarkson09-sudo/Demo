import { UnitPreference } from '@/types/user';

export function convertWeight(weight: number, from: UnitPreference, to: UnitPreference): number {
  if (from === to) return weight;
  if (from === 'metric' && to === 'imperial') {
    return Math.round(weight * 2.20462 * 10) / 10;
  }
  return Math.round((weight / 2.20462) * 10) / 10;
}

export function convertHeight(height: number, from: UnitPreference, to: UnitPreference): number {
  if (from === to) return height;
  if (from === 'metric' && to === 'imperial') {
    return Math.round((height / 2.54) * 10) / 10;
  }
  return Math.round(height * 2.54);
}

export function formatWeight(weight: number, unit: UnitPreference): string {
  const rounded = Math.round(weight * 10) / 10;
  return `${rounded} ${unit === 'metric' ? 'kg' : 'lb'}`;
}

export function formatHeight(height: number, unit: UnitPreference): string {
  const rounded = unit === 'metric' ? Math.round(height) : Math.round(height * 10) / 10;
  return `${rounded} ${unit === 'metric' ? 'cm' : 'in'}`;
}

export function convertAllBodyStats(
  stats: {
    weight: number;
    height: number;
    targetWeight?: number;
  },
  from: UnitPreference,
  to: UnitPreference
) {
  return {
    weight: convertWeight(stats.weight, from, to),
    height: convertHeight(stats.height, from, to),
    targetWeight: stats.targetWeight ? convertWeight(stats.targetWeight, from, to) : undefined,
  };
}
