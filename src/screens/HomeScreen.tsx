import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import type { ReadingState, PurchaseState } from '../types';
import { castHexagram, getHexagramById } from '../lib/hexagram';
import { generateReading } from '../lib/api';
import { purchaseReading, restorePurchases } from '../lib/purchases';
import { getDailyQuote } from '../lib/dailyQuotes';
import { HexagramDisplay } from '../components/HexagramDisplay';
import { CastButton } from '../components/CastButton';
import { DailyQuoteBanner } from '../components/DailyQuoteBanner';
import { CoinCastAnimation } from '../components/CoinCastAnimation';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0a0a0f';
const CARD_BG = 'rgba(201,168,76,0.05)';

export function HomeScreen() {
  const [question, setQuestion] = useState('');
  const [readingState, setReadingState] = useState<ReadingState>({
    status: 'idle',
    question: '',
    reading: null,
    primaryHexagram: null,
    resultHexagram: null,
    interpretation: '',
    errorMessage: '',
  });
  const [purchaseState, setPurchaseState] = useState<PurchaseState>({
    hasPaidToken: false,
    paidToken: null,
    isLoading: false,
    isPurchasing: false,
  });

  const scrollRef = useRef<ScrollView>(null);
  const interpretRef = useRef('');
  const [displayedInterpret, setDisplayedInterpret] = useState('');
  const pendingQuestionRef = useRef('');
  const pendingTokenRef = useRef<string | null>(null);
  const dailyQuote = getDailyQuote();

  const flushInterpretation = useCallback(() => {
    setDisplayedInterpret(interpretRef.current);
  }, []);

  // Called by CoinCastAnimation when all 6 lines have been revealed
  const handleCastAnimationComplete = useCallback(async () => {
    setReadingState((prev) => ({ ...prev, status: 'reading' }));

    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 300, animated: true });
    }, 300);

    await generateReading(pendingQuestionRef.current, pendingTokenRef.current, {
      onHexagram: () => {},
      onText: (chunk) => {
        interpretRef.current += chunk;
        flushInterpretation();
        scrollRef.current?.scrollToEnd({ animated: false });
      },
      onDone: () => {
        setReadingState((prev) => ({
          ...prev,
          status: 'done',
          interpretation: interpretRef.current,
        }));
        if (pendingTokenRef.current) {
          setPurchaseState((prev) => ({ ...prev, hasPaidToken: false, paidToken: null }));
          pendingTokenRef.current = null;
        }
      },
      onError: (message) => {
        if (message === 'QUOTA_EXCEEDED') {
          handleQuotaExceeded();
        } else {
          setReadingState((prev) => ({
            ...prev,
            status: 'error',
            errorMessage: message,
          }));
        }
      },
    });
  }, [flushInterpretation]);

  const handleCast = useCallback(() => {
    if (!question.trim()) {
      Alert.alert('No question yet', 'Ask the oracle what is on your mind…');
      return;
    }

    // Generate cast data immediately so the animation can use actual results
    const reading = castHexagram();
    const primary = getHexagramById(reading.primaryHexagramId);
    const result = reading.resultHexagramId
      ? getHexagramById(reading.resultHexagramId)
      : null;

    if (!primary) {
      setReadingState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: 'The oracle could not be reached. Please try again.',
      }));
      return;
    }

    // Store for the async AI call that happens after animation
    pendingQuestionRef.current = question.trim();
    pendingTokenRef.current = purchaseState.hasPaidToken ? purchaseState.paidToken : null;

    interpretRef.current = '';
    setDisplayedInterpret('');
    setReadingState({
      status: 'casting',
      question: question.trim(),
      reading,
      primaryHexagram: primary,
      resultHexagram: result ?? null,
      interpretation: '',
      errorMessage: '',
    });
  }, [question, purchaseState.hasPaidToken, purchaseState.paidToken]);

  const handleQuotaExceeded = useCallback(() => {
    Alert.alert(
      'Daily readings used',
      'Unlock unlimited readings for $4.99 / month, or purchase a single deep reading for $1.99.',
      [
        {
          text: 'Not now',
          style: 'cancel',
          onPress: () => {
            setReadingState((prev) => ({
              ...prev,
              status: 'error',
              errorMessage: 'You have used all free readings for today. Upgrade to continue.',
            }));
          },
        },
        { text: 'Unlock Reading  $1.99', style: 'default', onPress: handlePurchase },
      ]
    );
  }, []);

  const handlePurchase = useCallback(async () => {
    setPurchaseState((prev) => ({ ...prev, isPurchasing: true }));
    const result = await purchaseReading();
    setPurchaseState((prev) => ({ ...prev, isPurchasing: false }));

    if (result.success && result.token) {
      setPurchaseState((prev) => ({ ...prev, hasPaidToken: true, paidToken: result.token! }));
      Alert.alert('Purchase successful', 'The oracle is ready for your question.', [
        { text: 'Continue', onPress: () => handleCast() },
      ]);
    } else if (result.error !== 'USER_CANCELLED') {
      Alert.alert('Purchase failed', result.error ?? 'Please try again later.');
    }
  }, [handleCast]);

  const handleRestore = useCallback(async () => {
    const info = await restorePurchases();
    if (info) {
      Alert.alert('Restored', 'Your purchase history has been restored.');
    } else {
      Alert.alert('Nothing to restore', 'No previous purchases were found.');
    }
  }, []);

  const handleReset = useCallback(() => {
    setReadingState({
      status: 'idle',
      question: '',
      reading: null,
      primaryHexagram: null,
      resultHexagram: null,
      interpretation: '',
      errorMessage: '',
    });
    interpretRef.current = '';
    setDisplayedInterpret('');
    setQuestion('');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const isActive = readingState.status === 'casting' || readingState.status === 'reading';

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>I  CHING</Text>
          <Text style={styles.titleChinese}>易经</Text>
          <Text style={styles.subtitle}>The Book of Changes · 3,000 Years of Wisdom</Text>
        </View>

        {/* Daily wisdom */}
        <DailyQuoteBanner quote={dailyQuote} />

        {/* Question input */}
        {(readingState.status === 'idle' || readingState.status === 'error') && (
          <View style={styles.questionSection}>
            <Text style={styles.questionLabel}>
              Ask your question. Speak it to the oracle.
            </Text>
            <TextInput
              style={styles.questionInput}
              value={question}
              onChangeText={setQuestion}
              placeholder="e.g. Should I take this opportunity? What does this relationship need?"
              placeholderTextColor="#3a3a3a"
              multiline
              maxLength={200}
              editable={!isActive}
            />
            <Text style={styles.charCount}>{question.length} / 200</Text>
          </View>
        )}

        {/* Error message */}
        {readingState.status === 'error' && readingState.errorMessage && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{readingState.errorMessage}</Text>
          </View>
        )}

        {/* Cast button */}
        {(readingState.status === 'idle' || readingState.status === 'error') && (
          <View style={styles.buttonRow}>
            <CastButton
              onPress={handleCast}
              status={readingState.status}
              disabled={!question.trim() || isActive}
            />
          </View>
        )}

        {/* Question display during active reading */}
        {isActive && (
          <View style={styles.questionDisplay}>
            <Text style={styles.questionDisplayLabel}>YOUR QUESTION</Text>
            <Text style={styles.questionDisplayText}>"{readingState.question}"</Text>
          </View>
        )}

        {/* Coin cast animation (casting phase) */}
        {readingState.status === 'casting' && readingState.reading && (
          <CoinCastAnimation
            castData={readingState.reading.rawCastData}
            changingLines={readingState.reading.changingLines}
            onComplete={handleCastAnimationComplete}
          />
        )}

        {/* Hexagram display (reading + done phases) */}
        {readingState.reading &&
          readingState.primaryHexagram &&
          (readingState.status === 'reading' || readingState.status === 'done') && (
            <View style={styles.hexagramCard}>
              <HexagramDisplay
                reading={readingState.reading}
                primaryHexagram={readingState.primaryHexagram}
                resultHexagram={readingState.resultHexagram}
              />
            </View>
          )}

        {/* Streaming AI interpretation */}
        {(displayedInterpret || readingState.status === 'reading') && (
          <View style={styles.interpretationCard}>
            <Text style={styles.interpretationLabel}>✦  THE ORACLE SPEAKS  ✦</Text>
            <Text style={styles.interpretationText}>
              {displayedInterpret}
              {readingState.status === 'reading' && (
                <Text style={styles.cursor}>▋</Text>
              )}
            </Text>
          </View>
        )}

        {/* Done actions */}
        {readingState.status === 'done' && (
          <View style={styles.doneActions}>
            <TouchableOpacity style={styles.againButton} onPress={handleReset}>
              <Text style={styles.againButtonText}>New Reading</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
              <Text style={styles.restoreButtonText}>Restore Purchases</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 38,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 14,
    marginBottom: 2,
  },
  titleChinese: {
    fontSize: 16,
    color: 'rgba(201,168,76,0.5)',
    letterSpacing: 8,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 11,
    color: '#555',
    letterSpacing: 1,
    textAlign: 'center',
  },
  questionSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  questionLabel: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
    marginBottom: 10,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  questionInput: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#e0d5b8',
    minHeight: 80,
    textAlignVertical: 'top',
    lineHeight: 24,
  },
  charCount: {
    fontSize: 11,
    color: '#333',
    textAlign: 'right',
    marginTop: 4,
  },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    backgroundColor: 'rgba(180,60,60,0.12)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(180,60,60,0.3)',
  },
  errorText: {
    fontSize: 13,
    color: '#e88',
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonRow: {
    alignItems: 'center',
    marginVertical: 20,
  },
  questionDisplay: {
    marginHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  questionDisplayLabel: {
    fontSize: 9,
    color: '#444',
    letterSpacing: 3,
    marginBottom: 8,
  },
  questionDisplayText: {
    fontSize: 15,
    color: LIGHT_GOLD,
    textAlign: 'center',
    lineHeight: 26,
    fontStyle: 'italic',
  },
  hexagramCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: CARD_BG,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  interpretationCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    padding: 20,
  },
  interpretationLabel: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 14,
  },
  interpretationText: {
    fontSize: 15,
    color: '#d4c9a8',
    lineHeight: 28,
  },
  cursor: {
    color: GOLD,
    fontSize: 15,
  },
  doneActions: {
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  againButton: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  againButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0a0a0f',
    letterSpacing: 2,
  },
  restoreButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  restoreButtonText: {
    fontSize: 12,
    color: '#444',
    letterSpacing: 0.5,
    textDecorationLine: 'underline',
  },
});
