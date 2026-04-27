// 主界面 - 起卦 + 六爻显示 + AI流式解卦 + IAP购买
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
  Animated,
} from 'react-native';
import type { ReadingState, PurchaseState } from '../types';
import { castHexagram, getHexagramById } from '../lib/hexagram';
import { generateReading } from '../lib/api';
import { purchaseReading, restorePurchases } from '../lib/purchases';
import { getDailyQuote } from '../lib/dailyQuotes';
import { HexagramDisplay } from '../components/HexagramDisplay';
import { CastButton } from '../components/CastButton';
import { DailyQuoteBanner } from '../components/DailyQuoteBanner';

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
  const dailyQuote = getDailyQuote();

  // 流式文字更新
  const flushInterpretation = useCallback(() => {
    setDisplayedInterpret(interpretRef.current);
  }, []);

  const handleCast = useCallback(async () => {
    if (!question.trim()) {
      Alert.alert('请先输入问题', '请告诉易经你想了解什么…');
      return;
    }

    // 重置状态，开始起卦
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

    // 本地起卦（随机，不等API）
    await new Promise((r) => setTimeout(r, 800)); // 模拟铜钱翻转动画感

    const reading = castHexagram();
    const primary = getHexagramById(reading.primaryHexagramId);
    const result = reading.resultHexagramId
      ? getHexagramById(reading.resultHexagramId)
      : null;

    if (!primary) {
      setReadingState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: '起卦失败，请重试',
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

    // 滚动到卦象位置
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 300, animated: true });
    }, 300);

    // 调用 AI 解卦
    const token = purchaseState.hasPaidToken ? purchaseState.paidToken : null;

    await generateReading(question.trim(), token, {
      onHexagram: (_hexReading) => {
        // 后端卦象数据（我们已经用本地起卦，这里忽略或用于校验）
      },
      onText: (chunk) => {
        interpretRef.current += chunk;
        flushInterpretation();
        // 自动滚动到底部
        scrollRef.current?.scrollToEnd({ animated: false });
      },
      onDone: () => {
        setReadingState((prev) => ({
          ...prev,
          status: 'done',
          interpretation: interpretRef.current,
        }));
        // 用完付费token后清除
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
          // 免费次数用完，触发购买流程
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
  }, [question, purchaseState.hasPaidToken, purchaseState.paidToken]);

  const handleQuotaExceeded = useCallback(() => {
    Alert.alert(
      '今日免费次数已用完',
      '购买单次解卦仅需 ¥14，获得深度AI解读',
      [
        { text: '暂时不用', style: 'cancel', onPress: () => {
          setReadingState((prev) => ({
            ...prev,
            status: 'error',
            errorMessage: '今日免费次数已用完，可购买单次解卦继续',
          }));
        }},
        { text: '购买解卦 ¥14', style: 'default', onPress: handlePurchase },
      ]
    );
  }, []);

  const handlePurchase = useCallback(async () => {
    setPurchaseState((prev) => ({ ...prev, isPurchasing: true }));

    const result = await purchaseReading();

    setPurchaseState((prev) => ({ ...prev, isPurchasing: false }));

    if (result.success && result.token) {
      setPurchaseState((prev) => ({
        ...prev,
        hasPaidToken: true,
        paidToken: result.token!,
      }));
      Alert.alert('购买成功', '正在为您解卦…', [
        { text: '继续', onPress: () => handleCast() },
      ]);
    } else if (result.error !== 'USER_CANCELLED') {
      Alert.alert('购买失败', result.error ?? '请稍后重试');
    }
  }, [handleCast]);

  const handleRestore = useCallback(async () => {
    const info = await restorePurchases();
    if (info) {
      Alert.alert('恢复成功', '您的购买记录已恢复');
    } else {
      Alert.alert('无可恢复的购买记录');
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
        {/* 顶部标题 */}
        <View style={styles.header}>
          <Text style={styles.title}>易 经</Text>
          <Text style={styles.subtitle}>问苍穹，听天命</Text>
        </View>

        {/* 每日名言 */}
        <DailyQuoteBanner quote={dailyQuote} />

        {/* 提问区 */}
        {(readingState.status === 'idle' || readingState.status === 'error') && (
          <View style={styles.questionSection}>
            <Text style={styles.questionLabel}>请将心中之问，诉诸天地</Text>
            <TextInput
              style={styles.questionInput}
              value={question}
              onChangeText={setQuestion}
              placeholder="例：此事是否可行？近期事业如何？"
              placeholderTextColor="#444"
              multiline
              maxLength={200}
              editable={!isActive}
            />
            <Text style={styles.charCount}>{question.length}/200</Text>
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
            <Text style={styles.questionDisplayLabel}>所问之事</Text>
            <Text style={styles.questionDisplayText}>「{readingState.question}」</Text>
          </View>
        )}

        {/* 起卦动画占位 */}
        {readingState.status === 'casting' && (
          <View style={styles.castingContainer}>
            <Text style={styles.castingIcon}>☯</Text>
            <Text style={styles.castingText}>铜钱飞舞，天机显现…</Text>
          </View>
        )}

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

        {/* AI解卦文字（流式） */}
        {(displayedInterpret || readingState.status === 'reading') && (
          <View style={styles.interpretationCard}>
            <Text style={styles.interpretationLabel}>
              ✦ 易 解 ✦
            </Text>
            <Text style={styles.interpretationText}>
              {displayedInterpret}
              {readingState.status === 'reading' && (
                <Text style={styles.cursor}>▋</Text>
              )}
            </Text>
          </View>
        )}

        {/* 完成后的操作按钮 */}
        {readingState.status === 'done' && (
          <View style={styles.doneActions}>
            <TouchableOpacity style={styles.againButton} onPress={handleReset}>
              <Text style={styles.againButtonText}>再问一卦</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
            >
              <Text style={styles.restoreButtonText}>恢复购买</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 进行中时的重置 */}
        {isActive && (
          <View style={styles.buttonRow}>
            <CastButton onPress={handleCast} status={readingState.status} />
          </View>
        )}

        {/* 底部留白 */}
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
    fontSize: 42,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 16,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    letterSpacing: 4,
  },
  questionSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  questionLabel: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 10,
    textAlign: 'center',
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
  castingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  castingIcon: {
    fontSize: 48,
    color: GOLD,
    marginBottom: 12,
  },
  castingText: {
    fontSize: 14,
    color: '#888',
    letterSpacing: 2,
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
    gap: 12,
    marginTop: 8,
    marginBottom: 16,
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
    color: '#0a0a0f',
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
