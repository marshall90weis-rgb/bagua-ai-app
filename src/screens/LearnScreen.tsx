import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { LearnChapter } from '../types';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

const TRIGRAMS: {
  name: string;
  symbol: string;
  element: string;
  quality: string;
  analogy: string;
}[] = [
  { name: 'Qian / Heaven', symbol: '☰', element: 'Metal',  quality: 'Creative Power',       analogy: 'The Entrepreneur — bold, initiating, visionary' },
  { name: 'Kun / Earth',   symbol: '☷', element: 'Earth',  quality: 'Receptive Devotion',   analogy: 'The Nurturer — supportive, grounded, generous' },
  { name: 'Zhen / Thunder',symbol: '☳', element: 'Wood',   quality: 'Arousing Shock',       analogy: 'The Disruptor — shaking things up, awakening change' },
  { name: 'Kan / Water',   symbol: '☵', element: 'Water',  quality: 'Flowing Depth',        analogy: 'The Strategist — adaptable, deep, persistent' },
  { name: 'Gen / Mountain',symbol: '☶', element: 'Earth',  quality: 'Still Rest',           analogy: 'The Meditator — calm, centered, boundary-aware' },
  { name: 'Xun / Wind',    symbol: '☴', element: 'Wood',   quality: 'Gentle Penetration',   analogy: 'The Influencer — subtle, persuasive, far-reaching' },
  { name: 'Li / Fire',     symbol: '☲', element: 'Fire',   quality: 'Clarity & Light',      analogy: 'The Illuminator — radiant, aware, truth-seeking' },
  { name: 'Dui / Lake',    symbol: '☱', element: 'Metal',  quality: 'Joy & Expression',     analogy: 'The Connector — joyful, open, magnetic' },
];

const CHAPTERS: LearnChapter[] = [
  {
    id: '1',
    title: 'Yin & Yang — The Dance of Opposites',
    duration: '2 min',
    content:
      'Yin and Yang are the fundamental polarity of existence. Yin is receptive, dark, cool, contracting — like the night, the earth, stillness. Yang is active, bright, warm, expanding — like the day, the sky, movement.\n\nThey are not opposites in conflict, but complements in a dance. One cannot exist without the other — there is no day without night, no action without rest.',
    modern_analogy:
      'Think of your breathing: inhale (yang, taking in) and exhale (yin, releasing). Both are essential.' +
      ' Think of work (yang, output) and recovery (yin, input). Burnout comes from too much yang without yin.',
    reflection_question:
      'Where in your life is there too much doing (yang) and not enough being (yin)?',
  },
  {
    id: '2',
    title: 'The Eight Trigrams — Eight Ways of Being',
    duration: '3 min',
    content:
      'The 64 hexagrams of the I Ching are built from only 8 basic trigrams — three-line symbols that represent fundamental forces of nature. Each trigram is a lens through which to see any situation.',
    modern_analogy:
      'The trigrams are like archetypes in personality psychology — you can view any challenge through the lens of "what would the entrepreneur do?" (Qian) or "what would the nurturer do?" (Kun).',
    reflection_question:
      'Which trigram quality do you most need to embody in your current challenge?',
  },
  {
    id: '3',
    title: 'Changing Lines — The Wisdom of Transformation',
    duration: '2 min',
    content:
      'When you cast the coins, some lines are "changing" — they are at their peak and about to transform into their opposite. This is the heart of I Ching wisdom: nothing is fixed, everything is in flow.\n\nA yang line at its peak becomes yin. A yin line at its peak becomes yang. The hexagram you receive is a snapshot of energy in motion, not a fixed destiny.',
    modern_analogy:
      "Like a career peak that signals it's time for a change, or a low point that contains the seed of your next chapter. The changing lines tell you where the energy is most alive.",
    reflection_question: 'What in your life is peaking right now, ready to transform?',
  },
  {
    id: '4',
    title: 'Asking Better Questions',
    duration: '2 min',
    content:
      'The oracle responds to the quality of your question. Avoid yes/no questions. Avoid asking "what will happen?" Instead, ask open questions from a place of genuine curiosity.\n\nGood: "What should I understand about this career transition?"\nBad: "Will I get the job?"\n\nGood: "How can I navigate this relationship challenge?"\nBad: "Does she love me?"',
    modern_analogy:
      "It's like the difference between asking a mentor \"tell me what to do\" vs. \"help me see what I'm missing.\" The oracle works best as a mirror, not a crystal ball.",
    reflection_question:
      'What question have you been asking in a closed, fear-based way that you could reframe as an open inquiry?',
  },
  {
    id: '5',
    title: 'The Oracle in Daily Life',
    duration: '3 min',
    content:
      "You don't need a crisis to consult the I Ching. Many practitioners cast a daily hexagram as a mindfulness practice — not to predict the day, but to set an intention for how to meet it.\n\nThe Ming Dynasty philosopher Wang Yangming taught that knowing and doing are one. The oracle's value is not in the answer it gives, but in how you live it.",
    modern_analogy:
      'Like a daily journaling prompt or a morning meditation — the hexagram becomes a lens you carry through the day, noticing how its wisdom shows up in meetings, conversations, and quiet moments.',
    reflection_question:
      'What if you consulted the oracle not for answers, but for better questions to live into?',
  },
  {
    id: '6',
    title: 'Synchronicity — Meaningful Coincidence',
    duration: '3 min',
    content:
      "Jung coined the term \"synchronicity\" after studying the I Ching. It's the idea that events can be connected by meaning, not by cause and effect. When you cast the coins and receive Hexagram 23 (Splitting Apart) on the same day your relationship ends — that's synchronicity.\n\nThe I Ching doesn't cause events; it reveals the pattern that connects them.",
    modern_analogy:
      "Think of it like the algorithm that serves you exactly the song you needed to hear. The universe has its own version of this — and the I Ching is a technology for tuning into it.",
    reflection_question:
      'Have you ever experienced a coincidence so meaningful it felt like more than chance?',
  },
];

