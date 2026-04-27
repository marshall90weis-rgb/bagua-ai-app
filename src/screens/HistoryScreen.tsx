import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import type { ReadingHistoryItem, QuestionCategory } from '../types';
import { getReadingHistory, updateReflection, deleteReading } from '../lib/storage';
import { HEXAGRAMS } from '../lib/hexagramData';
import { useFocusEffect } from '@react-navigation/native';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

const CATEGORIES: Array<{ key: QuestionCategory | 'all'; label: string; emoji: string }> = [
  { key: 'all', label: 'All', emoji: '✦' },
  { key: 'career', label: 'Career', emoji: '💼' },
  { key: 'love', label: 'Love', emoji: '❤️' },
  { key: 'growth', label: 'Growth', emoji: '🌱' },
  { key: 'creativity', label: 'Creativity', emoji: '✨' },
  { key: 'health', label: 'Health', emoji: '🌿' },
  { key: 'decision', label: 'Decision', emoji: '⚖️' },
];

function computeStats(history: ReadingHistoryItem[]) {
  const total = history.length;
  if (total === 0) return null;

  // Most frequent category
  const catCount: Record<string, number> = {};
  for (const item of history) {
    if (item.category) {
      catCount[item.category] = (catCount[item.category] ?? 0) + 1;
    }
  }
  const topCategory = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0];

  // Most seen hexagram
  const hexCount: Record<number, number> = {};
  for (const item of history) {
    hexCount[item.primaryHexagramId] = (hexCount[item.primaryHexagramId] ?? 0) + 1;
  }
  const topHexEntry = Object.entries(hexCount).sort((a, b) => b[1] - a[1])[0];
  const topHex = topHexEntry
    ? HEXAGRAMS.find((h) => h.id === Number(topHexEntry[0]))
    : null;

  const withReflections = history.filter((h) => h.reflection).length;

  return { total, topCategory, topHex, topHexCount: topHexEntry ? Number(topHexEntry[1]) : 0, withReflections };
}

