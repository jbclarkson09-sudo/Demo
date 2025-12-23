import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Sparkles, Heart } from 'lucide-react-native';
import { getDailyMessage } from '@/utils/devotionals';
import { useState, useEffect } from 'react';

export default function DailyMotivation() {
  const [message, setMessage] = useState(getDailyMessage());

  useEffect(() => {
    setMessage(getDailyMessage());
  }, []);

  const getIcon = () => {
    switch (message.type) {
      case 'scripture':
        return <BookOpen size={24} color="#FFFFFF" />;
      case 'motivation':
        return <Sparkles size={24} color="#FFFFFF" />;
      case 'wisdom':
        return <Heart size={24} color="#FFFFFF" />;
      default:
        return <BookOpen size={24} color="#FFFFFF" />;
    }
  };

  const getGradientColors = (): [string, string] => {
    switch (message.type) {
      case 'scripture':
        return ['#8B5CF6', '#6D28D9'];
      case 'motivation':
        return ['#F59E0B', '#D97706'];
      case 'wisdom':
        return ['#10B981', '#059669'];
      default:
        return ['#8B5CF6', '#6D28D9'];
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.9}>
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            {getIcon()}
          </View>
          <Text style={styles.badge}>
            {message.type === 'scripture' ? '📖 Daily Scripture' : 
             message.type === 'motivation' ? '✨ Daily Motivation' : 
             '💡 Daily Wisdom'}
          </Text>
        </View>
        
        <Text style={styles.title}>{message.title}</Text>
        <Text style={styles.content}>{message.content}</Text>
        
        {message.reference && (
          <Text style={styles.reference}>— {message.reference}</Text>
        )}
        {message.author && (
          <Text style={styles.reference}>— {message.author}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: 'rgba(255, 255, 255, 0.95)',
  },
  title: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 12,
  },
  content: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    lineHeight: 24,
    marginBottom: 12,
  },
  reference: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontStyle: 'italic',
    marginTop: 4,
  },
});
