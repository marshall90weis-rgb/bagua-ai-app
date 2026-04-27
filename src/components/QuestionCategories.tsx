import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Category {
  label: string;
  icon: string;
  template: string;
}

const CATEGORIES: Category[] = [
  {
    label: 'Career & Work',
    icon: '⬡',
    template: 'I am facing a decision about my career and would like guidance on ',
  },
  {
    label: 'Love & Relationships',
    icon: '◇',
    template: 'I would like insight into my relationship with ',
  },
  {
    label: 'Personal Growth',
    icon: '△',
    template: 'I am working on growing in the area of ',
  },
  {
    label: 'Creativity',
    icon: '✦',
    template: 'I am seeking guidance for my creative work — specifically ',
  },
  {
    label: 'Health & Wellbeing',
    icon: '○',
    template: 'I would like wisdom around my health and wellbeing, particularly ',
  },
  {
    label: 'Life Decisions',
    icon: '◈',
    template: 'I am at a crossroads and need to decide whether to ',
  },
];

interface QuestionCategoriesProps {
  onSelect: (template: string) => void;
}

export function QuestionCategories({ onSelect }: QuestionCategoriesProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>OR CHOOSE A TOPIC TO BEGIN</Text>
      <View style={styles.grid}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.label}
            style={styles.card}
            onPress={() => onSelect(cat.template)}
            activeOpacity={0.75}
          >
            <Text style={styles.icon}>{cat.icon}</Text>
            <Text style={styles.cardLabel}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const GOLD = '#C9A84C';

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  label: {
    fontSize: 9,
    color: '#444',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    width: '48%',
    backgroundColor: 'rgba(201,168,76,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 14,
    color: GOLD,
    width: 18,
    textAlign: 'center',
  },
  cardLabel: {
    fontSize: 12,
    color: '#a89880',
    flex: 1,
  },
});
