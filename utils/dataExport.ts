import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';
import { UserProfile, DailyLog, ProgressEntry } from '@/types/user';
import { PersonalRecord } from '@/types/pr';

export interface ExportData {
  profile: UserProfile | null;
  dailyLogs: DailyLog[];
  progressEntries: ProgressEntry[];
  prRecords?: PersonalRecord[];
  exportedAt: string;
  appVersion: string;
}

export async function exportUserDataAsJSON(data: ExportData): Promise<void> {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    const fileName = `fitness_data_${new Date().toISOString().split('T')[0]}.json`;
    
    if (Platform.OS === 'web') {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      Alert.alert('Success', 'Your data has been downloaded!');
      return;
    }

    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, jsonString, {
      encoding: 'utf8',
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Export Your Fitness Data',
      });
    } else {
      Alert.alert('Success', `Data exported to: ${fileUri}`);
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    Alert.alert('Error', 'Failed to export data. Please try again.');
  }
}

export async function exportUserDataAsCSV(data: ExportData): Promise<void> {
  try {
    const csvData: string[] = [];
    
    csvData.push('Fitness Data Export');
    csvData.push(`Exported At: ${data.exportedAt}`);
    csvData.push('');
    
    if (data.profile) {
      csvData.push('Profile Information');
      csvData.push('Field,Value');
      csvData.push(`Age,${data.profile.age}`);
      csvData.push(`Gender,${data.profile.gender}`);
      csvData.push(`Weight,${data.profile.weight}`);
      csvData.push(`Height,${data.profile.height}`);
      csvData.push(`Unit Preference,${data.profile.unitPreference}`);
      csvData.push(`Activity Level,${data.profile.activityLevel}`);
      csvData.push(`Goals,"${data.profile.goals.join(', ')}"`);
      csvData.push('');
    }

    if (data.dailyLogs.length > 0) {
      csvData.push('Daily Nutrition Logs');
      csvData.push('Date,Total Calories,Protein (g),Carbs (g),Fats (g),Calories Burned,Meal Count');
      data.dailyLogs.forEach(log => {
        csvData.push(
          `${log.date},${log.totalCalories},${log.totalProtein},${log.totalCarbs},${log.totalFats},${log.caloriesBurned},${log.meals.length}`
        );
      });
      csvData.push('');
    }

    if (data.progressEntries.length > 0) {
      csvData.push('Progress Entries');
      csvData.push('Date,Weight,Body Fat %,Notes');
      data.progressEntries.forEach(entry => {
        const notes = entry.notes ? `"${entry.notes.replace(/"/g, '""')}"` : '';
        csvData.push(
          `${entry.date},${entry.weight},${entry.bodyfat || ''},${notes}`
        );
      });
      csvData.push('');
    }

    if (data.prRecords && data.prRecords.length > 0) {
      csvData.push('Personal Records');
      csvData.push('Exercise,Weight,Reps,Unit,Date,Notes');
      data.prRecords.forEach(pr => {
        const notes = pr.notes ? `"${pr.notes.replace(/"/g, '""')}"` : '';
        csvData.push(
          `"${pr.exerciseName}",${pr.weight},${pr.reps},${pr.unit},${pr.date},${notes}`
        );
      });
    }

    const csvString = csvData.join('\n');
    const fileName = `fitness_data_${new Date().toISOString().split('T')[0]}.csv`;
    
    if (Platform.OS === 'web') {
      const blob = new Blob([csvString], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      Alert.alert('Success', 'Your data has been downloaded!');
      return;
    }

    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, csvString, {
      encoding: 'utf8',
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Your Fitness Data',
      });
    } else {
      Alert.alert('Success', `Data exported to: ${fileUri}`);
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    Alert.alert('Error', 'Failed to export data. Please try again.');
  }
}

export async function exportData(
  format: 'json' | 'csv',
  data: ExportData
): Promise<void> {
  if (format === 'json') {
    await exportUserDataAsJSON(data);
  } else {
    await exportUserDataAsCSV(data);
  }
}
