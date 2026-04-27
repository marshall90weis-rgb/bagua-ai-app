import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { DailyQuote } from '../types';

interface DailyQuoteBannerProps {
  quote: DailyQuote;
}

export function DailyQuoteBanner({ quote }: DailyQuoteBannerProps) {
  return (
    <View
      style={styles.container}
      accessibilityLabel={`Daily wisdom: "${quote.translation}" — ${quote.source}`}
      accessibilityRole="text"
    >
      <Text style={styles.icon} accessibilityElementsHidden>
        ☯
      </Text>
      <View style={styles.content}>
        <Text style={styles.quote}>{quote.translation}</Text>
        <Text style={styles.source}>— {quote.source}</Text>
        <Text style={styles.original}>{quote.content}</Text>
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
  quote: {
    fontSize: 15,
    color: '#E8C97A',
    fontWeight: '600',
    lineHeight: 24,
    marginBottom: 4,
  },
  source: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
    letterSpacing: 1,
  },
  original: {
    fontSize: 11,
    color: 'rgba(201,168,76,0.4)',
    fontStyle: 'italic',
    lineHeight: 16,
  },
});
