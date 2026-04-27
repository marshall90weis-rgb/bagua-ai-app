import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { DailyQuote } from '../types';

interface DailyQuoteBannerProps {
  quote: DailyQuote;
}

export function DailyQuoteBanner({ quote }: DailyQuoteBannerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>☯</Text>
      <View style={styles.content}>
        <Text style={styles.translation}>{quote.translation_en}</Text>
        <Text style={styles.chineseQuote}>「{quote.content}」</Text>
        <Text style={styles.source}>{quote.source_en}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: 20,
    color: '#C9A84C',
    marginRight: 12,
    lineHeight: 28,
  },
  content: {
    flex: 1,
  },
  translation: {
    fontSize: 14,
    color: '#E8C97A',
    fontStyle: 'italic',
    lineHeight: 22,
    marginBottom: 6,
  },
  chineseQuote: {
    fontSize: 12,
    color: '#a89880',
    lineHeight: 20,
    marginBottom: 4,
  },
  source: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 0.5,
  },
});
