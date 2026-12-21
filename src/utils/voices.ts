import type { CustomRoutine } from '../types';

export interface VoiceOption {
  id: string;
  name: string; // 画面に表示する名前
  desc: string; // 声の特徴
  credit: string; // クレジット表記
  load: () => Promise<Record<string, string>>;
}

/** 選べる声の一覧（metan は本体に内蔵、ほかは必要なときだけ読み込む） */
export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'metan',
    name: '四国めたん（女性）',
    desc: '凛として落ち着いた、はきはきした声',
    credit: 'VOICEVOX:四国めたん',
    load: async () => (await import('./audioVoiceClips')).DEFAULT_VOICE_CLIPS_B64,
  },
  {
    id: 'takehiro',
    name: '玄野武宏（男性）',
    desc: '爽やかで聞き取りやすい若い男性の声',
    credit: 'VOICEVOX:玄野武宏',
    load: async () => (await import('./voiceSets/takehiro')).VOICE_SET_CLIPS,
  },
  {
    id: 'no7',
    name: 'No.7 アナウンス（女性）',
    desc: 'アナウンサー調で、指示がはっきり伝わる声',
    credit: 'VOICEVOX:No.7',
    load: async () => (await import('./voiceSets/no7')).VOICE_SET_CLIPS,
  },
  {
    id: 'whitecul',
    name: 'WhiteCUL たのしい（女性）',
    desc: '明るく高めの、楽しげな声',
    credit: 'VOICEVOX:WhiteCUL',
    load: async () => (await import('./voiceSets/whitecul')).VOICE_SET_CLIPS,
  },
  {
    id: 'zonko',
    name: 'ぞん子 覚醒（女性）',
    desc: '元気で抑揚が大きい、勢いのある声',
    credit: 'VOICEVOX:ぞん子',
    load: async () => (await import('./voiceSets/zonko')).VOICE_SET_CLIPS,
  },
  {
    id: 'akashi',
    name: '雀松朱司（男性）',
    desc: '低く力強い、迫力のある声',
    credit: 'VOICEVOX:雀松朱司',
    load: async () => (await import('./voiceSets/akashi')).VOICE_SET_CLIPS,
  },
];

export const DEFAULT_VOICE_ID = 'metan';

/** 実際に使う声：メニューで選んだ声 → 音声設定で選んだ声 → 標準の声 の順 */
export function resolveVoiceId(
  routine?: Pick<CustomRoutine, 'voiceId'> | null,
  defaultVoiceId?: string
): string {
  const valid = (id?: string) => !!id && VOICE_OPTIONS.some((v) => v.id === id);
  if (valid(routine?.voiceId)) return routine!.voiceId as string;
  if (valid(defaultVoiceId)) return defaultVoiceId as string;
  return DEFAULT_VOICE_ID;
}
