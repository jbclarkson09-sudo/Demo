import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from 'react';

interface FactSection {
  id: string;
  title: string;
  summary: string;
  details: string;
  emoji: string;
}

const TRAINING_FACTS: FactSection[] = [
  {
    id: 'muscle-fibers',
    title: 'Fast-Twitch vs Slow-Twitch Muscle Fibers',
    emoji: '⚡',
    summary: 'Your muscles have two main fiber types that respond differently to training.',
    details: 'Slow-twitch (Type I) fibers are endurance-focused, resist fatigue, and are recruited during long-duration, low-intensity activities like distance running. Fast-twitch (Type II) fibers generate more force and power but fatigue quickly—ideal for explosive movements like sprinting or heavy lifting. Training can improve both: high-rep endurance work (15-20+ reps) targets slow-twitch, while heavy, explosive lifting (1-6 reps) develops fast-twitch fibers. Most compound movements recruit both fiber types, making them essential for balanced development.',
  },
  {
    id: 'progressive-overload',
    title: 'Progressive Overload',
    emoji: '📈',
    summary: 'The foundation of muscle and strength gains.',
    details: 'Progressive overload means gradually increasing the demands on your muscles over time. Methods include: adding weight (most common), increasing reps while maintaining weight, adding sets, reducing rest time between sets, improving form and tempo, or increasing training frequency. Without progressive overload, your body has no reason to adapt and grow stronger. Track your workouts meticulously and aim for small, consistent improvements each week. Even 2.5-5 lbs increases on major lifts matter long-term.',
  },
  {
    id: 'rest-recovery',
    title: 'Rest and Recovery',
    emoji: '😴',
    summary: 'Muscles grow during rest, not during workouts.',
    details: 'When you lift weights, you create micro-tears in muscle fibers. Recovery is when your body repairs these tears, making muscles stronger and larger through a process called muscle protein synthesis. Aim for 7-9 hours of quality sleep per night—this is when growth hormone peaks. Give each muscle group 48-72 hours of rest before training it again (beginners need more, advanced lifters may need less). Signs of inadequate recovery: persistent soreness, decreased performance, irritability, and elevated resting heart rate. Active recovery (light cardio, stretching) can aid recovery without hindering gains.',
  },
  {
    id: 'protein-role',
    title: 'The Role of Protein',
    emoji: '🥩',
    summary: 'Protein is the building block of muscle tissue.',
    details: 'Aim for 1.6-2.2g of protein per kg of body weight daily (about 0.7-1.0g per pound). For muscle gain, aim for the higher end; for fat loss, protein helps preserve lean mass. Protein provides amino acids needed for muscle repair and growth. Distribute protein intake evenly across 4-6 meals for optimal muscle protein synthesis—aim for 25-40g per meal. Complete protein sources (containing all essential amino acids) include: meat, fish, eggs, dairy, soy, and combining grains with legumes. Protein timing matters less than total daily intake.',
  },
  {
    id: 'carbs-fats',
    title: 'Carbs and Fats for Performance',
    emoji: '🍠',
    summary: 'Carbs fuel your workouts; fats support hormones and health.',
    details: 'Carbohydrates are your body\'s preferred energy source for intense training sessions. They replenish glycogen stores in muscles and liver. Complex carbs (brown rice, oats, sweet potatoes, whole grains) provide sustained energy without blood sugar crashes. Time carbs around workouts for best performance: pre-workout carbs fuel the session, post-workout carbs aid recovery. Fats are essential for hormone production (including testosterone and growth hormone), vitamin absorption, and brain health. Aim for at least 0.3-0.5g per pound of body weight daily. Include healthy fats from nuts, avocados, olive oil, fatty fish (omega-3s), and egg yolks.',
  },
  {
    id: 'hydration',
    title: 'Hydration and Performance',
    emoji: '💧',
    summary: 'Even mild dehydration impairs strength and endurance.',
    details: 'Water regulates body temperature through sweating, transports nutrients and oxygen to cells, lubricates joints, and supports muscle contraction. Aim for at least 3-4 liters per day for active individuals—more if training intensely, in hot conditions, or at altitude. Dehydration of just 2% of body weight can decrease performance by 10-20% and impair cognitive function. Drink 500ml water 2-3 hours before workouts, sip during training (especially sessions over 60 minutes), and rehydrate post-workout. Urine color is a good indicator: pale yellow means well-hydrated.',
  },
  {
    id: 'sleep-performance',
    title: 'Sleep and Performance',
    emoji: '🌙',
    summary: 'Sleep is when your body releases growth hormone and repairs tissue.',
    details: 'Quality sleep is non-negotiable for progress. During deep sleep, your body releases growth hormone (peaks 1-2 hours after falling asleep) and testosterone, both crucial for muscle repair and growth. Poor sleep (<7 hours) reduces strength by 10-30%, impairs endurance, decreases motivation, elevates cortisol (catabolic stress hormone), and reduces testosterone by up to 15%. Sleep hygiene tips: maintain consistent sleep/wake times, keep room cool (65-68°F), pitch dark (blackout curtains), avoid blue light 1-2 hours before bed, limit caffeine after 2 PM, and consider magnesium supplementation.',
  },
  {
    id: 'energy-balance',
    title: 'Energy Balance (TDEE, Surplus, Deficit)',
    emoji: '⚖️',
    summary: 'Your calorie intake determines whether you lose, maintain, or gain weight.',
    details: 'Total Daily Energy Expenditure (TDEE) is calories burned daily from: BMR (basal metabolic rate—60-70%), NEAT (non-exercise activity—15-30%), TEF (thermic effect of food—10%), and exercise (5-10%). Calculate TDEE, then adjust: Eat 300-500 cal below TDEE (deficit) for fat loss at 0.5-1% body weight per week. Eat at TDEE to maintain weight. Eat 300-500 cal above TDEE (surplus) for muscle gain at 0.25-0.5% body weight per week. Beginners can often recomp (build muscle while losing fat) by eating at maintenance with high protein. Track weight weekly and adjust calories by 100-200 if not seeing expected results after 2-3 weeks.',
  },
  {
    id: 'muscle-memory',
    title: 'How Muscle Memory Works',
    emoji: '🧠',
    summary: 'Regaining lost muscle is faster than building it the first time.',
    details: 'When you train, muscle fibers add cell nuclei (myonuclei) to support increased protein synthesis. These nuclei persist for years even after detraining and muscle atrophy. When you resume training, these "dormant" nuclei rapidly reactivate protein synthesis. Research shows previously trained individuals can regain lost muscle 2-3 times faster than beginners building it initially—often within 1-3 months vs 6-12 months. This is why returning to training after a break (injury, life events) feels easier and shows faster results. Neural adaptations (movement patterns, motor unit recruitment) also persist, allowing you to regain strength quickly.',
  },
  {
    id: 'gym-myths',
    title: 'Common Gym Myths Debunked',
    emoji: '❌',
    summary: 'Separate fact from fiction in fitness.',
    details: 'MYTH: Lifting makes women bulky. TRUTH: Women have 10-20x less testosterone; resistance training creates a toned, lean, defined physique. Bodybuilder physiques require years of dedicated training, calorie surplus, and often PEDs. MYTH: You can spot-reduce fat. TRUTH: Fat loss occurs systemically based on genetics; doing crunches won\'t burn belly fat specifically. MYTH: Cardio is essential for fat loss. TRUTH: Diet creates the calorie deficit; cardio helps but isn\'t required. Resistance training may be superior for body composition. MYTH: More protein = more muscle. TRUTH: Excess protein (>2.2g/kg) won\'t build more muscle; total intake, training stimulus, and consistency matter most. MYTH: Lifting heavy makes you slow. TRUTH: Strength training improves power output and can enhance speed when combined with sport-specific training.',
  },
  {
    id: 'training-frequency',
    title: 'Training Frequency: How Often to Train Each Muscle',
    emoji: '📅',
    summary: 'More frequent training can lead to better gains when volume is matched.',
    details: 'Research shows training each muscle group 2-3x per week produces better results than once per week, when total weekly volume is equal. This is because muscle protein synthesis (MPS) peaks 24-36 hours post-workout then returns to baseline. Training a muscle again 48-72 hours later creates another MPS spike. Example: 18 sets of chest per week is better split as 6 sets across 3 days than 18 sets in one session. Frequency allows you to maintain higher per-set quality and accumulate more total volume before fatigue limits performance. Beginners may benefit from full-body workouts 3x/week, intermediates from upper/lower or push/pull/legs splits 4-6x/week.',
  },
  {
    id: 'rep-ranges',
    title: 'Optimal Rep Ranges for Different Goals',
    emoji: '🔢',
    summary: 'Different rep ranges emphasize different adaptations.',
    details: 'STRENGTH (1-5 reps): Maximizes neural adaptations and maximal force production. Use 85-95% of 1RM. Longer rest (3-5 min). Best for powerlifters and strength athletes. HYPERTROPHY (6-12 reps): Optimal for muscle growth through mechanical tension and metabolic stress. Use 70-85% of 1RM. Moderate rest (60-90s). Best for bodybuilders and physique goals. ENDURANCE (15+ reps): Improves muscular endurance and work capacity. Use 40-60% of 1RM. Short rest (30-60s). Best for endurance athletes. REALITY: All rep ranges build muscle if taken close to failure. Variety is key—periodize training to include strength, hypertrophy, and endurance phases.',
  },
  {
    id: 'compound-isolation',
    title: 'Compound vs Isolation Exercises',
    emoji: '🏋️',
    summary: 'Both have important roles in a complete training program.',
    details: 'COMPOUND EXERCISES: Multi-joint movements that work multiple muscle groups (squats, deadlifts, bench press, rows, overhead press). Benefits: Greater total muscle activation, higher calorie burn, improved functional strength, better for building overall mass, more efficient use of time. Should form 70-80% of your training volume. ISOLATION EXERCISES: Single-joint movements targeting specific muscles (bicep curls, leg extensions, lateral raises, tricep pushdowns). Benefits: Address weak points, improve muscle symmetry, lower injury risk when nursing injuries, allow targeted hypertrophy, and can add volume without excessive systemic fatigue. Best practice: Start workouts with heavy compounds when fresh, finish with isolation work for targeted growth.',
  },
  {
    id: 'training-volume',
    title: 'Training Volume: How Much is Enough?',
    emoji: '📊',
    summary: 'Finding your optimal volume is key to maximizing gains.',
    details: 'Training volume = Sets × Reps × Weight. Current research suggests optimal weekly volume per muscle group: MAINTENANCE: 4-6 working sets. GROWTH: 10-20 working sets. Most respond best to 12-18 sets. Start lower if new to high volume. Volume landmarks: MV (Maintenance Volume) = minimum to maintain muscle. MEV (Minimum Effective Volume) = minimum to grow. MAV (Maximum Adaptive Volume) = sweet spot for best gains. MRV (Maximum Recoverable Volume) = upper limit before recovery fails. These are individual—track your response. Signs of excessive volume: persistent fatigue, declining performance, mood changes, elevated resting HR, poor sleep. Progressive volume overload works: gradually add sets over weeks/months until approaching MRV, then deload.',
  },
  {
    id: 'deload',
    title: 'Deload Weeks: Why Less is Sometimes More',
    emoji: '🔄',
    summary: 'Strategic recovery periods prevent burnout and optimize long-term progress.',
    details: 'A deload is a planned reduction in training stress to allow full recovery. Fatigue accumulates from intense training faster than you can recover week-to-week. Deloads dissipate accumulated fatigue while maintaining fitness adaptations. When to deload: Every 4-8 weeks of hard training, when performance plateaus or declines, if feeling persistently fatigued, or experiencing joint pain. How to deload: Reduce volume by 40-60% (fewer sets), reduce intensity by 10-20% (lighter weights), maintain frequency (still train all days), or take a full week off if needed. Benefits: Complete recovery, joint and tendon healing, mental break, sensitization to training stimulus (you\'ll respond better when returning to normal training). You won\'t lose gains in one week—returning refreshed leads to better long-term progress.',
  },
];

