import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { format } from 'date-fns';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';
import { useMoodStore, useAuthStore, useJournalStore } from '@/stores';
import { db } from '@/services/supabase';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MOOD_EMOJI = ['', '😔', '😕', '😐', '🙂', '😄'];
const MOOD_COLORS = [
  '',
  Colors.mood.awful,
  Colors.mood.low,
  Colors.mood.okay,
  Colors.mood.good,
  Colors.mood.great,
];

export default function HomeScreen() {
  const { user, profile } = useAuthStore();
  const { entries, todaysMood, getAverageMood, getMoodTrend } = useMoodStore();
  const { getStreakDays } = useJournalStore();
  const [refreshing, setRefreshing] = useState(false);

  const greeting = useCallback(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Re-fetch mood data
    setRefreshing(false);
  }, []);

  const trend = getMoodTrend();
  const avg = getAverageMood(7);
  const streak = getStreakDays();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.brand.violet}
        />
      }
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.name}>
            {profile?.full_name?.split(' ')[0] ?? 'Friend'} 👋
          </Text>
        </View>
        <Text style={styles.date}>{format(new Date(), 'EEE, MMM d')}</Text>
      </View>

      {/* ── Today's Mood Card ── */}
      <Pressable
        style={styles.moodCard}
        onPress={() => router.push('/modals/mood-log')}
      >
        <LinearGradient
          colors={
            todaysMood
              ? [`${MOOD_COLORS[todaysMood.mood_level]}22`, Colors.background.card]
              : [Colors.brand.violetDim, Colors.background.card]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.moodCardGradient}
        >
          {todaysMood ? (
            <>
              <Text style={styles.moodEmoji}>{MOOD_EMOJI[todaysMood.mood_level]}</Text>
              <View style={styles.moodInfo}>
                <Text style={styles.moodLabel}>Feeling today</Text>
                <Text style={[styles.moodValue, { color: MOOD_COLORS[todaysMood.mood_level] }]}>
                  {['', 'Awful', 'Low', 'Okay', 'Good', 'Great'][todaysMood.mood_level]}
                </Text>
                {todaysMood.ai_insight && (
                  <Text style={styles.moodInsight} numberOfLines={2}>
                    {todaysMood.ai_insight}
                  </Text>
                )}
              </View>
            </>
          ) : (
            <>
              <Text style={styles.moodEmoji}>✨</Text>
              <View style={styles.moodInfo}>
                <Text style={styles.moodLabel}>How are you feeling?</Text>
                <Text style={styles.moodCTA}>Log today's mood →</Text>
              </View>
            </>
          )}
        </LinearGradient>
      </Pressable>

      {/* ── Stats Row ── */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>Day streak 🔥</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{avg > 0 ? avg.toFixed(1) : '—'}</Text>
          <Text style={styles.statLabel}>Avg mood (7d)</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {trend === 'improving' ? '↑' : trend === 'declining' ? '↓' : '→'}
          </Text>
          <Text style={styles.statLabel}>
            {trend === 'improving'
              ? 'Rising'
              : trend === 'declining'
              ? 'Dipping'
              : 'Steady'}
          </Text>
        </View>
      </View>

      {/* ── Quick Actions ── */}
      <Text style={styles.sectionTitle}>Quick actions</Text>
      <View style={styles.actionsGrid}>
        <Pressable
          style={[styles.actionCard, styles.actionPrimary]}
          onPress={() => router.push('/modals/journal-write')}
        >
          <Text style={styles.actionIcon}>📝</Text>
          <Text style={styles.actionTitle}>Write in journal</Text>
          <Text style={styles.actionDesc}>Reflect on your day</Text>
        </Pressable>

        <Pressable
          style={styles.actionCard}
          onPress={() => router.push('/modals/mira-chat')}
        >
          <Text style={styles.actionIcon}>🤖</Text>
          <Text style={styles.actionTitle}>Chat with Mira</Text>
          <Text style={styles.actionDesc}>Your AI companion</Text>
        </Pressable>

        <Pressable
          style={styles.actionCard}
          onPress={() => router.push('/(tabs)/insights')}
        >
          <Text style={styles.actionIcon}>📊</Text>
          <Text style={styles.actionTitle}>View insights</Text>
          <Text style={styles.actionDesc}>Your patterns</Text>
        </Pressable>

        <Pressable style={styles.actionCard}>
          <Text style={styles.actionIcon}>🧘</Text>
          <Text style={styles.actionTitle}>Breathe</Text>
          <Text style={styles.actionDesc}>2-min exercise</Text>
        </Pressable>
      </View>

      {/* ── Recent Moods ── */}
      {entries.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>This week</Text>
          <View style={styles.weekRow}>
            {entries.slice(0, 7).reverse().map((entry, i) => (
              <View key={entry.id} style={styles.dayDot}>
                <View
                  style={[
                    styles.dotCircle,
                    { backgroundColor: MOOD_COLORS[entry.mood_level] },
                  ]}
                />
                <Text style={styles.dayLabel}>
                  {format(new Date(entry.created_at), 'EEE')[0]}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.secondary,
  },
  name: {
    fontFamily: Typography.display.fontFamily,
    fontSize: Typography.display.sizes.md,
    color: Colors.text.primary,
    marginTop: 2,
  },
  date: {
    fontFamily: Typography.mono.fontFamily,
    fontSize: Typography.mono.sizes.sm,
    color: Colors.text.muted,
    marginTop: 6,
  },
  moodCard: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  moodCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    borderRadius: Radius.xl,
  },
  moodEmoji: { fontSize: 48 },
  moodInfo: { flex: 1 },
  moodLabel: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.secondary,
  },
  moodValue: {
    fontFamily: Typography.display.fontFamily,
    fontSize: 24,
    marginTop: 2,
  },
  moodInsight: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.xs,
    color: Colors.text.secondary,
    marginTop: 4,
    lineHeight: 18,
  },
  moodCTA: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.md,
    color: Colors.brand.violetLight,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  statValue: {
    fontFamily: Typography.display.fontFamily,
    fontSize: 24,
    color: Colors.brand.violetLight,
  },
  statLabel: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  actionCard: {
    width: (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.sm) / 2,
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  actionPrimary: {
    backgroundColor: Colors.brand.violetDim,
    borderColor: Colors.brand.violet + '44',
  },
  actionIcon: { fontSize: 28, marginBottom: Spacing.sm },
  actionTitle: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.primary,
  },
  actionDesc: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.xs,
    color: Colors.text.muted,
    marginTop: 2,
  },
  weekRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  dayDot: { alignItems: 'center', gap: 4 },
  dotCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dayLabel: {
    fontFamily: Typography.mono.fontFamily,
    fontSize: 10,
    color: Colors.text.muted,
  },
});
