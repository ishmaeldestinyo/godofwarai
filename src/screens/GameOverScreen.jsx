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
    Array.from({ length: 55 }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.2,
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

// Animated score counter
const CountUp = ({ value, style }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = React.useState(0);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value,
      duration: 900,
      useNativeDriver: false,
    }).start();
    const listener = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    return () => anim.removeListener(listener);
  }, [value]);

  return <Text style={style}>{display.toLocaleString()}</Text>;
};

export default function GameOverScreen({ score, highScore, onReplay, onHome }) {
  const isNewHigh = score > 0 && score >= highScore;

  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(60)).current;
  const iconScale = useRef(new Animated.Value(0)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(iconScale, { toValue: 1, tension: 60, friction: 6, useNativeDriver: true }),
      ]),
      Animated.timing(slideUp, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();

    if (isNewHigh) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(badgePulse, { toValue: 1.08, duration: 600, useNativeDriver: true }),
          Animated.timing(badgePulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    }
  }, []);

  const getRank = () => {
    if (score === 0) return { label: 'RECRUIT', color: '#3D5A7A', emoji: '🌑' };
    if (score < 100) return { label: 'CADET', color: '#7A9CC0', emoji: '🌒' };
    if (score < 300) return { label: 'GUARDIAN', color: '#3D9BFF', emoji: '⭐' };
    if (score < 600) return { label: 'COMMANDER', color: '#00FF9D', emoji: '🌟' };
    if (score < 1000) return { label: 'ADMIRAL', color: '#FFD700', emoji: '💫' };
    return { label: 'LEGEND', color: '#FF3D71', emoji: '🏆' };
  };

  const rank = getRank();

  return (
    <View style={styles.container}>
      <StarField />

      {/* Red vignette */}
      <View style={styles.vignette} pointerEvents="none" />

      <Animated.View style={[styles.content, { opacity: fadeIn }]}>

        {/* Icon */}
        <Animated.Text style={[styles.bigIcon, { transform: [{ scale: iconScale }] }]}>
          💥
        </Animated.Text>

        {/* Title */}
        <Animated.View style={{ transform: [{ translateY: slideUp }] }}>
          <Text style={styles.failedLabel}>MISSION FAILED</Text>
          <Text style={styles.failedSub}>
            The colony has fallen, Commander.
          </Text>
        </Animated.View>

        {/* Rank badge */}
        <Animated.View style={[styles.rankBadge, { borderColor: rank.color, transform: [{ scale: isNewHigh ? badgePulse : new Animated.Value(1) }] }]}>
          <Text style={styles.rankEmoji}>{rank.emoji}</Text>
          <Text style={[styles.rankLabel, { color: rank.color }]}>{rank.label}</Text>
        </Animated.View>

        {/* Score card */}
        <Animated.View style={[styles.card, { transform: [{ translateY: slideUp }] }]}>
          {/* Score row */}
          <View style={styles.cardRow}>
            <View>
              <Text style={styles.cardLabel}>YOUR SCORE</Text>
              <CountUp value={score} style={styles.cardScore} />
            </View>
            <View style={[styles.cardDividerV]} />
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.cardLabel}>BEST SCORE</Text>
              <Text style={styles.cardBest}>{highScore.toLocaleString()}</Text>
            </View>
          </View>

          {/* New high banner */}
          {isNewHigh && (
            <Animated.View style={[styles.newHighBanner, { transform: [{ scale: badgePulse }] }]}>
              <Text style={styles.newHighText}>🏆  NEW HIGH SCORE!</Text>
            </Animated.View>
          )}
        </Animated.View>

        {/* Tips */}
        <Animated.View style={[styles.tipBox, { transform: [{ translateY: slideUp }], opacity: fadeIn }]}>
          <Text style={styles.tipLabel}>◈ TIP</Text>
          <Text style={styles.tipText}>
            {score < 100
              ? 'Stay centered — enemies can come from any side!'
              : score < 300
              ? 'Higher waves spawn faster enemies. Prioritize threats near your aliens.'
              : 'You\'re getting good! Each wave gets stronger — keep going!'}
          </Text>
        </Animated.View>

        {/* Actions */}
        <Animated.View style={[styles.actions, { transform: [{ translateY: slideUp }] }]}>
          <TouchableOpacity style={styles.replayBtn} onPress={onReplay} activeOpacity={0.85}>
            <Text style={styles.replayText}>↺  TRY AGAIN</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeBtn} onPress={onHome} activeOpacity={0.8}>
            <Text style={styles.homeText}>⌂  MAIN MENU</Text>
          </TouchableOpacity>
        </Animated.View>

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
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FF3D71',
    opacity: 0.04,
  },
  content: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 26,
    gap: 20,
  },
  bigIcon: {
    fontSize: 76,
  },
  failedLabel: {
    color: '#FF3D71',
    fontSize: 34,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 3,
    textAlign: 'center',
    textShadowColor: '#FF3D71',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  failedSub: {
    color: '#3D5A7A',
    fontSize: 12,
    fontFamily: 'monospace',
    textAlign: 'center',
    marginTop: 6,
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 40,
    paddingVertical: 8,
    paddingHorizontal: 22,
    backgroundColor: 'rgba(14,46,74,0.3)',
  },
  rankEmoji: { fontSize: 18 },
  rankLabel: {
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  card: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#0E2E4A',
    borderRadius: 16,
    padding: 24,
    backgroundColor: 'rgba(10,31,53,0.5)',
    gap: 16,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    color: '#2A4A6A',
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 3,
    marginBottom: 4,
  },
  cardScore: {
    color: '#00FF9D',
    fontSize: 38,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  cardBest: {
    color: '#FFD700',
    fontSize: 38,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  cardDividerV: {
    width: 1,
    height: 50,
    backgroundColor: '#0E2E4A',
  },
  newHighBanner: {
    backgroundColor: 'rgba(255,215,0,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'center',
  },
  newHighText: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  tipBox: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#0E2E4A',
    borderRadius: 12,
    padding: 16,
    backgroundColor: 'rgba(61,155,255,0.04)',
    gap: 8,
  },
  tipLabel: {
    color: '#3D9BFF',
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  tipText: {
    color: '#5A7A9A',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 20,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  replayBtn: {
    backgroundColor: '#00FF9D',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#00FF9D',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  replayText: {
    color: '#040C1A',
    fontSize: 16,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
  homeBtn: {
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#0E2E4A',
    backgroundColor: 'rgba(14,46,74,0.3)',
  },
  homeText: {
    color: '#7A9CC0',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
});