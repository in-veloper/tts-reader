import { useRef } from 'react';
import { Modal, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useAudioPlayerStatus } from 'expo-audio';

import {
  RATES,
  REPEAT_MODES,
  cycleRepeat,
  formatSeconds,
  next,
  player,
  previous,
  seekBy,
  seekTo,
  setRate,
  togglePlay,
  usePlayback,
} from './playback';
import { colors, gradient, radius } from './theme';
import { displayName } from './library';
import { Journey } from './Road';

const SLEEP_OPTIONS = [0, 10, 20, 30, 60];

export function MiniPlayer({ onPress }) {
  const { track } = usePlayback();
  const status = useAudioPlayerStatus(player);

  if (!track) return null;

  const ratio = status.duration > 0 ? status.currentTime / status.duration : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.mini, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.miniBody}>
        <View style={styles.miniText}>
          <Text style={styles.miniTitle} numberOfLines={1}>
            {displayName(track.name)}
          </Text>
          <Text style={styles.miniSub} numberOfLines={1}>
            {track.folder} · {formatSeconds(status.currentTime)} /{' '}
            {formatSeconds(status.duration)}
          </Text>
        </View>

        <Pressable onPress={togglePlay} hitSlop={10} style={styles.miniButton}>
          <Ionicons
            name={status.playing ? 'pause' : 'play'}
            size={20}
            color={colors.bg}
          />
        </Pressable>

        <Pressable onPress={next} hitSlop={10} style={styles.miniGhost}>
          <Ionicons name="play-skip-forward" size={18} color={colors.textDim} />
        </Pressable>
      </View>

      {/* 예전엔 카드 맨 위 가장자리에 붙어 있어서 둥근 모서리에 잘려 보였다 — 안쪽 아래로 옮긴다 */}
      <View style={styles.miniProgress}>
        <View style={[styles.miniProgressFill, { width: `${ratio * 100}%` }]} />
      </View>
    </Pressable>
  );
}

export function PlayerSheet({
  visible,
  onClose,
  sleepMinutes,
  onSleep,
  sleepRemaining,
}) {
  const { track, repeatIndex, rate } = usePlayback();
  const status = useAudioPlayerStatus(player);

  const insets = useSafeAreaInsets();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // 위쪽 머리 부분을 아래로 쓸면 닫힌다.
  const drag = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && g.dy > Math.abs(g.dx),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 60) closeRef.current?.();
      },
    })
  ).current;

  const repeat = REPEAT_MODES[repeatIndex];
  const ratio = status.duration > 0 ? status.currentTime / status.duration : 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <LinearGradient
        colors={[colors.skyTop, colors.bg, '#FFFFFF']}
        locations={[0, 0.5, 1]}
        style={[styles.full, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 18 }]}
      >
      <View {...drag.panHandlers}>
        <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="닫기" style={styles.close}>
          <Ionicons name="chevron-down" size={28} color={colors.text} />
        </Pressable>
        {track?.folder ? <Text style={styles.folder}>{track.folder}</Text> : null}
        <Text style={styles.title} numberOfLines={3}>
          {track ? displayName(track.name) : '재생 중인 파일이 없습니다'}
        </Text>
      </View>

      <View style={styles.journey}>
        <Journey ratio={ratio} />
      </View>

      <Slider
        style={styles.seek}
        value={status.currentTime}
        minimumValue={0}
        maximumValue={Math.max(status.duration, 1)}
        onSlidingComplete={seekTo}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.surfaceHigh}
        thumbTintColor={colors.accentSoft}
      />
      <View style={styles.times}>
        <Text style={styles.timeText}>{formatSeconds(status.currentTime)}</Text>
        <Text style={styles.timeText}>
          -{formatSeconds(Math.max(0, status.duration - status.currentTime))}
        </Text>
      </View>

      <View style={styles.controls}>
        <Control icon="play-skip-back" onPress={previous} />
        <Control icon="play-back" label="15" onPress={() => seekBy(-15)} />
        <Pressable onPress={togglePlay} style={({ pressed }) => pressed && { transform: [{ scale: 0.96 }] }}>
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.bigButton}>
            <Ionicons name={status.playing ? 'pause' : 'play'} size={34} color="#FFFFFF" style={!status.playing && { marginLeft: 4 }} />
          </LinearGradient>
        </Pressable>
        <Control icon="play-forward" label="15" onPress={() => seekBy(15)} />
        <Control icon="play-skip-forward" onPress={next} />
      </View>

      <View style={styles.optionRow}>
        <Option
          icon={repeat.icon}
          text={repeat.label}
          active={repeatIndex > 0}
          onPress={cycleRepeat}
        />
        <Option
          icon="speedometer-outline"
          text={`${rate}x`}
          active={rate !== 1}
          onPress={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}
        />
      </View>

      <View style={styles.sleepRow}>
        {SLEEP_OPTIONS.map((minutes) => (
          <Pressable
            key={minutes}
            onPress={() => onSleep(minutes)}
            style={[
              styles.sleepChip,
              sleepMinutes === minutes && styles.sleepChipActive,
            ]}
          >
            <Text
              style={[
                styles.sleepText,
                sleepMinutes === minutes && styles.sleepTextActive,
              ]}
            >
              {minutes === 0 ? '타이머 끔' : `${minutes}분`}
            </Text>
          </Pressable>
        ))}
      </View>

      {sleepRemaining ? (
        <Text style={styles.sleepNote}>{sleepRemaining} 뒤에 재생이 멈춥니다</Text>
      ) : null}
      </LinearGradient>
    </Modal>
  );
}

