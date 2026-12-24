// 앱 아이콘에서 가져온 색: 하늘빛 바탕, 헤드폰의 파랑에서 보라로 이어지는 포인트.
export const colors = {
  bg: '#EDF6FF',
  skyTop: '#C4E4FF',
  surface: '#FFFFFF',
  surfaceHigh: '#E3EDFB',
  border: 'rgba(15, 23, 22, 0.09)',
  borderStrong: 'rgba(15, 23, 22, 0.18)',

  text: '#0F172A',
  textDim: '#475569',
  textFaint: '#64748B',

  accent: '#3565E8',
  accentEnd: '#6A55E0',
  accentSoft: '#2F4FC4',

  // 아이콘의 굽은 길
  road: '#3FB6B4',
  roadEnd: '#86D88A',

  ok: '#0B7F6B',
  danger: '#DC2626',
};

export const gradient = [colors.accent, colors.accentEnd];

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  pill: 999,
};

// 작은 대문자풍 라벨. 화면 전체에서 같은 톤을 유지한다.
export const label = {
  fontSize: 11,
  fontWeight: '700',
  letterSpacing: 1.4,
  color: colors.textFaint,
};
