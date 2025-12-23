import { UnitPreference } from '@/types/user';

export const formatWeightWithBothUnits = (weight: number, currentUnit: UnitPreference): string => {
  if (currentUnit === 'metric') {
    const lbs = (weight * 2.20462).toFixed(1);
    return `${weight.toFixed(1)} kg (${lbs} lbs)`;
  } else {
    const kg = (weight / 2.20462).toFixed(1);
    return `${weight.toFixed(1)} lbs (${kg} kg)`;
  }
};

export const formatHeightWithBothUnits = (height: number, currentUnit: UnitPreference): string => {
  if (currentUnit === 'metric') {
    const totalInches = height / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${height.toFixed(0)} cm (${feet}'${inches}")`;
  } else {
    const cm = (height * 2.54).toFixed(0);
    const totalInches = height;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}" (${cm} cm)`;
  }
};

export const getWeightUnit = (unitPreference: UnitPreference): string => {
  return unitPreference === 'metric' ? 'kg' : 'lbs';
};

export const getHeightUnit = (unitPreference: UnitPreference): string => {
  return unitPreference === 'metric' ? 'cm' : 'in';
};
