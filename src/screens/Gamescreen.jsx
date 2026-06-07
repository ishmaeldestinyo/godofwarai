import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  PanResponder,
  Animated,
} from 'react-native';

const { width: SW, height: SH } = Dimensions.get('window');

// ─── Constants ────────────────────────────────────────────────────────────────
const PLAYER_W = 48;
const PLAYER_H = 48;
const BULLET_W = 5;
const BULLET_H = 18;
const ENEMY_SIZE = 38;
const ALIEN_SIZE = 40;
const HUD_H = 100;

const BULLET_SPEED = 12;
const FIRE_RATE_MS = 280;
const BASE_ENEMY_SPEED = 1.4;
const SPAWN_RATE_MS = 1400;

const ALIEN_COUNT = 3;
const ALIEN_LIVES = 3;

const ALIEN_Y = SH * 0.56;
const PLAYER_Y = SH * 0.78;
const SHIELD_LINE_Y = ALIEN_Y + ALIEN_SIZE + 12;

const ALIEN_DATA = [
  { emoji: '👽', color: '#00FF9D' },
  { emoji: '🛸', color: '#3D9BFF' },
  { emoji: '🌱', color: '#A3FF64' },
];
const ENEMY_EMOJIS = ['👹', '💀', '🤖', '☠️', '👻', '🦠'];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const rand = (min, max) => Math.random() * (max - min) + min;
const uid = (() => { let n = 0; return () => n++; })();

// ─── Static Star Background ───────────────────────────────────────────────────
const Stars = React.memo(() => {
  const stars = useRef(
    Array.from({ length: 70 }, () => ({
      id: uid(),
      x: rand(0, SW),
      y: rand(0, SH),
      r: rand(0.8, 2.5),
      op: rand(0.2, 0.85),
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
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: s.r,
            backgroundColor: '#E8F4FF',
            opacity: s.op,
          }}
        />
      ))}
    </View>
  );
});