export default function TrainingFactsScreen() {
  const insets = useSafeAreaInsets();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Training Facts',
          headerShown: true,
          headerStyle: { backgroundColor: '#8B5CF6' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' as const },
          headerBackTitle: 'Back',
        }} 
      />

      <LinearGradient
        colors={['#8B5CF6', '#6366F1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <BookOpen size={32} color="#FFFFFF" />
        <Text style={styles.headerTitle}>Training Facts</Text>
        <Text style={styles.headerSubtitle}>Science-backed fitness knowledge</Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {TRAINING_FACTS.map((fact) => {
          const isExpanded = expandedId === fact.id;
          return (
            <TouchableOpacity
              key={fact.id}
              style={styles.factCard}
              onPress={() => toggleExpand(fact.id)}
              activeOpacity={0.7}
            >
              <View style={styles.factHeader}>
                <Text style={styles.factEmoji}>{fact.emoji}</Text>
                <View style={styles.factTitleContainer}>
                  <Text style={styles.factTitle}>{fact.title}</Text>
                  <Text style={styles.factSummary}>{fact.summary}</Text>
                </View>
                {isExpanded ? (
                  <ChevronUp size={24} color="#8B5CF6" />
                ) : (
                  <ChevronDown size={24} color="#9CA3AF" />
                )}
              </View>

              {isExpanded && (
                <View style={styles.factDetails}>
                  <Text style={styles.factDetailsText}>{fact.details}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💡 These facts are scientifically backed and designed to help you train smarter, not just harder.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingBottom: 30,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginTop: 12,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E0E7FF',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  factCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  factEmoji: {
    fontSize: 32,
    marginTop: 4,
  },
  factTitleContainer: {
    flex: 1,
  },
  factTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 6,
  },
  factSummary: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  factDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  factDetailsText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
  },
  footer: {
    marginTop: 16,
    marginBottom: 32,
    padding: 20,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  footerText: {
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 22,
    textAlign: 'center',
  },
});
