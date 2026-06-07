import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const StarField = () => {
  const stars = useRef(
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
    }))
  ).current;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map(s => (
        <View
          key={s.id}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: s.size / 2,
            backgroundColor: '#E8F4FF',
            opacity: s.opacity,
          }}
        />
      ))}
    </View>
  );
};

export default function HomeScreen({ onPlay, highScore }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const scanlineAnim = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Pulse play button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // Float alien mascot
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -18, duration: 1600, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    ).start();

    // Scanline sweep
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanlineAnim, { toValue: height + 100, duration: 3500, useNativeDriver: true }),
        Animated.timing(scanlineAnim, { toValue: -100, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StarField />

      {/* Scanline effect */}
      <Animated.View
        style={[styles.scanline, { transform: [{ translateY: scanlineAnim }] }]}
        pointerEvents="none"
      />

      <Animated.View style={[styles.inner, { opacity: fadeIn }]}>

        {/* Badge */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>◈ SPACE DEFENSE PROTOCOL ◈</Text>
        </View>

        {/* Title */}
        <View style={styles.titleBlock}>
          <Text style={styles.titleSmall}>Abakali </Text>
          <Text style={styles.titleLarge}>WarLords</Text>
          <View style={styles.titleAccentRow}>
            <View style={styles.titleLine} />
            <Text style={styles.titleAccentDot}>◆</Text>
            <View style={styles.titleLine} />
          </View>
        </View>

        {/* Floating mascot */}
        <Animated.View style={[styles.mascotContainer, { transform: [{ translateY: floatAnim }] }]}>
          <Text style={styles.mascotEmoji}>👾</Text>
          <View style={styles.mascotShadow} />
        </Animated.View>

        {/* Mission brief card */}
        <View style={styles.missionCard}>
          <View style={styles.missionHeader}>
            <View style={styles.missionDot} />
            <Text style={styles.missionHeaderText}>MISSION BRIEF</Text>
            <View style={styles.missionDot} />
          </View>
          <Text style={styles.missionBody}>
            A hostile force threatens your alien{'\n'}
            colony. You are their last line of{'\n'}
            defense. Protect them at all costs.
          </Text>
        </View>

        {/* High score */}
        {highScore > 0 && (
          <View style={styles.highScoreRow}>
            <Text style={styles.hsLabel}>★ BEST SCORE</Text>
            <Text style={styles.hsValue}>{highScore.toLocaleString()}</Text>
          </View>
        )}

        {/* Deploy button */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], width: '100%' }}>
          <TouchableOpacity style={styles.deployBtn} onPress={onPlay} activeOpacity={0.85}>
            <Text style={styles.deployBtnText}>▶  DEPLOY NOW</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Controls hint */}
        <Text style={styles.hint}>DRAG to move  ·  Auto-fire enabled</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#00FF9D',
    opacity: 0.06,
  },
  inner: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 22,
  },
  badge: {
    borderWidth: 1,
    borderColor: '#0E2E4A',
    borderRadius: 40,
    paddingVertical: 5,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,255,157,0.04)',
  },
  badgeText: {
    color: '#00FF9D',
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 2,
  },
  titleSmall: {
    color: '#7A9CC0',
    fontSize: 15,
    fontFamily: 'monospace',
    letterSpacing: 10,
    fontWeight: '600',
  },
  titleLarge: {
    color: '#E8F4FF',
    fontSize: 51,
    fontWeight: '900',
    letterSpacing: 4,
    fontFamily: 'monospace',
    textShadowColor: '#00FF9D',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  titleAccentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  titleLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#00FF9D',
    opacity: 0.4,
    maxWidth: 70,
  },
  titleAccentDot: {
    color: '#00FF9D',
    fontSize: 10,
  },
  mascotContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotEmoji: {
    fontSize: 90,
  },
  mascotShadow: {
    width: 90,
    height: 16,
    borderRadius: 50,
    backgroundColor: '#00FF9D',
    opacity: 0.12,
    marginTop: -8,
    alignSelf: 'center',
  },
  missionCard: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#0E2E4A',
    borderRadius: 14,
    padding: 20,
    backgroundColor: 'rgba(10,31,53,0.5)',
    gap: 12,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  missionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#00FF9D',
  },
  missionHeaderText: {
    color: '#00FF9D',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 3,
    flex: 1,
  },
  missionBody: {
    color: '#7A9CC0',
    fontSize: 13,
    fontFamily: 'monospace',
    lineHeight: 22,
    textAlign: 'center',
  },
  highScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 30,
    backgroundColor: 'rgba(255,215,0,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.2)',
  },
  hsLabel: {
    color: '#FFD700',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  hsValue: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  deployBtn: {
    backgroundColor: '#00FF9D',
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#00FF9D',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 12,
  },
  deployBtnText: {
    color: '#050A18',
    fontSize: 17,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 5,
  },
  hint: {
    color: '#1A3A5C',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
});