// ─── Explosion Flash ──────────────────────────────────────────────────────────
const Flash = ({ x, y, onDone }) => {
  const anim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 0, duration: 350, useNativeDriver: true }).start(onDone);
  }, []);
  return (
    <Animated.Text style={[styles.flash, { left: x - 10, top: y - 10, opacity: anim }]}>
      💥
    </Animated.Text>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function GameScreen({ onGameOver }) {
  // Mutable game refs — not state, so updates don't re-render
  const playerX = useRef(SW / 2 - PLAYER_W / 2);
  const bulletsRef = useRef([]);
  const enemiesRef = useRef([]);
  const lastFired = useRef(0);
  const scoreRef = useRef(0);
  const isRunning = useRef(true);
  const pausedRef = useRef(false);
  const loopRef = useRef(null);
  const spawnRef = useRef(null);
  const waveRef = useRef(1);

  const [, forceRender] = useState(0);
  const tick = () => forceRender(n => n + 1);

  // Displayed state (updated sparingly)
  const [displayScore, setDisplayScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [flashes, setFlashes] = useState([]);

  // Alien colony data
  const aliens = useRef(
    Array.from({ length: ALIEN_COUNT }, (_, i) => ({
      id: i,
      x: (SW / (ALIEN_COUNT + 1)) * (i + 1) - ALIEN_SIZE / 2,
      y: ALIEN_Y,
      lives: ALIEN_LIVES,
      ...ALIEN_DATA[i % ALIEN_DATA.length],
      shake: new Animated.Value(0),
    }))
  ).current;

  const totalLives = useCallback(
    () => aliens.reduce((s, a) => s + a.lives, 0),
    [aliens]
  );

  const [displayLives, setDisplayLives] = useState(totalLives());

  // ─── PanResponder ─────────────────────────────────────────────────────────
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (_, gs) => {
        playerX.current = Math.max(0, Math.min(SW - PLAYER_W, gs.x0 - PLAYER_W / 2));
      },
      onPanResponderMove: (_, gs) => {
        playerX.current = Math.max(0, Math.min(SW - PLAYER_W, gs.moveX - PLAYER_W / 2));
      },
    })
  ).current;

  // ─── Fire bullet ──────────────────────────────────────────────────────────
  const fireBullet = useCallback(() => {
    const now = Date.now();
    if (now - lastFired.current >= FIRE_RATE_MS) {
      bulletsRef.current.push({
        id: uid(),
        x: playerX.current + PLAYER_W / 2 - BULLET_W / 2,
        y: PLAYER_Y - BULLET_H - 4,
      });
      lastFired.current = now;
    }
  }, []);

  // ─── Spawn enemy ──────────────────────────────────────────────────────────
  const spawnEnemy = useCallback(() => {
    if (!isRunning.current || pausedRef.current) return;
    const wave = waveRef.current;
    const spd = BASE_ENEMY_SPEED + wave * 0.3 + rand(0, 0.6);
    enemiesRef.current.push({
      id: uid(),
      x: rand(16, SW - ENEMY_SIZE - 16),
      y: -ENEMY_SIZE,
      emoji: ENEMY_EMOJIS[Math.floor(rand(0, ENEMY_EMOJIS.length))],
      speed: spd,
    });
  }, []);

  // ─── Game Loop ────────────────────────────────────────────────────────────
  useEffect(() => {
    const loop = () => {
      if (!isRunning.current) return;
      if (pausedRef.current) {
        loopRef.current = requestAnimationFrame(loop);
        return;
      }

      fireBullet();

      // Move bullets up
      bulletsRef.current = bulletsRef.current
        .map(b => ({ ...b, y: b.y - BULLET_SPEED }))
        .filter(b => b.y > -BULLET_H);

      // Move enemies down
      enemiesRef.current = enemiesRef.current.map(e => ({
        ...e,
        y: e.y + e.speed,
      }));

      // ── Bullet ↔ Enemy collisions ──
      const hitEnemies = new Set();
      const hitBullets = new Set();
      const newFlashes = [];

      for (const b of bulletsRef.current) {
        for (const e of enemiesRef.current) {
          if (hitEnemies.has(e.id) || hitBullets.has(b.id)) continue;
          if (
            b.x < e.x + ENEMY_SIZE &&
            b.x + BULLET_W > e.x &&
            b.y < e.y + ENEMY_SIZE &&
            b.y + BULLET_H > e.y
          ) {
            hitEnemies.add(e.id);
            hitBullets.add(b.id);
            scoreRef.current += 10 + waveRef.current * 2;
            newFlashes.push({ id: uid(), x: e.x + ENEMY_SIZE / 2, y: e.y });
          }
        }
      }

      if (hitEnemies.size > 0) {
        bulletsRef.current = bulletsRef.current.filter(b => !hitBullets.has(b.id));
        enemiesRef.current = enemiesRef.current.filter(e => !hitEnemies.has(e.id));
        setFlashes(f => [...f, ...newFlashes]);
        setDisplayScore(scoreRef.current);
        waveRef.current = Math.floor(scoreRef.current / 150) + 1;
      }

      // ── Enemy ↔ Alien collisions ──
      const hitEnemies2 = new Set();
      for (const e of enemiesRef.current) {
        for (const alien of aliens) {
          if (alien.lives <= 0) continue;
          if (
            e.x < alien.x + ALIEN_SIZE &&
            e.x + ENEMY_SIZE > alien.x &&
            e.y < alien.y + ALIEN_SIZE &&
            e.y + ENEMY_SIZE > alien.y
          ) {
            hitEnemies2.add(e.id);
            alien.lives -= 1;
            // Shake animation
            Animated.sequence([
              Animated.timing(alien.shake, { toValue: 8, duration: 60, useNativeDriver: true }),
              Animated.timing(alien.shake, { toValue: -8, duration: 60, useNativeDriver: true }),
              Animated.timing(alien.shake, { toValue: 0, duration: 60, useNativeDriver: true }),
            ]).start();
            break;
          }
        }
      }

      // ── Enemy leaves screen (missed) ──
      const escaped = new Set();
      for (const e of enemiesRef.current) {
        if (e.y > SH + 10) escaped.add(e.id);
      }

      if (hitEnemies2.size > 0 || escaped.size > 0) {
        enemiesRef.current = enemiesRef.current.filter(
          e => !hitEnemies2.has(e.id) && !escaped.has(e.id)
        );
        const lives = totalLives();
        setDisplayLives(lives);

        if (lives <= 0) {
          isRunning.current = false;
          clearInterval(spawnRef.current);
          setTimeout(() => onGameOver(scoreRef.current), 600);
          return;
        }
      }

      tick();
      loopRef.current = requestAnimationFrame(loop);
    };

    loopRef.current = requestAnimationFrame(loop);
    spawnRef.current = setInterval(spawnEnemy, SPAWN_RATE_MS);

    return () => {
      isRunning.current = false;
      cancelAnimationFrame(loopRef.current);
      clearInterval(spawnRef.current);
    };
  }, []);

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(p => !p);
  };

  const removeFlash = (id) => setFlashes(f => f.filter(x => x.id !== id));

  const wave = waveRef.current;

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Stars />

      {/* ── HUD ── */}
      <View style={styles.hud}>
        <View style={styles.hudBlock}>
          <Text style={styles.hudLabel}>SCORE</Text>
          <Text style={styles.hudValue}>{displayScore}</Text>
        </View>

        <View style={styles.hudCenter}>
          <Text style={styles.waveText}>WAVE {wave}</Text>
          <TouchableOpacity onPress={togglePause} style={styles.pauseBtn}>
            <Text style={styles.pauseIcon}>{paused ? '▶' : '⏸'}</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.hudBlock, { alignItems: 'flex-end' }]}>
          <Text style={styles.hudLabel}>SHIELDS</Text>
          <Text style={[styles.hudValue, displayLives <= 2 && styles.livesLow]}>
            {displayLives}
          </Text>
        </View>
      </View>

      {/* ── Divider ── */}
      <View style={styles.topDivider} />

      {/* ── Bullets ── */}
      {bulletsRef.current.map(b => (
        <View
          key={b.id}
          style={[styles.bullet, { left: b.x, top: b.y }]}
        />
      ))}

      {/* ── Enemies ── */}
      {enemiesRef.current.map(e => (
        <Text key={e.id} style={[styles.enemy, { left: e.x, top: e.y }]}>
          {e.emoji}
        </Text>
      ))}

      {/* ── Explosion flashes ── */}
      {flashes.map(f => (
        <Flash key={f.id} x={f.x} y={f.y} onDone={() => removeFlash(f.id)} />
      ))}

      {/* ── Alien colony ── */}
      <View style={styles.alienRow} pointerEvents="none">
        {aliens.map(alien => (
          <Animated.View
            key={alien.id}
            style={[styles.alienWrapper, { transform: [{ translateX: alien.shake }] }]}
          >
            <Text style={[styles.alienEmoji, alien.lives === 0 && { opacity: 0.15 }]}>
              {alien.lives > 0 ? alien.emoji : '💀'}
            </Text>
            {/* Health pips */}
            <View style={styles.healthRow}>
              {Array.from({ length: ALIEN_LIVES }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.pip,
                    i < alien.lives
                      ? { backgroundColor: alien.color }
                      : styles.pipDead,
                  ]}
                />
              ))}
            </View>
          </Animated.View>
        ))}
      </View>

      {/* ── Shield line ── */}
      <View style={[styles.shieldLine, { top: SHIELD_LINE_Y }]} pointerEvents="none" />

      {/* ── Player ship ── */}
      <View
        style={[styles.playerWrapper, { left: playerX.current, top: PLAYER_Y }]}
        pointerEvents="none"
      >
        <Text style={styles.playerEmoji}>🚀</Text>
        {/* Engine glow */}
        <View style={styles.engineGlow} />
      </View>

      {/* ── Pause Overlay ── */}
      {paused && (
        <View style={styles.pauseOverlay}>
          <Text style={styles.pauseTitle}>⏸ PAUSED</Text>
          <Text style={styles.pauseSub}>Mission on hold, Commander.</Text>
          <TouchableOpacity style={styles.resumeBtn} onPress={togglePause}>
            <Text style={styles.resumeBtnText}>▶ RESUME</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#040C1A',
    overflow: 'hidden',
  },

  // HUD
  hud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 14,
  },
  hudBlock: {
    minWidth: 80,
  },
  hudCenter: {
    alignItems: 'center',
    gap: 6,
  },
  hudLabel: {
    color: '#2A4A6A',
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  hudValue: {
    color: '#00FF9D',
    fontSize: 26,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  livesLow: {
    color: '#FF3D71',
  },
  waveText: {
    color: '#FFD700',
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
  pauseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#0E2E4A',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14,46,74,0.4)',
  },
  pauseIcon: {
    color: '#7A9CC0',
    fontSize: 14,
  },
  topDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#0A1F35',
  },

  // Bullets
  bullet: {
    position: 'absolute',
    width: BULLET_W,
    height: BULLET_H,
    backgroundColor: '#00FF9D',
    borderRadius: 3,
    shadowColor: '#00FF9D',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 6,
  },

  // Enemies
  enemy: {
    position: 'absolute',
    fontSize: ENEMY_SIZE,
    width: ENEMY_SIZE,
    height: ENEMY_SIZE,
  },

  // Explosions
  flash: {
    position: 'absolute',
    fontSize: 36,
  },

  // Alien colony
  alienRow: {
    position: 'absolute',
    top: ALIEN_Y - 4,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
  },
  alienWrapper: {
    alignItems: 'center',
    gap: 6,
  },
  alienEmoji: {
    fontSize: ALIEN_SIZE,
    width: ALIEN_SIZE + 4,
    textAlign: 'center',
  },
  healthRow: {
    flexDirection: 'row',
    gap: 5,
  },
  pip: {
    width: 9,
    height: 9,
    borderRadius: 5,
    shadowOpacity: 0.9,
    shadowRadius: 4,
  },
  pipDead: {
    backgroundColor: '#0E2E4A',
  },

  // Shield line
  shieldLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#3D9BFF',
    opacity: 0.15,
  },

  // Player
  playerWrapper: {
    position: 'absolute',
    width: PLAYER_W,
    height: PLAYER_H,
    alignItems: 'center',
  },
  playerEmoji: {
    fontSize: PLAYER_W,
    transform: [{ rotate: '-90deg' }],
  },
  engineGlow: {
    position: 'absolute',
    bottom: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6B35',
    opacity: 0.35,
  },

  // Pause overlay
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4,12,26,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  pauseTitle: {
    color: '#E8F4FF',
    fontSize: 38,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
  pauseSub: {
    color: '#3D5A7A',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 16,
  },
  resumeBtn: {
    backgroundColor: '#00FF9D',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 10,
    shadowColor: '#00FF9D',
    shadowOpacity: 0.5,
    shadowRadius: 16,
  },
  resumeBtnText: {
    color: '#040C1A',
    fontSize: 16,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
});