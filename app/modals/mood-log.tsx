import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, Spacing, Radius, Shadow } from '@/constants/theme';
import { useMoodStore, useAuthStore } from '@/stores';
import { aiService } from '@/services/ai';
import { db } from '@/services/supabase';
import type { MoodLevel } from '@/constants/theme';

const MOODS: { level: MoodLevel; emoji: string; label: string; color: string }[] = [
  { level: 1, emoji: '😔', label: 'Awful', color: Colors.mood.awful },
  { level: 2, emoji: '😕', label: 'Low', color: Colors.mood.low },
  { level: 3, emoji: '😐', label: 'Okay', color: Colors.mood.okay },
  { level: 4, emoji: '🙂', label: 'Good', color: Colors.mood.good },
  { level: 5, emoji: '😄', label: 'Great', color: Colors.mood.great },
];

const QUICK_TAGS = [
  'work', 'family', 'health', 'sleep', 'exercise',
  'social', 'creative', 'finance', 'gratitude', 'stress',
];

export default function MoodLogModal() {
  const { user } = useAuthStore();
  const { addEntry, entries } = useMoodStore();
  const [selected, setSelected] = useState<MoodLevel | null>(null);
  const [note, setNote] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<{
    summary: string;
    affirmation: string;
    suggestion: string;
  } | null>(null);

  const handleMoodSelect = (level: MoodLevel) => {
    setSelected(level);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    Haptics.selectionAsync();
  };

  const handleSubmit = async () => {
    if (!selected || !user) return;
    setLoading(true);

    try {
      const recentLevels = entries.slice(0, 6).map((e) => e.mood_level);
      const aiInsight = await aiService.getMoodInsight(selected, note, recentLevels);

      const entry = await db.moodEntries.create({
        user_id: user.id,
        mood_level: selected,
        note: note || undefined,
        tags: tags.length ? tags : undefined,
        ai_insight: aiInsight.summary,
      });

      addEntry(entry);
      setInsight(aiInsight);
    } catch (error) {
      console.error('Failed to log mood:', error);
    } finally {
      setLoading(false);
    }
  };

  if (insight) {
    return (
      <View style={styles.container}>
        <View style={styles.insightContainer}>
          <Text style={styles.insightEmoji}>
            {MOODS.find((m) => m.level === selected)?.emoji}
          </Text>
          <Text style={styles.insightSummary}>{insight.summary}</Text>
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>✨ Affirmation</Text>
            <Text style={styles.insightText}>{insight.affirmation}</Text>
          </View>
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>💡 Try this</Text>
            <Text style={styles.insightText}>{insight.suggestion}</Text>
          </View>
          <Pressable style={styles.doneButton} onPress={() => router.back()}>
            <Text style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Handle bar */}
        <View style={styles.handle} />

        <Text style={styles.title}>How are you feeling?</Text>
        <Text style={styles.subtitle}>
          Be honest — this is just for you.
        </Text>

        {/* Mood Selector */}
        <View style={styles.moodRow}>
          {MOODS.map((mood) => (
            <Pressable
              key={mood.level}
              style={[
                styles.moodButton,
                selected === mood.level && {
                  backgroundColor: `${mood.color}22`,
                  borderColor: mood.color,
                },
              ]}
              onPress={() => handleMoodSelect(mood.level)}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              <Text
                style={[
                  styles.moodLabel,
                  selected === mood.level && { color: mood.color },
                ]}
              >
                {mood.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Note */}
        <TextInput
          style={styles.noteInput}
          placeholder="What's on your mind? (optional)"
          placeholderTextColor={Colors.text.muted}
          multiline
          value={note}
          onChangeText={setNote}
          maxLength={500}
        />

        {/* Quick Tags */}
        <Text style={styles.tagsTitle}>Add tags</Text>
        <View style={styles.tagsRow}>
          {QUICK_TAGS.map((tag) => (
            <Pressable
              key={tag}
              style={[styles.tag, tags.includes(tag) && styles.tagActive]}
              onPress={() => toggleTag(tag)}
            >
              <Text
                style={[
                  styles.tagText,
                  tags.includes(tag) && styles.tagTextActive,
                ]}
              >
                {tag}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Submit */}
        <Pressable
          style={[styles.submitButton, !selected && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={!selected || loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.text.inverse} />
          ) : (
            <Text style={styles.submitText}>Save & get insight ✨</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  content: {
    padding: Spacing.lg,
    paddingTop: Spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border.default,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontFamily: Typography.display.fontFamily,
    fontSize: Typography.display.sizes.md,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xl,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  moodButton: {
    width: 60,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border.subtle,
    gap: 6,
  },
  moodEmoji: { fontSize: 28 },
  moodLabel: {
    fontFamily: Typography.body.fontFamily,
    fontSize: 10,
    color: Colors.text.muted,
  },
  noteInput: {
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.primary,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    marginBottom: Spacing.lg,
  },
  tagsTitle: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  tag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.background.card,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  tagActive: {
    backgroundColor: Colors.brand.violetDim,
    borderColor: Colors.brand.violet,
  },
  tagText: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.sm,
    color: Colors.text.secondary,
  },
  tagTextActive: {
    color: Colors.brand.violetLight,
  },
  submitButton: {
    backgroundColor: Colors.brand.violet,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadow.glow,
  },
  submitDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
  },
  submitText: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.inverse,
  },
  // Insight screen
  insightContainer: {
    flex: 1,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightEmoji: { fontSize: 80, marginBottom: Spacing.lg },
  insightSummary: {
    fontFamily: Typography.display.fontFamily,
    fontSize: Typography.display.sizes.md,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 36,
  },
  insightCard: {
    width: '100%',
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  insightLabel: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.sm,
    color: Colors.brand.violetLight,
    marginBottom: Spacing.xs,
  },
  insightText: {
    fontFamily: Typography.body.fontFamily,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.primary,
    lineHeight: 24,
  },
  doneButton: {
    backgroundColor: Colors.brand.violet,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    marginTop: Spacing.lg,
    ...Shadow.glow,
  },
  doneButtonText: {
    fontFamily: Typography.body.bold,
    fontSize: Typography.body.sizes.md,
    color: Colors.text.inverse,
  },
});