export function HistoryScreen() {
  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reflection, setReflection] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<QuestionCategory | 'all'>('all');
  const [showStats, setShowStats] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getReadingHistory().then(setHistory);
    }, [])
  );

  const handleSaveReflection = async (id: string) => {
    await updateReflection(id, reflection);
    setReflection('');
    setEditingId(null);
    getReadingHistory().then(setHistory);
  };

  const handleDelete = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Delete Reading', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteReading(id);
          getReadingHistory().then(setHistory);
        },
      },
    ]);
  };

  const getHexagramSymbol = (id: number) =>
    HEXAGRAMS.find((h) => h.id === id)?.symbol ?? '☯';

  const getHexagramName = (id: number) =>
    HEXAGRAMS.find((h) => h.id === id)?.name_en ?? '';

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const stats = useMemo(() => computeStats(history), [history]);

  const filtered = useMemo(() => {
    let result = history;
    if (activeCategory !== 'all') {
      result = result.filter((h) => h.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (h) =>
          h.question.toLowerCase().includes(q) ||
          h.interpretation.toLowerCase().includes(q) ||
          getHexagramName(h.primaryHexagramId).toLowerCase().includes(q)
      );
    }
    return result;
  }, [history, activeCategory, searchQuery]);

  if (history.length === 0) {
    return (
      <View style={styles.emptyRoot}>
        <Text style={styles.emptyEmoji}>📜</Text>
        <Text style={styles.emptyTitle}>No Readings Yet</Text>
        <Text style={styles.emptyBody}>
          Each reading you cast will be saved here.{'\n'}
          Return to reflect, journal, and discover patterns over time.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Stats Banner */}
      {stats && showStats && (
        <TouchableOpacity
          style={styles.statsBanner}
          onPress={() => setShowStats(false)}
          accessibilityRole="button"
          accessibilityLabel="Tap to hide statistics"
          activeOpacity={0.85}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Readings</Text>
            </View>
            {stats.topCategory && (
              <View style={styles.statItem}>
                <Text style={styles.statValue} numberOfLines={1}>
                  {stats.topCategory[0]}
                </Text>
                <Text style={styles.statLabel}>Top Focus</Text>
              </View>
            )}
            {stats.topHex && (
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.topHex.symbol}</Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                  {stats.topHex.name_en} ×{stats.topHexCount}
                </Text>
              </View>
            )}
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.withReflections}</Text>
              <Text style={styles.statLabel}>Reflections</Text>
            </View>
          </View>
          <Text style={styles.statsDismiss}>Tap to hide</Text>
        </TouchableOpacity>
      )}
      {!showStats && (
        <TouchableOpacity
          style={styles.showStatsBtn}
          onPress={() => setShowStats(true)}
          accessibilityRole="button"
          accessibilityLabel="Show statistics"
        >
          <Text style={styles.showStatsBtnText}>Show Stats</Text>
        </TouchableOpacity>
      )}

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search questions, readings, hexagrams…"
          placeholderTextColor="#444"
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Search your reading history"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            style={styles.clearBtn}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Text style={styles.clearBtnText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.filterChip,
              activeCategory === cat.key && styles.filterChipActive,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setActiveCategory(cat.key);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${cat.label}`}
            accessibilityState={{ selected: activeCategory === cat.key }}
          >
            <Text style={styles.filterChipEmoji}>{cat.emoji}</Text>
            <Text
              style={[
                styles.filterChipText,
                activeCategory === cat.key && styles.filterChipTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results count */}
      {(searchQuery || activeCategory !== 'all') && (
        <Text style={styles.resultCount}>
          {filtered.length} reading{filtered.length !== 1 ? 's' : ''}
        </Text>
      )}

      {filtered.length === 0 ? (
        <View style={styles.emptyFilter}>
          <Text style={styles.emptyFilterText}>No readings match your filter.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const primaryName = getHexagramName(item.primaryHexagramId);
            const resultName = item.resultHexagramId
              ? getHexagramName(item.resultHexagramId)
              : null;

            return (
              <View
                style={styles.card}
                accessibilityLabel={`Reading: ${item.question}, hexagram ${primaryName}, ${formatDate(item.date)}`}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.symbol} accessibilityLabel={primaryName}>
                    {getHexagramSymbol(item.primaryHexagramId)}
                  </Text>
                  <View style={styles.cardMeta}>
                    <Text style={styles.hexName}>{primaryName}</Text>
                    {resultName && (
                      <Text style={styles.changing}>→ {resultName}</Text>
                    )}
                    <View style={styles.metaRow}>
                      {item.category && (
                        <View style={styles.catBadge}>
                          <Text style={styles.catBadgeText}>{item.category}</Text>
                        </View>
                      )}
                      <Text style={styles.date}>{formatDate(item.date)}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDelete(item.id)}
                    style={styles.deleteBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Delete this reading"
                    hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                  >
                    <Text style={styles.deleteText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.question}>"{item.question}"</Text>
                <Text style={styles.interpretation} numberOfLines={4}>
                  {item.interpretation}
                </Text>

                {item.reflection ? (
                  <View style={styles.reflectionBox}>
                    <Text style={styles.reflectionLabel}>Your Reflection</Text>
                    <Text style={styles.reflectionText}>{item.reflection}</Text>
                  </View>
                ) : editingId === item.id ? (
                  <View style={styles.editBox}>
                    <TextInput
                      style={styles.reflectionInput}
                      value={reflection}
                      onChangeText={setReflection}
                      placeholder="How did this oracle manifest in your life?"
                      placeholderTextColor="#555"
                      multiline
                      accessibilityLabel="Enter your reflection on this reading"
                    />
                    <View style={styles.editActions}>
                      <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={() => handleSaveReflection(item.id)}
                        accessibilityRole="button"
                        accessibilityLabel="Save reflection"
                      >
                        <Text style={styles.saveBtnText}>Save</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setEditingId(null)}
                        style={styles.cancelBtn}
                        accessibilityRole="button"
                        accessibilityLabel="Cancel editing reflection"
                      >
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.addReflection}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setEditingId(item.id);
                      setReflection('');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Add a reflection to this reading"
                  >
                    <Text style={styles.addReflectionText}>
                      ✦ Add a reflection...
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  emptyRoot: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
  statsBanner: {
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201,168,76,0.15)',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    letterSpacing: 1,
    textAlign: 'center',
  },
  statsDismiss: {
    fontSize: 10,
    color: '#444',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 2,
  },
  showStatsBtn: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
    marginRight: 8,
  },
  showStatsBtnText: {
    fontSize: 11,
    color: GOLD,
    letterSpacing: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#e0d5b8',
    paddingVertical: 10,
  },
  clearBtn: {
    paddingLeft: 8,
    paddingVertical: 6,
  },
  clearBtnText: {
    fontSize: 13,
    color: '#555',
  },
  filterScroll: {
    maxHeight: 44,
  },
  filterContent: {
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: 'rgba(201,168,76,0.18)',
    borderColor: GOLD,
  },
  filterChipEmoji: {
    fontSize: 13,
  },
  filterChipText: {
    fontSize: 12,
    color: '#888',
  },
  filterChipTextActive: {
    color: GOLD,
    fontWeight: '600',
  },
  resultCount: {
    fontSize: 11,
    color: '#555',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginTop: 4,
    marginBottom: 2,
  },
  emptyFilter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyFilterText: {
    fontSize: 14,
    color: '#555',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  symbol: {
    fontSize: 36,
    color: GOLD,
    marginRight: 12,
  },
  cardMeta: {
    flex: 1,
  },
  hexName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E8C97A',
    marginBottom: 2,
  },
  changing: {
    fontSize: 12,
    color: '#888',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  catBadge: {
    backgroundColor: 'rgba(201,168,76,0.12)',
    paddingVertical: 1,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  catBadgeText: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 1,
  },
  date: {
    fontSize: 11,
    color: '#555',
  },
  deleteBtn: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: 14,
    color: '#555',
  },
  question: {
    fontSize: 14,
    color: '#a89880',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  interpretation: {
    fontSize: 13,
    color: '#d4c9a8',
    lineHeight: 20,
    marginBottom: 12,
  },
  reflectionBox: {
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    padding: 10,
    borderRadius: 4,
  },
  reflectionLabel: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 4,
  },
  reflectionText: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  addReflection: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 8,
    borderStyle: 'dashed',
    minHeight: 44,
    justifyContent: 'center',
  },
  addReflectionText: {
    fontSize: 12,
    color: '#888',
  },
  editBox: {
    gap: 8,
  },
  reflectionInput: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    color: '#e0d5b8',
    minHeight: 60,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    gap: 8,
  },
  saveBtn: {
    backgroundColor: GOLD,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    minHeight: 44,
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0A0A0F',
  },
  cancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 12,
    color: '#555',
  },
});
