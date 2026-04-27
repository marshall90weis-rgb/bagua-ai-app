import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { QuestionCategory, QuestionTemplate } from '../types';

const GOLD = '#C9A84C';

const CATEGORIES: QuestionTemplate[] = [
  {
    category: 'career',
    emoji: '💼',
    label: 'Career & Work',
    examples: [
      'Should I take the new job offer?',
      'How can I grow in my current role?',
      'Is it time to start my own venture?',
    ],
  },
  {
    category: 'love',
    emoji: '💕',
    label: 'Love & Relationships',
    examples: [
      'Where is my relationship heading?',
      'How can I open myself to love?',
      'What does this connection mean for me?',
    ],
  },
  {
    category: 'growth',
    emoji: '🌱',
    label: 'Personal Growth',
    examples: [
      'What should I focus on right now?',
      'How do I overcome this obstacle?',
      'What is my next step in life?',
    ],
  },
  {
    category: 'creativity',
    emoji: '🎨',
    label: 'Creativity & Projects',
    examples: [
      'Is this creative direction right?',
      'How do I bring my vision to life?',
      'Should I share my work with the world?',
    ],
  },
  {
    category: 'health',
    emoji: '🧘',
    label: 'Health & Wellbeing',
    examples: [
      'How can I find more balance?',
      'What does my body need right now?',
      'How do I restore my energy?',
    ],
  },
  {
    category: 'decision',
    emoji: '⚡',
    label: 'Life Decisions',
    examples: [
      'Is now the right time to move?',
      'Should I stay or should I go?',
      'Which path will bring more peace?',
    ],
  },
];

interface QuestionGuideProps {
  onSelectCategory: (category: QuestionCategory) => void;
  visible: boolean;
}

export function QuestionGuide({ onSelectCategory, visible }: QuestionGuideProps) {
  if (!visible) return null;

  const handlePress = (category: QuestionCategory, label: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectCategory(category);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading} accessibilityRole="header">
        What's on your mind?
      </Text>
      <Text style={styles.subheading}>
        Choose a focus area — the oracle works best with a clear intention
      </Text>
      <View style={styles.grid} accessibilityRole="list">
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.category}
            style={styles.categoryCard}
            onPress={() => handlePress(cat.category, cat.label)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`${cat.label} — tap to start a ${cat.category} reading`}
            accessibilityHint={`Example: ${cat.examples[0]}`}
          >
            <Text style={styles.emoji} accessibilityElementsHidden>
              {cat.emoji}
            </Text>
            <Text style={styles.label}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function getExampleForCategory(category: QuestionCategory): string {
  const cat = CATEGORIES.find((c) => c.category === category);
  if (!cat) return '';
  return cat.examples[Math.floor(Math.random() * cat.examples.length)];
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  heading: {
    fontSize: 16,
    color: GOLD,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 1,
  },
  subheading: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    marginBottom: 14,
    lineHeight: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  categoryCard: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    minHeight: 44,
  },
  emoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    color: '#a89880',
    textAlign: 'center',
    lineHeight: 14,
    letterSpacing: 0.5,
  },
});