export function LearnScreen() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [tab, setTab] = useState<'trigrams' | 'chapters'>('chapters');
  const [readChapters, setReadChapters] = useState<Set<string>>(new Set());

  const handleTabSwitch = (newTab: 'trigrams' | 'chapters') => {
    if (newTab !== tab) {
      Haptics.selectionAsync();
      setTab(newTab);
    }
  };

  const handleChapterToggle = (id: string) => {
    const isOpening = expandedId !== id;
    Haptics.impactAsync(
      isOpening ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft
    );
    setExpandedId(isOpening ? id : null);
    if (isOpening) {
      setReadChapters((prev) => new Set(prev).add(id));
    }
  };

  const readCount = readChapters.size;
  const totalChapters = CHAPTERS.length;

  return (
    <View style={styles.root}>
      {/* Tabs */}
      <View style={styles.tabRow} accessibilityRole="tablist">
        <TouchableOpacity
          style={[styles.tab, tab === 'chapters' && styles.tabActive]}
          onPress={() => handleTabSwitch('chapters')}
          accessibilityRole="tab"
          accessibilityLabel="Mini Course tab"
          accessibilityState={{ selected: tab === 'chapters' }}
        >
          <Text style={[styles.tabText, tab === 'chapters' && styles.tabTextActive]}>
            Mini Course
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'trigrams' && styles.tabActive]}
          onPress={() => handleTabSwitch('trigrams')}
          accessibilityRole="tab"
          accessibilityLabel="Eight Trigrams reference tab"
          accessibilityState={{ selected: tab === 'trigrams' }}
        >
          <Text style={[styles.tabText, tab === 'trigrams' && styles.tabTextActive]}>
            Eight Trigrams
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'chapters' ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            7-Day I Ching Primer
          </Text>
          <Text style={styles.sectionSubtitle}>3 minutes a day to deepen your practice</Text>

          {/* Progress indicator */}
          {readCount > 0 && (
            <View style={styles.progressRow} accessibilityLabel={`${readCount} of ${totalChapters} chapters read`}>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${(readCount / totalChapters) * 100}%` }]}
                />
              </View>
              <Text style={styles.progressText}>
                {readCount}/{totalChapters} read
              </Text>
            </View>
          )}

          {CHAPTERS.map((ch) => {
            const isExpanded = expandedId === ch.id;
            const isRead = readChapters.has(ch.id);
            return (
              <TouchableOpacity
                key={ch.id}
                style={[styles.chapterCard, isRead && styles.chapterCardRead]}
                onPress={() => handleChapterToggle(ch.id)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Chapter ${ch.id}: ${ch.title}. ${ch.duration}.${isRead ? ' Read.' : ''}`}
                accessibilityState={{ expanded: isExpanded }}
                accessibilityHint={isExpanded ? 'Tap to collapse' : 'Tap to expand this chapter'}
              >
                <View style={styles.chapterHeader}>
                  <View style={[styles.chapterNumber, isRead && styles.chapterNumberRead]}>
                    <Text style={styles.chapterNumberText}>{isRead ? '✓' : ch.id}</Text>
                  </View>
                  <View style={styles.chapterInfo}>
                    <Text style={styles.chapterTitle}>{ch.title}</Text>
                    <Text style={styles.chapterDuration}>{ch.duration}</Text>
                  </View>
                  <Text style={styles.expandIcon}>{isExpanded ? '▾' : '▸'}</Text>
                </View>

                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <Text style={styles.contentText}>{ch.content}</Text>
                    <View style={styles.analogyBox}>
                      <Text style={styles.analogyLabel}>Modern Lens</Text>
                      <Text style={styles.analogyText}>{ch.modern_analogy}</Text>
                    </View>
                    <View style={styles.reflectionBox}>
                      <Text style={styles.reflectionLabel}>Reflection</Text>
                      <Text style={styles.reflectionText}>{ch.reflection_question}</Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            The Eight Trigrams
          </Text>
          <Text style={styles.sectionSubtitle}>Building blocks of the 64 hexagrams</Text>

          <View style={styles.trigramGrid}>
            {TRIGRAMS.map((t) => (
              <View
                key={t.name}
                style={styles.trigramCard}
                accessibilityLabel={`${t.name}. Element: ${t.element}. Quality: ${t.quality}. ${t.analogy}`}
              >
                <Text style={styles.trigramSymbol} accessibilityElementsHidden>
                  {t.symbol}
                </Text>
                <Text style={styles.trigramName}>{t.name}</Text>
                <Text style={styles.trigramElement}>{t.element}</Text>
                <Text style={styles.trigramQuality}>{t.quality}</Text>
                <View style={styles.trigramDivider} />
                <Text style={styles.trigramAnalogy}>{t.analogy}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: 'rgba(201,168,76,0.15)',
  },
  tabText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  tabTextActive: {
    color: GOLD,
  },
  scroll: {
    flex: 1,
  },
  list: {
    padding: 16,
    paddingBottom: 40,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '300',
    color: '#E8C97A',
    textAlign: 'center',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GOLD,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 11,
    color: '#888',
    minWidth: 48,
    textAlign: 'right',
  },
  chapterCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 14,
  },
  chapterCardRead: {
    borderColor: 'rgba(201,168,76,0.28)',
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chapterNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(201,168,76,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumberRead: {
    backgroundColor: 'rgba(201,168,76,0.3)',
  },
  chapterNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: GOLD,
  },
  chapterInfo: {
    flex: 1,
  },
  chapterTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#d4c9a8',
    marginBottom: 2,
  },
  chapterDuration: {
    fontSize: 11,
    color: '#555',
  },
  expandIcon: {
    fontSize: 14,
    color: GOLD,
  },
  expandedContent: {
    marginTop: 14,
    gap: 12,
  },
  contentText: {
    fontSize: 14,
    color: '#d4c9a8',
    lineHeight: 22,
  },
  analogyBox: {
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    padding: 10,
    borderRadius: 4,
  },
  analogyLabel: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 4,
  },
  analogyText: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
  },
  reflectionBox: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: 10,
    borderRadius: 4,
  },
  reflectionLabel: {
    fontSize: 10,
    color: '#888',
    letterSpacing: 2,
    marginBottom: 4,
  },
  reflectionText: {
    fontSize: 13,
    color: '#E8C97A',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  trigramGrid: {
    gap: 10,
  },
  trigramCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  trigramSymbol: {
    fontSize: 48,
    color: GOLD,
    marginBottom: 8,
  },
  trigramName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E8C97A',
    marginBottom: 2,
  },
  trigramElement: {
    fontSize: 11,
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 2,
  },
  trigramQuality: {
    fontSize: 12,
    color: '#888',
    letterSpacing: 1,
    marginBottom: 8,
  },
  trigramDivider: {
    width: 30,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.3)',
    marginBottom: 8,
  },
  trigramAnalogy: {
    fontSize: 12,
    color: '#a89880',
    textAlign: 'center',
    lineHeight: 18,
  },
});
