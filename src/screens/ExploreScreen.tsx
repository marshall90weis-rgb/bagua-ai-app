import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TRIGRAMS } from '../lib/trigramData';
import { getNatalHexagram, getNatalDescription, parseBirthDate } from '../lib/natalHexagram';
import { getProfile, updateProfile } from '../lib/storage';
import type { Trigram } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0a0a0f';
const CARD_BG = 'rgba(201,168,76,0.05)';
const DIM = '#555';

// ─── Trigram card ─────────────────────────────────────────────────────────────

function TrigramCard({ trigram }: { trigram: Trigram }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      style={styles.trigramCard}
      onPress={() => setExpanded((e) => !e)}
      activeOpacity={0.85}
    >
      <View style={styles.trigramHeader}>
        <Text style={styles.trigramSymbol}>{trigram.symbol}</Text>
        <View style={styles.trigramMeta}>
          <Text style={styles.trigramName}>{trigram.name_en}</Text>
          <Text style={styles.trigramZh}>{trigram.name_zh}  ·  {trigram.element}</Text>
          <Text style={styles.trigramAnalogy}>{trigram.modern_analogy}</Text>
        </View>
        <Text style={styles.trigramChevron}>{expanded ? '▲' : '▼'}</Text>
      </View>

      {expanded && (
        <View style={styles.trigramBody}>
          <Text style={styles.trigramDescription}>{trigram.description}</Text>
          <View style={styles.jungianBox}>
            <Text style={styles.jungianLabel}>JUNGIAN PARALLEL</Text>
            <Text style={styles.jungianText}>{trigram.jungian}</Text>
          </View>
          <View style={styles.keywords}>
            {trigram.keywords.map((k) => (
              <View key={k} style={styles.pill}>
                <Text style={styles.pillText}>{k}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function ExploreScreen() {
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [natalHexagram, setNatalHexagram] = useState<ReturnType<typeof getNatalHexagram>>(undefined);
  const [natalError, setNatalError] = useState('');
  const heroAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(heroAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    // Load saved birth date
    getProfile().then((p) => {
      if (p.birthDate) {
        const [y, m, d] = p.birthDate.split('-');
        setBirthYear(y);
        setBirthMonth(m);
        setBirthDay(d);
        const parsed = parseBirthDate(y, m, d);
        if (parsed) {
          setNatalHexagram(getNatalHexagram(parsed.year, parsed.month, parsed.day));
        }
      }
    });
  }, []);

  const handleCalculate = useCallback(() => {
    setNatalError('');
    const parsed = parseBirthDate(birthYear, birthMonth, birthDay);
    if (!parsed) {
      setNatalError('Please enter a valid birth date (year 1900–present, month 1–12, day 1–31).');
      return;
    }
    const hex = getNatalHexagram(parsed.year, parsed.month, parsed.day);
    setNatalHexagram(hex);

    const iso = `${String(parsed.year).padStart(4, '0')}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}`;
    updateProfile({ birthDate: iso, natalHexagramId: hex?.id ?? null });
  }, [birthYear, birthMonth, birthDay]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={{ opacity: heroAnim }}>
          <View style={styles.pageHeader}>
            <Text style={styles.pageTitle}>Explore</Text>
            <Text style={styles.pageSubtitle}>Ancient wisdom, modern understanding</Text>
          </View>
        </Animated.View>

        {/* ── Natal Hexagram ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Natal Hexagram</Text>
          <Text style={styles.sectionSubtitle}>
            Like a birth chart in astrology, your natal hexagram reflects the energy present at your birth — a lifelong companion and teacher.
          </Text>

          <View style={styles.birthCard}>
            <Text style={styles.birthLabel}>DATE OF BIRTH</Text>
            <View style={styles.birthInputRow}>
              <View style={styles.birthField}>
                <Text style={styles.fieldLabel}>Year</Text>
                <TextInput
                  style={styles.birthInput}
                  value={birthYear}
                  onChangeText={setBirthYear}
                  placeholder="1990"
                  placeholderTextColor="#333"
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>
              <View style={styles.birthField}>
                <Text style={styles.fieldLabel}>Month</Text>
                <TextInput
                  style={styles.birthInput}
                  value={birthMonth}
                  onChangeText={setBirthMonth}
                  placeholder="7"
                  placeholderTextColor="#333"
                  keyboardType="numeric"
                  maxLength={2}
                />
              </View>
              <View style={styles.birthField}>
                <Text style={styles.fieldLabel}>Day</Text>
                <TextInput
                  style={styles.birthInput}
                  value={birthDay}
                  onChangeText={setBirthDay}
                  placeholder="15"
                  placeholderTextColor="#333"
                  keyboardType="numeric"
                  maxLength={2}
                />
              </View>
            </View>
            {natalError ? <Text style={styles.natalError}>{natalError}</Text> : null}
            <TouchableOpacity style={styles.calculateButton} onPress={handleCalculate}>
              <Text style={styles.calculateLabel}>Calculate My Natal Hexagram</Text>
            </TouchableOpacity>
          </View>

          {natalHexagram && (
            <View style={styles.natalResult}>
              <Text style={styles.natalSymbol}>{natalHexagram.symbol}</Text>
              <Text style={styles.natalNumber}>Hexagram {natalHexagram.id}</Text>
              <Text style={styles.natalName}>{natalHexagram.name_en}</Text>
              <Text style={styles.natalNameZh}>{natalHexagram.name_zh} 卦</Text>
              <View style={styles.divider} />
              <Text style={styles.natalDescription}>{getNatalDescription(natalHexagram)}</Text>
              <View style={styles.keywords}>
                {natalHexagram.keywords.slice(0, 5).map((k) => (
                  <View key={k} style={styles.pill}>
                    <Text style={styles.pillText}>{k}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* ── The 8 Trigrams ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>The Eight Trigrams</Text>
          <Text style={styles.sectionSubtitle}>
            Every hexagram is built from two of these eight primal forces. Learning them unlocks the language of the I Ching.
          </Text>
          {TRIGRAMS.map((t) => (
            <TrigramCard key={t.name_zh} trigram={t} />
          ))}
        </View>

        {/* ── Philosophy cards ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yin & Yang</Text>
          <View style={styles.philosophyCard}>
            <Text style={styles.philosophySymbol}>☯</Text>
            <Text style={styles.philosophyTitle}>The Dance of Opposites</Text>
            <Text style={styles.philosophyText}>
              Yin and yang are not enemies — they are partners in an endless dance. Light contains the seed of darkness; darkness holds the germ of light.{'\n\n'}
              In the West we tend to categorize and oppose: good vs. evil, masculine vs. feminine, action vs. rest. The I Ching teaches something more subtle: every force contains its opposite, and transformation happens at the boundary between them.{'\n\n'}
              When you receive a hexagram, notice which trigrams compose it. The upper trigram is the outer situation; the lower trigram is the inner condition. Their relationship is the teaching.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>I Ching & Carl Jung</Text>
          <View style={styles.philosophyCard}>
            <Text style={styles.philosophyText}>
              Carl Jung — the Swiss psychiatrist who gave us the concepts of introvert/extrovert, synchronicity, and the collective unconscious — spent 30 years studying the I Ching and wrote the foreword to Richard Wilhelm's landmark 1950 translation.{'\n\n'}
              Jung saw in the I Ching a sophisticated system for accessing the unconscious mind. He called the meaningful coincidence between a hexagram and a life situation "synchronicity" — not cause and effect, but a meaningful pattern in time.{'\n\n'}
              "The I Ching does not offer itself with proofs and results," Jung wrote. "It does not vaunt itself, nor is it easy to approach. Like a part of nature, it waits until it is discovered." {'\n\n'}
              This is not fortune-telling. It is a mirror — precise, ancient, and surprisingly modern.
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  container: { paddingTop: 8, paddingHorizontal: 16, paddingBottom: 40 },

  pageHeader: { marginBottom: 24 },
  pageTitle: { fontSize: 28, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 2 },
  pageSubtitle: { fontSize: 12, color: DIM, marginTop: 4, letterSpacing: 0.5 },

  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: DIM,
    lineHeight: 20,
    marginBottom: 16,
    fontStyle: 'italic',
  },

  // Birth date card
  birthCard: {
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
  },
  birthLabel: { fontSize: 9, color: '#444', letterSpacing: 3, marginBottom: 14 },
  birthInputRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  birthField: { flex: 1 },
  fieldLabel: { fontSize: 10, color: DIM, marginBottom: 6, letterSpacing: 1 },
  birthInput: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#e0d5b8',
    textAlign: 'center',
  },
  natalError: { fontSize: 12, color: '#e88', marginBottom: 10 },
  calculateButton: {
    backgroundColor: GOLD,
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
  },
  calculateLabel: { fontSize: 14, fontWeight: '700', color: '#0a0a0f', letterSpacing: 0.5 },

  natalResult: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  natalSymbol: { fontSize: 64, color: GOLD, lineHeight: 72, marginBottom: 8 },
  natalNumber: { fontSize: 10, color: DIM, letterSpacing: 2, marginBottom: 4 },
  natalName: { fontSize: 22, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 2, marginBottom: 4 },
  natalNameZh: { fontSize: 13, color: DIM, marginBottom: 16 },
  divider: { width: '80%', height: 1, backgroundColor: 'rgba(201,168,76,0.12)', marginBottom: 16 },
  natalDescription: { fontSize: 13, color: '#a89880', lineHeight: 22, textAlign: 'center', marginBottom: 16 },

  // Trigram cards
  trigramCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
  },
  trigramHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 14 },
  trigramSymbol: { fontSize: 36, color: GOLD, width: 44, textAlign: 'center' },
  trigramMeta: { flex: 1 },
  trigramName: { fontSize: 15, color: LIGHT_GOLD, fontWeight: '500', marginBottom: 2 },
  trigramZh: { fontSize: 11, color: DIM, marginBottom: 4 },
  trigramAnalogy: { fontSize: 12, color: '#888', fontStyle: 'italic' },
  trigramChevron: { fontSize: 10, color: DIM },
  trigramBody: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.08)',
    padding: 16,
  },
  trigramDescription: { fontSize: 13, color: '#a89880', lineHeight: 22, marginBottom: 14 },
  jungianBox: {
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(201,168,76,0.4)',
    paddingLeft: 12,
    marginBottom: 14,
  },
  jungianLabel: { fontSize: 9, color: '#444', letterSpacing: 2, marginBottom: 4 },
  jungianText: { fontSize: 12, color: '#888', fontStyle: 'italic' },

  // Philosophy cards
  philosophyCard: {
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  philosophySymbol: { fontSize: 36, color: 'rgba(201,168,76,0.4)', marginBottom: 12 },
  philosophyTitle: { fontSize: 16, color: LIGHT_GOLD, marginBottom: 12, textAlign: 'center' },
  philosophyText: { fontSize: 13, color: '#a89880', lineHeight: 24 },

  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  pill: {
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillText: { fontSize: 11, color: '#a89880' },
});
