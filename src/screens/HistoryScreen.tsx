import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { SavedReading } from '../types';
import { getAllReadings, updateReflection, deleteReading, getMostFrequentHexagram } from '../lib/storage';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0a0a0f';
const CARD_BG = 'rgba(201,168,76,0.05)';
const DIM = '#555';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ─── Reading card (collapsible) ───────────────────────────────────────────────

function ReadingCard({ reading, onReflectionSave, onDelete }: {
  reading: SavedReading;
  onReflectionSave: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [reflectionText, setReflectionText] = useState(reading.reflection);
  const [saved, setSaved] = useState(false);

  const handleSave = useCallback(() => {
    onReflectionSave(reading.id, reflectionText);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [reading.id, reflectionText, onReflectionSave]);

  const confirmDelete = useCallback(() => {
    Alert.alert(
      'Delete reading?',
      'This reading and its reflection will be permanently removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(reading.id) },
      ]
    );
  }, [reading.id, onDelete]);

  return (
    <View style={styles.readingCard}>
      <TouchableOpacity style={styles.cardHeader} onPress={() => setExpanded((e) => !e)}>
        <Text style={styles.cardSymbol}>{reading.hexagramSymbol}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardName}>{reading.hexagramName}</Text>
          <Text style={styles.cardDate}>{formatDate(reading.date)}</Text>
          <Text style={styles.cardQuestion} numberOfLines={1}>
            "{reading.question}"
          </Text>
        </View>
        <View style={styles.cardRight}>
          {reading.reflection ? (
            <Text style={styles.reflectedDot}>✦</Text>
          ) : (
            <Text style={styles.unreflectedDot}>○</Text>
          )}
          <Text style={styles.expandChevron}>{expanded ? '▲' : '▼'}</Text>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.cardBody}>
          {/* Full question */}
          <Text style={styles.bodyLabel}>YOUR QUESTION</Text>
          <Text style={styles.bodyQuestion}>"{reading.question}"</Text>

          {/* Result hexagram if present */}
          {reading.resultHexagramName && (
            <Text style={styles.bodyTransform}>
              → Transformed into: {reading.resultHexagramName}
            </Text>
          )}

          {/* AI interpretation */}
          <Text style={styles.bodyLabel}>THE ORACLE SPOKE</Text>
          <Text style={styles.bodyInterpretation}>{reading.interpretation}</Text>

          {/* Reflection */}
          <Text style={styles.bodyLabel}>HOW DID IT MANIFEST?</Text>
          <Text style={styles.reflectionPrompt}>
            Looking back, how did this wisdom show up in your life?
          </Text>
          <TextInput
            style={styles.reflectionInput}
            value={reflectionText}
            onChangeText={setReflectionText}
            placeholder="Write your reflection…"
            placeholderTextColor="#333"
            multiline
            maxLength={500}
          />
          <View style={styles.reflectionActions}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>{saved ? 'Saved ✓' : 'Save Reflection'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={confirmDelete}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
          {reading.reflectionDate && (
            <Text style={styles.reflectionDate}>
              Reflected on {formatDate(reading.reflectionDate)}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function HistoryScreen() {
  const [readings, setReadings] = useState<SavedReading[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReadings = useCallback(async () => {
    const all = await getAllReadings();
    setReadings(all);
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadReadings(); }, [loadReadings]));

  const handleReflectionSave = useCallback(async (id: string, text: string) => {
    await updateReflection(id, text);
    setReadings((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, reflection: text, reflectionDate: new Date().toISOString() } : r
      )
    );
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    await deleteReading(id);
    setReadings((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const monthlyInsight = getMostFrequentHexagram(readings);

  const thisMonthCount = readings.filter((r) => {
    const d = new Date(r.date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  if (loading) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading your journal…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Journal</Text>
          <Text style={styles.pageSubtitle}>Your oracle readings & reflections</Text>
        </View>

        {/* Monthly insight */}
        {monthlyInsight && thisMonthCount > 1 && (
          <View style={styles.insightCard}>
            <Text style={styles.insightLabel}>THIS MONTH'S PATTERN</Text>
            <View style={styles.insightRow}>
              <Text style={styles.insightSymbol}>{monthlyInsight.hexagramSymbol}</Text>
              <View>
                <Text style={styles.insightName}>{monthlyInsight.hexagramName}</Text>
                <Text style={styles.insightCount}>
                  appeared {monthlyInsight.count} time{monthlyInsight.count !== 1 ? 's' : ''} · {thisMonthCount} readings this month
                </Text>
                <Text style={styles.insightNote}>
                  The oracle returns to the same hexagram when a theme needs your attention.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Reading list */}
        {readings.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptySymbol}>☯</Text>
            <Text style={styles.emptyTitle}>Your journal is empty</Text>
            <Text style={styles.emptyText}>
              Ask the oracle a question in the Oracle tab. Your readings will be saved here for reflection.
            </Text>
          </View>
        ) : (
          readings.map((r) => (
            <ReadingCard
              key={r.id}
              reading={r}
              onReflectionSave={handleReflectionSave}
              onDelete={handleDelete}
            />
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  container: { paddingTop: 8, paddingHorizontal: 16, paddingBottom: 40 },
  loading: { flex: 1, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: DIM, fontSize: 13, letterSpacing: 2 },

  pageHeader: { marginBottom: 20 },
  pageTitle: { fontSize: 28, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 2 },
  pageSubtitle: { fontSize: 12, color: DIM, marginTop: 4, letterSpacing: 0.5 },

  insightCard: {
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  insightLabel: { fontSize: 9, color: '#444', letterSpacing: 3, marginBottom: 12 },
  insightRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  insightSymbol: { fontSize: 42, color: GOLD, lineHeight: 48 },
  insightName: { fontSize: 16, color: LIGHT_GOLD, fontWeight: '500', marginBottom: 4 },
  insightCount: { fontSize: 11, color: DIM, marginBottom: 6 },
  insightNote: { fontSize: 12, color: '#666', lineHeight: 18, fontStyle: 'italic' },

  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptySymbol: { fontSize: 48, color: '#2a2a2a', marginBottom: 16 },
  emptyTitle: { fontSize: 18, color: '#444', marginBottom: 10 },
  emptyText: { fontSize: 13, color: '#333', textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },

  readingCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  cardSymbol: { fontSize: 32, color: GOLD, width: 40, textAlign: 'center' },
  cardMeta: { flex: 1 },
  cardName: { fontSize: 14, color: LIGHT_GOLD, fontWeight: '500', marginBottom: 2 },
  cardDate: { fontSize: 10, color: DIM, marginBottom: 4 },
  cardQuestion: { fontSize: 12, color: '#777', fontStyle: 'italic' },
  cardRight: { alignItems: 'center', gap: 6 },
  reflectedDot: { fontSize: 12, color: GOLD },
  unreflectedDot: { fontSize: 12, color: '#2a2a2a' },
  expandChevron: { fontSize: 10, color: DIM },

  cardBody: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.08)',
    padding: 16,
  },
  bodyLabel: { fontSize: 9, color: '#444', letterSpacing: 2.5, marginBottom: 8, marginTop: 4 },
  bodyQuestion: { fontSize: 14, color: '#c8bc9e', fontStyle: 'italic', marginBottom: 14, lineHeight: 22 },
  bodyTransform: { fontSize: 12, color: DIM, marginBottom: 14, fontStyle: 'italic' },
  bodyInterpretation: { fontSize: 13, color: '#a89880', lineHeight: 22, marginBottom: 18 },

  reflectionPrompt: { fontSize: 12, color: DIM, fontStyle: 'italic', marginBottom: 10 },
  reflectionInput: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    color: '#d4c9a8',
    minHeight: 80,
    textAlignVertical: 'top',
    lineHeight: 20,
    marginBottom: 10,
  },
  reflectionActions: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  saveButton: {
    flex: 1,
    backgroundColor: GOLD,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  saveButtonText: { fontSize: 13, fontWeight: '700', color: '#0a0a0f' },
  deleteButton: {
    borderWidth: 1,
    borderColor: 'rgba(180,60,60,0.3)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  deleteButtonText: { fontSize: 13, color: '#e88' },
  reflectionDate: { fontSize: 10, color: '#333', fontStyle: 'italic' },
});
