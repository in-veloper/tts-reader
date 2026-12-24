import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { colors } from './theme';

// 앱 아이콘의 굽은 길. 서재에서는 오디오가 놓인 길, 재생 화면에서는 걸어온 만큼 칠해지는 길.

export const ROW_H = 88;
export const ROAD_W = 104;
const MID = ROAD_W / 2;
const SWING = 24;
const PERIOD = 6; // 여섯 줄에 한 번 굽이친다 — 줄마다 꺾이면 지그재그로 보인다
const JOIN = 12; // 이음매가 비지 않게 위아래로 조금 겹쳐 그린다

// row 는 소수도 된다. 0.5 가 첫 줄의 가운데.
const roadX = (row) => MID - SWING * Math.cos(((row - 0.5) * 2 * Math.PI) / PERIOD);

export const stopX = (index) => roadX(index + 0.5);

function RoadColors({ id }) {
  return (
    <Defs>
      <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor={colors.road} />
        <Stop offset="1" stopColor={colors.roadEnd} />
      </LinearGradient>
    </Defs>
  );
}

// 서재 한 줄만큼의 길. 줄 경계에서 기울기가 같아서 이어 붙이면 한 길로 보인다.
export function RoadPiece({ index, last }) {
  const h = ROW_H;
  const from = -JOIN / h;
  const to = last ? 0.5 : 1 + JOIN / h;
  const line = (a, b) =>
    Array.from({ length: 17 }, (_, i) => {
      const t = a + ((b - a) * i) / 16;
      return `${i ? 'L' : 'M'} ${roadX(index + t).toFixed(2)} ${(t * h).toFixed(2)}`;
    }).join(' ');
  return (
    <Svg width={ROAD_W} height={h + JOIN * 2} viewBox={`0 ${-JOIN} ${ROAD_W} ${h + JOIN * 2}`} style={{ position: 'absolute', left: 0, top: -JOIN }}>
      <Defs>
        <LinearGradient id="piece" gradientUnits="userSpaceOnUse" x1={MID - SWING - 10} y1="0" x2={MID + SWING + 10} y2="0">
          <Stop offset="0" stopColor={colors.road} />
          <Stop offset="1" stopColor={colors.roadEnd} />
        </LinearGradient>
      </Defs>
      <Path d={line(from, to)} stroke="url(#piece)" strokeWidth={20} strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

// 재생 화면의 길: 아래에서 위로 걷는다.
const VIEW_W = 360;
const VIEW_H = 318;
const CURVES = [
  [[70, 290], [70, 215], [300, 262], [300, 196]],
  [[300, 196], [300, 128], [92, 168], [92, 108]],
  [[92, 108], [92, 52], [250, 88], [250, 26]],
];
const ROAD = CURVES.map(
  ([a, b, c, d], i) => `${i ? '' : `M ${a}`} C ${b} ${c} ${d}`
).join(' ');

const POINTS = [];
CURVES.forEach(([a, b, c, d], n) => {
  for (let i = n ? 1 : 0; i <= 40; i += 1) {
    const t = i / 40;
    const u = 1 - t;
    const at = (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    const p = { x: at(0), y: at(1), len: 0 };
    const prev = POINTS[POINTS.length - 1];
    if (prev) p.len = prev.len + Math.hypot(p.x - prev.x, p.y - prev.y);
    POINTS.push(p);
  }
});
const LENGTH = POINTS[POINTS.length - 1].len;

export function Journey({ ratio }) {
  const run = LENGTH * Math.min(1, Math.max(0, ratio || 0));
  const here = POINTS.find((p) => p.len >= run) || POINTS[POINTS.length - 1];
  const end = POINTS[POINTS.length - 1];
  return (
    <View style={{ flex: 1 }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
        <Defs>
          <LinearGradient id="walk" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.accent} />
            <Stop offset="1" stopColor={colors.accentEnd} />
          </LinearGradient>
          <LinearGradient id="ahead" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.road} />
            <Stop offset="1" stopColor={colors.roadEnd} />
          </LinearGradient>
        </Defs>
        <Path d={ROAD} stroke="url(#ahead)" strokeWidth={34} strokeLinecap="round" fill="none" />
        <Path d={ROAD} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={2.4} strokeDasharray="9 10" fill="none" />
        {run > 1 && (
          <Path d={ROAD} stroke="url(#walk)" strokeWidth={34} strokeLinecap="round" strokeDasharray={`${run} ${LENGTH * 2}`} fill="none" />
        )}
        <Circle cx={end.x} cy={end.y} r={7} fill="#FFFFFF" />
        <Circle cx={here.x} cy={here.y} r={25} fill="#FFFFFF" />
        <Bars cx={here.x} cy={here.y} unit={2.1} />
      </Svg>
    </View>
  );
}

// 아이콘 가운데의 소리 막대 다섯 개
const BARS = [4, 8, 13, 8, 4];
function Bars({ cx, cy, unit }) {
  return BARS.map((h, i) => (
    <Rect
      key={i}
      x={cx + (i - 2) * unit * 2.9 - unit * 0.9}
      y={cy - (h * unit) / 2}
      width={unit * 1.8}
      height={h * unit}
      rx={unit * 0.9}
      fill={i < 2 ? colors.accent : colors.accentEnd}
    />
  ));
}

export function SoundMark({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Bars cx={14} cy={14} unit={1.9} />
    </Svg>
  );
}

// 만들기 화면 아래에 깔리는 언덕
export function Hill() {
  return (
    <View style={styles.hill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 360 520" preserveAspectRatio="none">
        <RoadColors id="hill" />
        <Path d="M0 46 C 70 2 150 4 220 28 C 280 48 325 44 360 22 V 520 H 0 Z" fill="url(#hill)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  hill: { position: 'absolute', left: -20, right: -20, top: -34, height: 520 },
});
