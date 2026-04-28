import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import type { ReadingHistoryItem } from '../types';
import { getReadingHistory, updateReflection, deleteReading } from '../lib/storage';
import { HEXAGRAMS } from '../lib/hexagramData';
import { useFocusEffect } from '@react-navigation/native';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

export function HistoryScreen() {
  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reflection, setReflection] = useState('');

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
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const primaryName = getHexagramName(item.primaryHexagramId);
          const resultName = item.resultHexagramId
            ? getHexagramName(item.resultHexagramId)
            : null;

          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.symbol}>
                  {getHexagramSymbol(item.primaryHexagramId)}
                </Text>
                <View style={styles.cardMeta}>
                  <Text style={styles.hexName}>{primaryName}</Text>
                  {resultName && (
                    <Text style={styles.changing}>→ {resultName}</Text>
                  )}
                  <Text style={styles.date}>{formatDate(item.date)}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.question}>"{item.question}"</Text>
              <TouchableOpacity
                onPress={() =>
                  setExpandedId(expandedId === item.id ? null : item.id)
                }
                activeOpacity={0.7}
              >
                <Text
                  style={styles.interpretation}
                  numberOfLines={expandedId === item.id ? undefined : 4}
                >
                  {item.interpretation}
                </Text>
                {expandedId !== item.id && item.interpretation.length > 200 && (
                  <Text style={styles.expandHint}>Read more ▸</Text>
                )}
              </TouchableOpacity>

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
                  />
                  <View style={styles.editActions}>
                    <TouchableOpacity
                      style={styles.saveBtn}
                      onPress={() => handleSaveReflection(item.id)}
                    >
                      <Text style={styles.saveBtnText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setEditingId(null)}
                      style={styles.cancelBtn}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.addReflection}
                  onPress={() => {
                    setEditingId(item.id);
                    setReflection('');
                  }}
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
  date: {
    fontSize: 11,
    color: '#555',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 8,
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
    marginBottom: 4,
  },
  expandHint: {
    fontSize: 11,
    color: GOLD,
    marginBottom: 12,
    letterSpacing: 0.5,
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
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 8,
    borderStyle: 'dashed',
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
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  saveBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0A0A0F',
  },
  cancelBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  cancelBtnText: {
    fontSize: 12,
    color: '#555',
  },
});
