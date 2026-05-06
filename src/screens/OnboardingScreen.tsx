import React, { useState, useRef } from 'react';
import {
  Animated,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { setOnboardingCompleted } from '../lib/storage';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';
const { width: W } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: () => void;
}

interface Slide {
  symbol: string;
  title: string;
  subtitle: string;
  body: string;
  highlight: string;
  highlightAuthor?: string;
  cta?: string; // shown only on last slide instead of Continue
}

const SLIDES: Slide[] = [
  {
    symbol: '☯',
    title: 'Ancient Wisdom,\nAI-Powered',
    subtitle: '3,000 years of insight — now in your pocket',
    body: 'The I Ching is not fortune-telling. It is a mirror for your deepest knowing. Ask a real question. Receive a reading that reflects the truth already within you.',
    highlight:
      '"The I Ching does not offer itself with proofs and results — it does not vaunt itself, nor is it easy to approach."',
    highlightAuthor: '— Carl Jung, Foreword to the I Ching, 1949',
  },
  {
    symbol: '☰',
    title: 'Trusted by\nThe Greatest Minds',
    subtitle: 'From Confucius to Carl Jung',
    body: 'Confucius called it his greatest teacher. Jung studied it for 30 years. Leibniz saw binary mathematics in it. Across every era, seekers have returned to the I Ching — and found answers.',
    highlight:
      '"For 30 years I have been interested in this oracle technique. It is one of the greatest secrets of Chinese philosophy."',
    highlightAuthor: '— C.G. Jung',
  },
  {
    symbol: '✦',
    title: 'Your Hexagram\nPersonality',
    subtitle: 'Discover your archetype — like MBTI, but ancient',
    body: 'Every question you ask reveals something about you. After just 3 readings, the oracle identifies your dominant archetype: Are you The Visionary (☰), The Nurturer (☷), or The Awakener (☳)?',
    highlight: 'Share your hexagram personality and let the oracle speak about who you truly are.',
  },
  {
    symbol: '◈',
    title: 'Your First Reading\nIs Free',
    subtitle: 'No card needed. Cast your first hexagram now.',
    body: 'Hold a genuine question in your mind — something you truly care about. The coins will fall, and the oracle will reflect what you need to hear right now.',
    highlight: 'The oracle guides, but you decide. You are not asking for a prediction — you are asking for perspective.',
    cta: 'Begin — Cast Your First Oracle',
  },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setCurrentSlide(idx);
  };

  const goNext = () => {
    const next = currentSlide + 1;
    scrollRef.current?.scrollTo({ x: next * W, animated: true });
    setCurrentSlide(next);
  };

  const handleFinish = async () => {
    await setOnboardingCompleted();
    onComplete();
  };

  const isLast = currentSlide === SLIDES.length - 1;

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
        bounces={false}
      >
        {SLIDES.map((slide, idx) => (
          <SlideView key={idx} slide={slide} index={idx} />
        ))}
      </ScrollView>

      {/* Progress dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, idx) => (
          <Animated.View
            key={idx}
            style={[
              styles.dot,
              idx === currentSlide && styles.dotActive,
            ]}
          />
        ))}
      </View>

      {/* CTA */}
      <View style={styles.bottom}>
        <TouchableOpacity
          style={[styles.primaryButton, isLast && styles.primaryButtonLast]}
          onPress={isLast ? handleFinish : goNext}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>
            {isLast ? (SLIDES[SLIDES.length - 1].cta ?? 'Begin') : 'Continue'}
          </Text>
        </TouchableOpacity>

        {!isLast && (
          <TouchableOpacity onPress={handleFinish} style={styles.skipButton}>
            <Text style={styles.skipText}>Skip intro</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function SlideView({ slide, index }: { slide: Slide; index: number }) {
  const isPersonality = index === 2;

  return (
    <View style={styles.slide}>
      <View style={styles.slideContent}>
        {/* Symbol */}
        {isPersonality ? (
          <View style={styles.personalitySymbolRow}>
            {['☰', '☷', '☳', '☵'].map((s) => (
              <View key={s} style={styles.personalitySymbolChip}>
                <Text style={styles.personalitySymbolText}>{s}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.symbolCircle}>
            <Text style={styles.symbol}>{slide.symbol}</Text>
          </View>
        )}

        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
        <Text style={styles.body}>{slide.body}</Text>

        <View style={styles.highlightBox}>
          <Text style={styles.highlight}>{slide.highlight}</Text>
          {slide.highlightAuthor && (
            <Text style={styles.highlightAuthor}>{slide.highlightAuthor}</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  slide: { width: W, flex: 1 },
  slideContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 20,
  },

  symbolCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  symbol: { fontSize: 44, color: GOLD },

  personalitySymbolRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  personalitySymbolChip: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  personalitySymbolText: { fontSize: 26, color: GOLD },

  title: {
    fontSize: 28,
    fontWeight: '300',
    color: LIGHT_GOLD,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 20,
  },
  body: {
    fontSize: 15,
    color: '#d4c9a8',
    lineHeight: 26,
    textAlign: 'center',
    marginBottom: 28,
  },
  highlightBox: {
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    padding: 16,
    borderRadius: 4,
    width: '100%',
  },
  highlight: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  highlightAuthor: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 0.5,
    marginTop: 4,
  },

  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(201,168,76,0.2)',
  },
  dotActive: {
    backgroundColor: GOLD,
    width: 24,
    borderRadius: 4,
  },

  bottom: {
    paddingHorizontal: 32,
    paddingBottom: 44,
    alignItems: 'center',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: GOLD,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  primaryButtonLast: {
    paddingVertical: 18,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BG,
    letterSpacing: 1,
  },
  skipButton: { paddingVertical: 8, paddingHorizontal: 20 },
  skipText: { fontSize: 12, color: '#444', letterSpacing: 1 },
});
