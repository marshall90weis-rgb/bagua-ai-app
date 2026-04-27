import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { setOnboardingCompleted } from '../lib/storage';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    emoji: '☯',
    title: 'The I Ching',
    subtitle: 'A 3,000-Year-Old Oracle',
    body: 'The I Ching is an ancient Chinese wisdom text — not fortune-telling, but a mirror for your inner knowing. It helps you see your situation from the wisdom already within you.',
    highlight: '"The I Ching does not offer itself with proofs and results; it does not vaunt itself, nor is it easy to approach."\n— Carl Jung',
  },
  {
    emoji: '🧠',
    title: 'Trusted Across Millennia',
    subtitle: 'From Emperors to Einstein',
    body: 'Carl Jung studied the I Ching for over 30 years and wrote its definitive Western foreword. Confucius called it his greatest teacher. It has guided leaders, philosophers, and seekers across every era.',
    highlight: '"For 30 years I have been interested in this oracle technique, or method of exploring the unconscious."\n— C.G. Jung, 1949',
  },
  {
    emoji: '✨',
    title: 'How to Consult the Oracle',
    subtitle: 'It Starts with a Real Question',
    body: 'Hold a genuine question in your mind — something you truly care about. The coins will fall where they may, and the oracle will reflect what you need to hear right now.',
    highlight: 'The oracle guides, but you decide.\nYou are not asking for a prediction — you are asking for perspective.',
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
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setCurrentSlide(idx);
  };

  const goNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      const next = currentSlide + 1;
      scrollRef.current?.scrollTo({ x: next * SCREEN_WIDTH, animated: true });
      setCurrentSlide(next);
    }
  };

  const handleFinish = async () => {
    await setOnboardingCompleted();
    onComplete();
  };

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
      >
        {SLIDES.map((slide, idx) => (
          <View key={idx} style={styles.slide}>
            <View style={styles.slideContent}>
              <Text style={styles.emoji}>{slide.emoji}</Text>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>
              <Text style={styles.body}>{slide.body}</Text>
              <View style={styles.highlightBox}>
                <Text style={styles.highlight}>{slide.highlight}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Indicator */}
      <View style={styles.indicatorRow}>
        {SLIDES.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.dot,
              idx === currentSlide && styles.dotActive,
            ]}
          />
        ))}
      </View>

      {/* Bottom */}
      <View style={styles.bottom}>
        {currentSlide < SLIDES.length - 1 ? (
          <>
            <TouchableOpacity style={styles.nextButton} onPress={goNext} activeOpacity={0.8}>
              <Text style={styles.nextButtonText}>Continue</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleFinish} style={styles.skipButton}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.nextButton} onPress={handleFinish} activeOpacity={0.8}>
            <Text style={styles.nextButtonText}>Begin Your Journey</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
  },
  slideContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  emoji: {
    fontSize: 64,
    color: GOLD,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: '#E8C97A',
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#888',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 24,
  },
  body: {
    fontSize: 15,
    color: '#d4c9a8',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 32,
  },
  highlightBox: {
    backgroundColor: 'rgba(201,168,76,0.06)',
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
  },
  indicatorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 20,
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
    paddingBottom: 40,
    alignItems: 'center',
    gap: 12,
  },
  nextButton: {
    backgroundColor: GOLD,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A0A0F',
    letterSpacing: 2,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  skipText: {
    fontSize: 12,
    color: '#555',
    letterSpacing: 1,
  },
});
