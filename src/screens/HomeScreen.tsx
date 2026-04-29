// 主界面 - 起卦 + 投币动画 + AI流式解卦 + 分享
import React, { useState, useRef, useCallback, useEffect } from 'react';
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
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import type { ReadingState, PurchaseState, QuestionCategory, ReadingHistoryItem } from '../types';
import { castHexagram, getHexagramById } from '../lib/hexagram';
import { generateReading } from '../lib/api';
import { restorePurchases } from '../lib/purchases';
import { getDailyQuote } from '../lib/dailyQuotes';
import { saveReading } from '../lib/storage';
import { captureAndShare, captureImage, copyReadingText, shareToInstagramStory } from '../lib/sharing';
import { HexagramDisplay } from '../components/HexagramDisplay';
import { CastButton } from '../components/CastButton';
import { DailyQuoteBanner } from '../components/DailyQuoteBanner';
import { CoinAnimation } from '../components/CoinAnimation';
import { QuestionGuide, getExampleForCategory } from '../components/QuestionGuide';
import { ShareCard } from '../components/ShareCard';
import { StreakBadge } from '../components/StreakBadge';
import type { RootStackParamList } from '../navigation/RootNavigator';
import type { View as RNView } from 'react-native';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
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

  const [copied, setCopied] = useState(false);
  const [igSharing, setIgSharing] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const shareCardRef = useRef<RNView>(null);
  const interpretRef = useRef('');
  const [displayedInterpret, setDisplayedInterpret] = useState('');
  const dailyQuote = getDailyQuote();
  const currentQuestionRef = useRef('');
  // Token received from PaywallScreen on successful purchase
  const freshTokenRef = useRef<string | null>(null);
  // Cache last screenshot URI to avoid re-capturing for IG story
  const lastCapturedUri = useRef<string | null>(null);

  const flushInterpretation = useCallback(() => {
    setDisplayedInterpret(interpretRef.current);
  }, []);

  // Handle return from PaywallScreen with a purchase token
  useEffect(() => {
    const params = route.params as { freshToken?: string; freshTokenTs?: number } | undefined;
    if (params?.freshToken && params.freshTokenTs) {
      freshTokenRef.current = params.freshToken;
      // Will auto-cast when handleCoinAnimationComplete picks up the token
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(route.params as { freshTokenTs?: number } | undefined)?.freshTokenTs]);

  const handleCategorySelect = useCallback((category: QuestionCategory) => {
    setSelectedCategory(category);
    setShowGuide(false);
    const example = getExampleForCategory(category);
    setQuestion(example);
  }, []);

  const saveToHistory = useCallback(
    (state: ReadingState) => {
      if (!state.primaryHexagram) return;
      const item: ReadingHistoryItem = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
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

    // 投币动画由 CoinAnimation 组件处理，这里给 800ms 的基础等待
    // 实际动画约 2.5 秒，onComplete 回调触发真正的起卦
  }, [question]);

  const handleCoinAnimationComplete = useCallback(async () => {
    const q = currentQuestionRef.current;

    const reading = castHexagram();
    const primary = getHexagramById(reading.primaryHexagramId);
    const result = reading.resultHexagramId
      ? getHexagramById(reading.resultHexagramId)
      : null;

    if (!primary) {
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

    // Prefer a freshly-purchased token from PaywallScreen over stored state
    const token = freshTokenRef.current ?? (purchaseState.hasPaidToken ? purchaseState.paidToken : null);
    freshTokenRef.current = null;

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
          setReadingState((prev) => ({
            ...prev,
            status: 'error',
            errorMessage: message,
          }));
        }
      },
    });
  }, [purchaseState.hasPaidToken, purchaseState.paidToken, saveToHistory]);

  const handleQuotaExceeded = useCallback(() => {
    setReadingState((prev) => ({
      ...prev,
      status: 'idle',
      errorMessage: '',
    }));
    navigation.navigate('Paywall');
  }, [navigation]);

  const handleRestore = useCallback(async () => {
    const info = await restorePurchases();
    if (info) {
      Alert.alert('Restored', 'Your purchases have been restored.');
    } else {
      Alert.alert('Nothing to Restore');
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
    setSelectedCategory(null);
    setShowGuide(true);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const handleShare = useCallback(async () => {
    const uri = await captureAndShare(shareCardRef);
    if (uri) lastCapturedUri.current = uri;
  }, []);

  const handleCopyText = useCallback(async () => {
    const { primaryHexagram, question, interpretation } = readingState;
    if (!primaryHexagram) return;
    await copyReadingText(
      question,
      primaryHexagram.symbol,
      `${primaryHexagram.name_en} (${primaryHexagram.name_zh})`,
      interpretation
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [readingState]);

  const handleInstagramStory = useCallback(async () => {
    setIgSharing(true);
    // Reuse screenshot from "Share" if already taken, else capture now
    let uri = lastCapturedUri.current;
    if (!uri) {
      uri = await captureImage(shareCardRef);
      if (uri) lastCapturedUri.current = uri;
    }
    if (!uri) {
      setIgSharing(false);
      return;
    }
    const result = await shareToInstagramStory(uri);
    setIgSharing(false);
    if (!result.success && result.error) {
      Alert.alert('Instagram Story', result.error);
    }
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
          <Text style={styles.title}>I Ching</Text>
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
            />
            <Text style={styles.charCount}>{question.length}/300</Text>
            {!selectedCategory && showGuide && (
              <TouchableOpacity
                style={styles.backToGuide}
                onPress={() => setShowGuide(true)}
              >
                <Text style={styles.backToGuideText}>← Choose a focus area</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* 错误提示 */}
        {readingState.status === 'error' && readingState.errorMessage && (
          <View style={styles.errorBox}>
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
            <Text style={styles.interpretationLabel}>✦ Oracle Reading ✦</Text>
            <Text style={styles.interpretationText}>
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
            {/* Primary share row: Save image + Copy text side-by-side */}
            <View style={styles.shareRow}>
              <TouchableOpacity
                style={[styles.shareButton, styles.shareButtonFlex]}
                onPress={handleShare}
              >
                <Text style={styles.shareButtonText}>Share Image</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.copyButton, styles.shareButtonFlex]}
                onPress={handleCopyText}
              >
                <Text style={styles.copyButtonText}>
                  {copied ? '✓ Copied!' : 'Copy Text'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Instagram Story */}
            <TouchableOpacity
              style={[styles.igButton, igSharing && styles.igButtonDisabled]}
              onPress={handleInstagramStory}
              disabled={igSharing}
            >
              <Text style={styles.igButtonText}>
                {igSharing ? 'Opening Instagram…' : '📸  Share to Instagram Story'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.againButton} onPress={handleReset}>
              <Text style={styles.againButtonText}>Cast Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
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
    marginBottom: 14,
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
    paddingHorizontal: 16,
    width: '100%',
  },
  shareRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  shareButtonFlex: {
    flex: 1,
    paddingHorizontal: 12,
    minWidth: 0,
  },
  shareButton: {
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderWidth: 1,
    borderColor: GOLD,
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: GOLD,
    letterSpacing: 1,
  },
  copyButton: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.35)',
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 8,
    alignItems: 'center',
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#A89880',
    letterSpacing: 1,
  },
  igButton: {
    width: '100%',
    backgroundColor: 'rgba(131,58,180,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(193,53,132,0.4)',
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  igButtonDisabled: {
    opacity: 0.5,
  },
  igButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D393E8',
    letterSpacing: 0.5,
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
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  restoreButtonText: {
    fontSize: 12,
    color: '#555',
    letterSpacing: 1,
    textDecorationLine: 'underline',
  },
});
