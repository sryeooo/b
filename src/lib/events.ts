/**
 * Japanese anniversaries shown in the calendar. Add your own lines freely!
 *   m = month (1-12), d = day, name = text, kind:
 *     'hol' = national holiday (red dot) · 'ev' = anniversary / seasonal (blue dot) · 'moe' = moe / otaku day (yellow dot)
 * Dates marked (verified) were checked against web sources; the rest are well-known fixed dates.
 */
export type JpEvent = { m: number; d: number; name: string; kind: 'hol' | 'ev' | 'moe' };
export const JP_EVENTS: JpEvent[] = [
  { m: 1, d: 1, name: '元日', kind: 'hol' }, { m: 1, d: 7, name: '七草', kind: 'ev' },
  { m: 2, d: 3, name: '節分', kind: 'ev' }, { m: 2, d: 11, name: '建国記念の日', kind: 'hol' }, { m: 2, d: 14, name: 'バレンタインデー', kind: 'ev' }, { m: 2, d: 23, name: '天皇誕生日', kind: 'hol' },
  { m: 3, d: 3, name: '耳の日', kind: 'moe' }, // (verified)
  { m: 3, d: 3, name: 'ひな祭り', kind: 'ev' },
  { m: 3, d: 9, name: 'ミクの日', kind: 'moe' }, { m: 3, d: 14, name: 'ホワイトデー', kind: 'ev' },
  { m: 4, d: 1, name: 'エイプリルフール', kind: 'ev' }, { m: 4, d: 29, name: '昭和の日', kind: 'hol' },
  { m: 5, d: 3, name: '憲法記念日', kind: 'hol' }, { m: 5, d: 4, name: 'みどりの日', kind: 'hol' }, { m: 5, d: 5, name: 'こどもの日', kind: 'hol' },
  { m: 5, d: 10, name: 'メイドの日', kind: 'moe' }, // (verified)
  { m: 5, d: 27, name: 'ドラゴンクエストの日', kind: 'moe' },
  { m: 7, d: 7, name: '七夕', kind: 'ev' }, { m: 7, d: 8, name: 'ガンダムの日', kind: 'moe' },
  { m: 8, d: 11, name: '山の日', kind: 'hol' },
  { m: 10, d: 1, name: 'メガネの日', kind: 'moe' }, // (verified)
  { m: 10, d: 10, name: '萌の日', kind: 'moe' }, // (verified)
  { m: 10, d: 22, name: 'アニメの日', kind: 'moe' }, { m: 10, d: 31, name: 'ハロウィン', kind: 'ev' },
  { m: 11, d: 3, name: '文化の日', kind: 'hol' }, { m: 11, d: 22, name: 'いいツインテールの日', kind: 'moe' }, { m: 11, d: 23, name: '勤労感謝の日', kind: 'hol' },
  { m: 12, d: 1, name: '映画の日', kind: 'ev' }, { m: 12, d: 3, name: 'プレイステーションの日', kind: 'moe' }, { m: 12, d: 7, name: '大雪', kind: 'ev' },
  { m: 12, d: 12, name: '漢字の日', kind: 'ev' }, { m: 12, d: 14, name: '忠臣蔵の日', kind: 'ev' }, { m: 12, d: 15, name: '年賀郵便特別扱い開始', kind: 'ev' },
  { m: 12, d: 22, name: '冬至', kind: 'ev' }, { m: 12, d: 24, name: 'クリスマスイブ', kind: 'ev' }, { m: 12, d: 25, name: 'クリスマス', kind: 'ev' },
  { m: 12, d: 28, name: '仕事納め', kind: 'ev' }, { m: 12, d: 31, name: '大晦日', kind: 'ev' },
];
/** The "moe days" list shown under the calendar (kind === 'moe'). */
export const MOE_DAYS = JP_EVENTS.filter((e) => e.kind === 'moe').sort((a, b) => a.m - b.m || a.d - b.d);
