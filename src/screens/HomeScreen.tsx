// 主界面 - 起卦 + 投币动画 + AI流式解卦 + 分享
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
import * as Haptics from 'expo-haptics';
import type { ReadingState, PurchaseState, QuestionCategory, ReadingHistoryItem } from '../types';
import { castHexagram, getHexagramById } from '../lib/hexagram';
import { generateReading } from '../lib/api';
import { purchaseReading, restorePurchases } from '../lib/purchases';
import { getDailyQuote } from '../lib/dailyQuotes';
import { generateId, saveReading } from '../lib/storage';
import { captureAndShare } from '../lib/sharing';
import { HexagramDisplay } from '../components/HexagramDisplay';
import { CastButton } from '../components/CastButton';
import { DailyQuoteBanner } from '../components/DailyQuoteBanner';
import { CoinAnimation } from '../components/CoinAnimation';
import { QuestionGuide, getExampleForCategory } from '../components/QuestionGuide';
import { ShareCard } from '../components/ShareCard';
import { StreakBadge } from '../components/StreakBadge';
import type { View as RNView } from 'react-native';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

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
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [isOfflineCache, setIsOfflineCache] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const shareCardRef = useRef<RNView>(null);
  const interpretRef = useRef('');
  const [displayedInterpret, setDisplayedInterpret] = useState('');
  const dailyQuote = getDailyQuote();
  const currentQuestionRef = useRef('');

  const flushInterpretation = useCallback(() => {
    setDisplayedInterpret(interpretRef.current);
  }, []);

  const handleCategorySelect = useCallback((category: QuestionCategory) => {
    Haptics.selectionAsync();
    setSelectedCategory(category);
    setShowGuide(false);
    const example = getExampleForCategory(category);
    setQuestion(example);
  }, []);

  const saveToHistory = useCallback(
    (state: ReadingState) => {
      if (!state.primaryHexagram) return;
      const item: ReadingHistoryItem = {
        id: generateId(),
        date: new Date().toISOString(),
        question: state.question,
        category: selectedCategory,
        primaryHexagramId: state.primaryHexagram.id,
        resultHexagramId: state.resultHexagram?.id ?? null,
        interpretation: state.interpretation,
      };
      saveReading(item);
    },
    [selectedCategory]
  );

  const handleCast = useCallback(async () => {
    if (!question.trim()) {
      Alert.alert(
        'What is your question?',
        'Hold a genuine question in your mind. The oracle responds to sincerity, not idle curiosity.'
      );
      return;
    }

    currentQuestionRef.current = question.trim();
    setShowGuide(false);
    setIsOfflineCache(false);
    interpretRef.current = '';
    setDisplayedInterpret('');

    setReadingState((prev) => ({
      ...prev,
      status: 'casting',
      question: question.trim(),
      reading: null,
      primaryHexagram: null,
      resultHexagram: null,
      interpretation: '',
      errorMessage: '',
    }));
  }, [question]);

  const handleCoinAnimationComplete = useCallback(async () => {
    const q = currentQuestionRef.current;

    const reading = castHexagram();
    const primary = getHexagramById(reading.primaryHexagramId);
    const result = reading.resultHexagramId
      ? getHexagramById(reading.resultHexagramId)
      : null;

    if (!primary) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setReadingState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: 'The coins scattered strangely. Please try again.',
      }));
      return;
    }

    setReadingState((prev) => ({
      ...prev,
      status: 'reading',
      reading,
      primaryHexagram: primary,
      resultHexagram: result ?? null,
    }));

    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 300, animated: true });
    }, 300);

    const token = purchaseState.hasPaidToken ? purchaseState.paidToken : null;

    await generateReading(q, token, {
      onHexagram: () => {},
      onText: (chunk) => {
        interpretRef.current += chunk;
        flushInterpretation();
        scrollRef.current?.scrollToEnd({ animated: false });
      },
      onDone: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setReadingState((prev) => {
          const updated = {
            ...prev,
            status: 'done' as const,
            interpretation: interpretRef.current,
          };
          saveToHistory(updated);
          return updated;
        });
        if (purchaseState.hasPaidToken) {
          setPurchaseState((prev) => ({
            ...prev,
            hasPaidToken: false,
            paidToken: null,
          }));
        }
      },
      onError: (message) => {
        if (message === 'QUOTA_EXCEEDED') {
          handleQuotaExceeded();
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setReadingState((prev) => ({
            ...prev,
            status: 'error',
            errorMessage: message,
          }));
        }
      },
      onOfflineCache: (interpretation, hexagramId) => {
        // Serve cached reading when offline
        const cachedHex = getHexagramById(hexagramId);
        if (!cachedHex) return;
        setIsOfflineCache(true);
        interpretRef.current = interpretation;
        flushInterpretation();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setReadingState((prev) => ({
          ...prev,
          status: 'done',
          reading: {
            primaryHexagramId: hexagramId,
            resultHexagramId: null,
            changingLines: [],
            binaryCode: cachedHex.binary_code,
            rawCastData: [],
          },
          primaryHexagram: cachedHex,
          resultHexagram: null,
          interpretation,
        }));
      },
    });
  }, [purchaseState.hasPaidToken, purchaseState.paidToken, saveToHistory]);

  const handleQuotaExceeded = useCallback(() => {
    Alert.alert(
      'Free Reading Used',
      'You get one free reading per day. Unlock unlimited readings with Premium.',
      [
        {
          text: 'Not Now',
          style: 'cancel',
          onPress: () => {
            setReadingState((prev) => ({
              ...prev,
              status: 'error',
              errorMessage:
                "You've used your free reading for today. Premium unlocks unlimited insights.",
            }));
          },
        },
        { text: 'Unlock Unlimited — $5.99/mo', style: 'default', onPress: handlePurchase },
      ]
    );
  }, []);

  const handlePurchase = useCallback(async () => {
    setPurchaseState((prev) => ({ ...prev, isPurchasing: true }));
    const result = await purchaseReading();
    setPurchaseState((prev) => ({ ...prev, isPurchasing: false }));

    if (result.success && result.token) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPurchaseState((prev) => ({
        ...prev,
        hasPaidToken: true,
        paidToken: result.token!,
      }));
      Alert.alert('Purchase Successful', 'Casting your oracle now…', [
        { text: 'Continue', onPress: () => handleCast() },
      ]);
    } else if (result.error !== 'USER_CANCELLED') {
      Alert.alert('Purchase Failed', result.error ?? 'Please try again later.');
    }
  }, [handleCast]);

  const handleRestore = useCallback(async () => {
    const info = await restorePurchases();
    if (info) {
      Alert.alert('Restored', 'Your purchases have been restored.');
    } else {
      Alert.alert('Nothing to Restore');
    }
  }, []);

  const handleReset = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
    setSelectedCategory(null);
    setShowGuide(true);
    setIsOfflineCache(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const handleShare = useCallback(async () => {
    await captureAndShare(shareCardRef);
  }, []);

  const isActive = readingState.status === 'casting' || readingState.status === 'reading';

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* 隐藏的分享截图组件 */}
      {readingState.status === 'done' &&
        readingState.primaryHexagram &&
        readingState.reading && (
          <ShareCard
            ref={shareCardRef}
            reading={readingState.reading}
            primaryHexagram={readingState.primaryHexagram}
            interpretation={readingState.interpretation}
          />
        )}

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Streak */}
        <StreakBadge />

        {/* 顶部标题 */}
        <View style={styles.header}>
          <Text
            style={styles.title}
            accessibilityRole="header"
            accessibilityLabel="I Ching Oracle"
          >
            I Ching
          </Text>
          <Text style={styles.subtitle}>Ask the universe. Listen within.</Text>
        </View>

        {/* 每日名言 */}
        <DailyQuoteBanner quote={dailyQuote} />

        {/* 问题分类引导 */}
        {showGuide &&
          (readingState.status === 'idle' || readingState.status === 'error') && (
            <QuestionGuide
              onSelectCategory={handleCategorySelect}
              visible={true}
            />
          )}

        {/* 提问区 */}
        {(readingState.status === 'idle' || readingState.status === 'error') && (
          <View style={styles.questionSection}>
            <Text style={styles.questionLabel}>
              {selectedCategory
                ? `You chose ${selectedCategory} — speak from the heart`
                : 'What brings you to the oracle today?'}
            </Text>
            <TextInput
              style={styles.questionInput}
              value={question}
              onChangeText={(t) => {
                setQuestion(t);
                if (t.length > 0) setShowGuide(false);
              }}
              placeholder='"Should I take this new path?"'
              placeholderTextColor="#444"
              multiline
              maxLength={300}
              editable={!isActive}
              accessibilityLabel="Enter your question for the oracle"
              accessibilityHint="Type the question you want to ask, up to 300 characters"
            />
            <Text style={styles.charCount} accessibilityLabel={`${question.length} of 300 characters`}>
              {question.length}/300
            </Text>
            {!selectedCategory && showGuide && (
              <TouchableOpacity
                style={styles.backToGuide}
                onPress={() => setShowGuide(true)}
                accessibilityRole="button"
                accessibilityLabel="Choose a focus area"
              >
                <Text style={styles.backToGuideText}>← Choose a focus area</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* 错误提示 */}
        {readingState.status === 'error' && readingState.errorMessage && (
          <View
            style={styles.errorBox}
            accessibilityRole="alert"
            accessibilityLabel={readingState.errorMessage}
          >
            <Text style={styles.errorText}>{readingState.errorMessage}</Text>
          </View>
        )}

        {/* 起卦按钮 */}
        {(readingState.status === 'idle' || readingState.status === 'error') && (
          <View style={styles.buttonRow}>
            <CastButton
              onPress={handleCast}
              status={readingState.status}
              disabled={!question.trim() || isActive}
            />
          </View>
        )}

        {/* 问卦进行中：显示问题 */}
        {isActive && (
          <View style={styles.questionDisplay}>
            <Text style={styles.questionDisplayLabel}>Your Question</Text>
            <Text style={styles.questionDisplayText}>
              "{readingState.question}"
            </Text>
          </View>
        )}

        {/* 投币动画 */}
        <CoinAnimation
          visible={readingState.status === 'casting'}
          onComplete={handleCoinAnimationComplete}
        />

        {/* 卦象显示 */}
        {readingState.reading &&
          readingState.primaryHexagram &&
          (readingState.status === 'reading' ||
            readingState.status === 'done') && (
            <View style={styles.hexagramCard}>
              <HexagramDisplay
                reading={readingState.reading}
                primaryHexagram={readingState.primaryHexagram}
                resultHexagram={readingState.resultHexagram}
              />
            </View>
          )}

        {/* AI解卦文字 */}
        {(displayedInterpret || readingState.status === 'reading') && (
          <View style={styles.interpretationCard}>
            <Text style={styles.interpretationLabel}>
              {isOfflineCache ? '✦ Cached Reading ✦' : '✦ Oracle Reading ✦'}
            </Text>
            {isOfflineCache && (
              <Text style={styles.offlineBadge}>Offline — showing saved reading</Text>
            )}
            <Text style={styles.interpretationText} accessibilityLabel="Oracle interpretation">
              {displayedInterpret}
              {readingState.status === 'reading' && (
                <Text style={styles.cursor}>▋</Text>
              )}
            </Text>
          </View>
        )}

        {/* 完成后的操作 */}
        {readingState.status === 'done' && (
          <View style={styles.doneActions}>
            <TouchableOpacity
              style={styles.shareButton}
              onPress={handleShare}
              accessibilityRole="button"
              accessibilityLabel="Share your oracle reading"
            >
              <Text style={styles.shareButtonText}>Share Your Oracle</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.againButton}
              onPress={handleReset}
              accessibilityRole="button"
              accessibilityLabel="Cast another oracle reading"
            >
              <Text style={styles.againButtonText}>Cast Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
              accessibilityRole="button"
              accessibilityLabel="Restore previous purchases"
            >
              <Text style={styles.restoreButtonText}>Restore Purchases</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 80 }} />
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
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 42,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 12,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    letterSpacing: 3,
  },
  questionSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  questionLabel: {
    fontSize: 12,
    color: '#888',
    letterSpacing: 1,
    marginBottom: 10,
    textAlign: 'center',
    lineHeight: 18,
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
    color: '#444',
    textAlign: 'right',
    marginTop: 4,
  },
  backToGuide: {
    marginTop: 10,
    alignItems: 'center',
    paddingVertical: 6,
  },
  backToGuideText: {
    fontSize: 12,
    color: GOLD,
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
    fontSize: 10,
    color: '#555',
    letterSpacing: 2,
    marginBottom: 6,
  },
  questionDisplayText: {
    fontSize: 16,
    color: LIGHT_GOLD,
    textAlign: 'center',
    lineHeight: 26,
  },
  hexagramCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(201,168,76,0.05)',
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
    fontSize: 11,
    color: GOLD,
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 6,
  },
  offlineBadge: {
    fontSize: 10,
    color: '#888',
    textAlign: 'center',
    marginBottom: 10,
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  interpretationText: {
    fontSize: 15,
    color: '#d4c9a8',
    lineHeight: 26,
  },
  cursor: {
    color: GOLD,
    fontSize: 15,
  },
  doneActions: {
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 16,
  },
  shareButton: {
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderWidth: 1,
    borderColor: GOLD,
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  shareButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: GOLD,
    letterSpacing: 2,
  },
  againButton: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
    minWidth: 160,
    alignItems: 'center',
  },
  againButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A0A0F',
    letterSpacing: 3,
  },
  restoreButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  restoreButtonText: {
    fontSize: 12,
    color: '#555',
    letterSpacing: 1,
    textDecorationLine: 'underline',
  },
});