function Control({ icon, label, onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={styles.control}>
      <Ionicons name={icon} size={22} color={colors.text} />
      {label ? <Text style={styles.controlLabel}>{label}</Text> : null}
    </Pressable>
  );
}

function Option({ icon, text, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, active && styles.optionActive]}
    >
      <Ionicons
        name={icon}
        size={17}
        color={active ? colors.accentSoft : colors.textDim}
      />
      <Text style={[styles.optionText, active && { color: colors.accentSoft }]}>
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mini: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    overflow: 'hidden',
  },
  miniProgress: {
    height: 4,
    marginHorizontal: 18,
    marginBottom: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
    overflow: 'hidden',
  },
  miniProgressFill: { height: 4, borderRadius: radius.pill, backgroundColor: colors.road },
  miniBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 18,
    paddingRight: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },
  miniText: { flex: 1 },
  miniTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  miniSub: { color: colors.textFaint, fontSize: 11, marginTop: 2 },
  miniButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  miniGhost: { padding: 6 },

  full: { flex: 1, paddingHorizontal: 24 },
  close: { alignSelf: 'flex-start', marginLeft: -4, marginBottom: 14 },
  folder: { color: colors.accentSoft, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  title: { color: colors.text, fontFamily: 'Pretendard-Bold', fontSize: 25, lineHeight: 33, letterSpacing: -0.6 },
  journey: { flex: 1, minHeight: 120, marginVertical: 14 },

  seek: { marginHorizontal: -8 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { color: colors.textDim, fontSize: 13, fontVariant: ['tabular-nums'] },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingHorizontal: 2,
  },
  control: { alignItems: 'center', padding: 8 },
  controlLabel: { color: colors.textDim, fontSize: 11, marginTop: 1 },
  bigButton: {
    width: 78,
    height: 78,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },

  optionRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionActive: { borderColor: colors.accent },
  optionText: { color: colors.textDim, fontSize: 13, fontWeight: '700' },

  sleepRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  sleepChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
  },
  sleepChipActive: { backgroundColor: colors.accent },
  sleepText: { color: colors.textDim, fontSize: 12, fontWeight: '600' },
  sleepTextActive: { color: '#fff' },
  sleepNote: {
    color: colors.textFaint,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },
});
