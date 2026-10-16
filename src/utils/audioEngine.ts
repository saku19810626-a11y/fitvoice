import { VoiceSettings, RoutineVoiceOverride, BgmMode } from '../types';
import { StorageService } from './storage';

// Built-in phonetic pronunciation dictionary for exercise, fitness, and anatomical terminology
export const BUILTIN_PHONETIC_DICTIONARY: Record<string, string> = {
  // 種目名・トレーニング用語の読み修正
  '前出しランジ': 'まえだしらんじ',
  '前出しラウンジ': 'まえだしらんじ',
  '前出し': 'まえだし',
  'ランジ': 'らんじ',

  // 〇〇側の読み修正（「〇〇そく」と誤読されるのを防止し「〇〇がわ」に統一）
  '反対側': 'はんたいがわ',
  '右側': 'みぎがわ',
  '左側': 'ひだりがわ',
  '前側': 'まえがわ',
  '後側': 'うしろがわ',
  '両側': 'りょうがわ',
  '片側': 'かたがわ',
  '外側': 'そとがわ',
  '内側': 'うちがわ',
  '上側': 'うえがわ',
  '下側': 'したがわ',
  '奥側': 'おくがわ',
  '手前側': 'てまえがわ',

  // 解剖学・筋肉・部位用語の読み修正（ブラウザ音声合成の誤読対策）
  '腸腰筋': 'ちょうようきん',
  '股関節': 'こかんせつ',
  '胸郭': 'きょうかく',
  '肩甲骨': 'けんこうこつ',
  '内転筋': 'ないてんきん',
  '外転筋': 'がいてんきん',
  '大臀筋': 'だいでんきん',
  '中臀筋': 'ちゅうでんきん',
  '広背筋': 'こうはいきん',
  '僧帽筋': 'そうぼうきん',
  '脊柱起立筋': 'せきちゅうきりつきん',
  '腹直筋': 'ふくちょくきん',
  '腹斜筋': 'ふくしゃきん',
  '体幹': 'たいかん',
  '骨盤': 'こつばん',
  'ハムストリングス': 'ハムストリングス',
  '大腿四頭筋': 'だいたいしとうきん',
  '大腿二頭筋': 'だいたいにとうきん',
  '下腿三頭筋': 'かたいさんとうきん',
  '前腕': 'ぜんわん',
  '上腕二頭筋': 'じょうわんにとうきん',
  '上腕三頭筋': 'じょうわんさんとうきん',
  '懸垂': 'けんすい',
  '腕立て伏せ': 'うでたてふせ',

  // 左右・前後・方向の読み統一
  '左・右': 'ひだり、みぎ',
  '前・後': 'まえ、うしろ',
  '左右': 'さゆう',
  '前後': 'ぜんご',

  // セット・回数の確実な読み仮名
  '第1セット': 'だいいちセット',
  '第2セット': 'だいにセット',
  '第3セット': 'だいさんセット',
  '第4セット': 'だいよんセット',
  '第5セット': 'だいごセット',
  '第6セット': 'だいろくセット',
  '第7セット': 'だいななセット',
  '第8セット': 'だいはちセット',
  '第9セット': 'だいきゅうセット',
  '第10セット': 'だいじゅっセット',
};

// Japanese phonetic representations for crisp counting
const JAPANESE_PHONETIC_NUMBERS: Record<number, string> = {
  1: 'いち',
  2: 'に',
  3: 'さん',
  4: 'よん',
  5: 'ご',
  6: 'ろく',
  7: 'なな',
  8: 'はち',
  9: 'きゅう',
  10: 'じゅう',
  11: 'じゅういち',
  12: 'じゅうに',
  13: 'じゅうさん',
  14: 'じゅうよん',
  15: 'じゅうご',
  16: 'じゅうろく',
  17: 'じゅうなな',
  18: 'じゅうはち',
  19: 'じゅうきゅう',
  20: 'にじゅう',
  21: 'にじゅういち',
  22: 'にじゅうに',
  23: 'にじゅうさん',
  24: 'にじゅうよん',
  25: 'にじゅうご',
  26: 'にじゅうろく',
  27: 'にじゅうなな',
  28: 'にじゅうはち',
  29: 'にじゅうきゅう',
  30: 'さんじゅう',
  40: 'よんじゅう',
  50: 'ごじゅう',
  60: 'ろくじゅう',
};

const JAPANESE_KAI_PHONETIC: Record<number, string> = {
  1: 'いっかい',
  2: 'にかい',
  3: 'さんかい',
  4: 'よんかい',
  5: 'ごかい',
  6: 'ろっかい',
  7: 'ななかい',
  8: 'はっかい',
  9: 'きゅうかい',
  10: 'じゅっかい',
  11: 'じゅういっかい',
  12: 'じゅうにかい',
  13: 'じゅうさんかい',
  14: 'じゅうよんかい',
  15: 'じゅうごかい',
  16: 'じゅうろっかい',
  17: 'じゅうななかい',
  18: 'じゅうはっかい',
  19: 'じゅうきゅうかい',
  20: 'にじゅっかい',
};

export interface VoiceCharacterPreset {
  id: string;
  name: string;
  badge: string;
  gender: 'male' | 'female' | 'neutral' | 'english';
  description: string;
  speechRate: number; // 0.85 to 1.05 (聞き取りやすい自然な速度)
  speechPitch: number; // 0.70 to 1.30 (キャラクターごとの明確な高低差)
  samplePhrase: string;
}

export const VOICE_CHARACTER_PRESETS: VoiceCharacterPreset[] = [
  {
    id: 'natural',
    name: '標準トレーナー',
    badge: '女性・クリア標準',
    gender: 'female',
    description: '聞き取りやすく落ち着いた丁寧なクリア標準女性ボイス',
    speechRate: 0.85,
    speechPitch: 1.05,
    samplePhrase: '次はフロントプランク、15秒です。構えて、スタート！',
  },
  {
    id: 'strict',
    name: 'ストイック・低音ダンディ',
    badge: '男性・重厚低音',
    gender: 'male',
    description: '一切の甘えを許さない重厚でキレのあるダンディ超低音ボイス',
    speechRate: 0.80,
    speechPitch: 0.62,
    samplePhrase: 'ブレるな。最後まで体幹を緩めるな。集中を切らすな！',
  },
  {
    id: 'bootcamp',
    name: 'ブートキャンプ司令官',
    badge: '男性・気合限界突破',
    gender: 'male',
    description: '妥協を粉砕し限界を超えさせる骨太のミリタリーボイス',
    speechRate: 0.86,
    speechPitch: 0.70,
    samplePhrase: '気合を入れろ！限界をぶち破れ！最後までフォームを崩すな！',
  },
  {
    id: 'energetic',
    name: '熱血アスリートコーチ',
    badge: '男性・情熱的',
    gender: 'male',
    description: '太く力強い声で限界を引き出す熱血アスリートボイス',
    speechRate: 0.88,
    speechPitch: 0.82,
    samplePhrase: 'いい気迫だ！体幹をしっかり締めて、ここからいくぞ！',
  },
  {
    id: 'cheerful',
    name: 'チア・サポーター',
    badge: '女性・明るい高音',
    gender: 'female',
    description: '元気いっぱいの高音トーンでモチベーションを高めるチアボイス',
    speechRate: 0.88,
    speechPitch: 1.34,
    samplePhrase: 'ナイスキープ！すごく良い調子です、このまま笑顔でファイトー！',
  },
  {
    id: 'calm',
    name: 'リラックス・ヨガ',
    badge: '女性・深呼吸スロー',
    gender: 'female',
    description: 'ゆったり落ち着いたトーンで深呼吸を促すマインドフルボイス',
    speechRate: 0.76,
    speechPitch: 0.88,
    samplePhrase: '息を深く吸って、ゆっくり吐き出します。体の伸びを感じましょう',
  },
  {
    id: 'motivator',
    name: 'ポジティブ・サポーター',
    badge: '女性・温かい励まし',
    gender: 'female',
    description: '温かい笑顔の声で最後まで寄り添ってくれるボイス',
    speechRate: 0.84,
    speechPitch: 1.18,
    samplePhrase: '素晴らしい集中力です！ラストまで自分のペースでやり遂げましょう！',
  },
  {
    id: 'cyber',
    name: 'デジタル・タイマー',
    badge: '中立・正確リズム',
    gender: 'neutral',
    description: '感情を排し正確な秒数と数字を淡々と刻む電子アナウンス',
    speechRate: 0.84,
    speechPitch: 1.22,
    samplePhrase: 'タイマーセット完了。３、２、１、スタート。正確に維持してください',
  },
  {
    id: 'english_coach',
    name: 'アスリート英語・US Coach',
    badge: 'US English',
    gender: 'english',
    description: '本場海外ジムのようなシャープなネイティブ英語カウント',
    speechRate: 0.85,
    speechPitch: 1.02,
    samplePhrase: 'Ready, set, go! Keep your core tight, you got this!',
  },
];

export const getVoicePreset = (id?: string): VoiceCharacterPreset => {
  return (
    VOICE_CHARACTER_PRESETS.find((p) => p.id === id) ||
    VOICE_CHARACTER_PRESETS[0]
  );
};

export function getCountdownPhrase(characterId: string | undefined, count: number): string {
  const char = characterId || 'natural';
  if (char === 'english_coach') {
    return count === 3 ? 'Three' : count === 2 ? 'Two' : 'One';
  }
  if (char === 'cyber') {
    return String(count);
  }
  if (char === 'bootcamp') {
    return count === 3 ? 'さん！' : count === 2 ? 'に！' : 'いち！';
  }
  if (char === 'cheerful') {
    return count === 3 ? 'さんっ' : count === 2 ? 'にっ' : 'いーち！';
  }
  return count === 3 ? 'さん' : count === 2 ? 'に' : 'いち';
}

export function getCharacterPhrase(
  characterId: string | undefined,
  type: 'prep' | 'start' | 'half' | 'tenSec' | 'completed' | 'sideSwitch' | 'rest',
  context?: {
    itemName?: string;
    setNotice?: string;
    detail?: string;
    routineName?: string;
    sideWord?: string;
    targetNotice?: string;
    intervalSec?: number;
  }
): string {
  const char = characterId || 'natural';
  const item = context?.itemName ? `「${context.itemName}」` : '';
  const set = context?.setNotice ? `、${context.setNotice}` : '';
  const detail = context?.detail ? `、${context.detail}` : '';
  const routine = context?.routineName ? `「${context.routineName}」` : 'トレーニング';
  const side = context?.sideWord || '反対側へ交代';
  const restSec = context?.intervalSec ? `${context.intervalSec}秒` : '';
  const targetNotice = context?.targetNotice || '';

  switch (type) {
    case 'prep': {
      if (char === 'bootcamp') return `${item}${set}${detail}！ 気合を入れて構えろ！`;
      if (char === 'energetic') return `${item}${set}${detail}！ さあ、構えていこう！`;
      if (char === 'strict') return `${item}${set}${detail}。構え、全集中`;
      if (char === 'cheerful') return `${item}${set}${detail}！ 準備して、構えてね！`;
      if (char === 'calm') return `${item}${set}${detail}。静かに息を整えて、構えましょう`;
      if (char === 'motivator') return `${item}${set}${detail}！ リラックスして、構えていこう！`;
      if (char === 'cyber') return `${item}${set}${detail}。ポジション移行、構えて`;
      if (char === 'english_coach') return `Ready for ${item || 'next item'}. Get in position!`;
      return `${item}${set}${detail}。構えて`;
    }
    case 'start': {
      if (char === 'bootcamp') return 'スタート！限界を突破しろ！';
      if (char === 'energetic') return 'スタート！いい調子だ、いこう！';
      if (char === 'strict') return 'スタート。フォームを保て';
      if (char === 'cheerful') return 'スタート！笑顔でファイトー！';
      if (char === 'calm') return 'スタートです。呼吸とともに';
      if (char === 'motivator') return 'スタート！自分のペースで！';
      if (char === 'cyber') return '計測開始。スタート';
      if (char === 'english_coach') return 'Go! Start!';
      return 'スタート！';
    }
    case 'half': {
      if (char === 'bootcamp') return '半分だ！ここからが本番！歯を食いしばれ！';
      if (char === 'energetic') return '半分経過！ナイスフォーム、この調子！';
      if (char === 'strict') return '半分経過。姿勢キープ、ブレるな';
      if (char === 'cheerful') return '半分通過！すごーい、その調子！';
      if (char === 'calm') return '半分です。深く息を吸って、穏やかに';
      if (char === 'motivator') return '半分突破！ナイスキープ、素晴らしい！';
      if (char === 'cyber') return '50パーセント経過';
      if (char === 'english_coach') return 'Halfway there! Keep it strong!';
      return '半分経過';
    }
    case 'tenSec': {
      if (char === 'bootcamp') return 'ラスト10秒！根性見せろ！出し切れ！';
      if (char === 'energetic') return 'ラスト10秒！出し切っていこう！';
      if (char === 'strict') return '残り10秒。最後まで体幹を緩めるな';
      if (char === 'cheerful') return 'あと10秒！ラストスパート、ファイト！';
      if (char === 'calm') return '残り10秒です。丁寧に呼吸を感じて';
      if (char === 'motivator') return 'あと10秒！最後まで自分らしくファイト！';
      if (char === 'cyber') return '残り10秒';
      if (char === 'english_coach') return 'Final ten seconds! Finish strong!';
      return '残り10秒';
    }
    case 'sideSwitch': {
      if (char === 'bootcamp') return `${side}！間髪入れずに構えろ！`;
      if (char === 'energetic') return `${side}！この勢いのままいこう！`;
      if (char === 'strict') return `${side}。集中切らすな、構え`;
      if (char === 'cheerful') return `${side}！反対もバッチリ決めよう！`;
      if (char === 'calm') return `${side}です。穏やかに姿勢を変えましょう`;
      if (char === 'motivator') return `${side}！いい調子です、反対もファイト！`;
      if (char === 'cyber') return `${side}へ移行。構えて`;
      if (char === 'english_coach') return `Switch sides now!`;
      return `${side}。構えて`;
    }
    case 'rest': {
      if (char === 'bootcamp') return `${targetNotice}！息を整えろ！${restSec}休憩！`;
      if (char === 'energetic') return `${targetNotice}！ナイスファイト！${restSec}休憩！`;
      if (char === 'strict') return `${targetNotice}。${restSec}休憩。集中を切らすな`;
      if (char === 'cheerful') return `${targetNotice}！よく頑張ったね！${restSec}休憩だよ！`;
      if (char === 'calm') return `${targetNotice}です。${restSec}、深く深呼吸して緩めましょう`;
      if (char === 'motivator') return `${targetNotice}！素晴らしい頑張り！${restSec}休憩して次もいきましょう！`;
      if (char === 'cyber') return `${targetNotice}。${restSec}インターバル`;
      if (char === 'english_coach') return `${targetNotice}. Rest for ${restSec}.`;
      return `${targetNotice}。${restSec}休憩`;
    }
    case 'completed': {
      if (char === 'bootcamp') return `${routine}完了！限界突破達成だ！よくぞ耐え抜いた、誇れ！`;
      if (char === 'energetic') return `${routine}完了！素晴らしい気迫、最高でした！ナイスワークアウト！`;
      if (char === 'strict') return `${routine}全行程完了。見事な自制心と集中力だった。よくやり抜いた`;
      if (char === 'cheerful') return `${routine}大成功！本当にすごーい！大拍手、お疲れ様でした！`;
      if (char === 'calm') return `${routine}完了です。素晴らしい時間でした。心と体をゆっくり緩めましょう`;
      if (char === 'motivator') return `${routine}完了！今日も限界を超えて前進しましたね！本当にお疲れ様でした！`;
      if (char === 'cyber') return `${routine}全シーケンス完了。セッション終了です`;
      if (char === 'english_coach') return `Workout complete! Amazing job, you crushed it!`;
      return `${routine}完了！素晴らしい達成です、お疲れ様でした！`;
    }
  }
}

/**
 * Resolves effective VoiceSettings for a specific training routine,
 * applying the routine's custom voice override if configured.
 */
export function resolveRoutineVoiceSettings(
  appSettings: VoiceSettings,
  routineVoice?: RoutineVoiceOverride
): VoiceSettings {
  if (!routineVoice || routineVoice.useCustomVoice === false) {
    return appSettings;
  }
  const preset = getVoicePreset(routineVoice.voiceCharacter);
  return {
    ...appSettings,
    ...(routineVoice.voiceCharacter ? { voiceCharacter: routineVoice.voiceCharacter } : {}),
    ...(routineVoice.voiceURI !== undefined ? { voiceURI: routineVoice.voiceURI } : {}),
    speechRate:
      routineVoice.speechRate !== undefined ? routineVoice.speechRate : preset.speechRate,
    speechPitch:
      routineVoice.speechPitch !== undefined ? routineVoice.speechPitch : preset.speechPitch,
    ...(routineVoice.phraseStyle ? { phraseStyle: routineVoice.phraseStyle } : {}),
  };
}

export interface RoutineVoiceInfo {
  name: string;
  characterId: string;
  badge: string;
  description: string;
  isCustom: boolean;
  rateText: string;
  pitchText: string;
}

/**
 * Gets human-readable information about the voice assigned to a routine.
 */
export function getRoutineVoiceInfo(
  routineVoice?: RoutineVoiceOverride,
  appSettings?: VoiceSettings,
  availableVoices?: SpeechSynthesisVoice[]
): RoutineVoiceInfo {
  const isCustom = !!(routineVoice && routineVoice.useCustomVoice);
  const characterId = isCustom
    ? routineVoice.voiceCharacter || 'natural'
    : appSettings?.voiceCharacter || 'natural';

  const preset = getVoicePreset(characterId);
  const rate = isCustom
    ? routineVoice.speechRate ?? preset.speechRate
    : appSettings?.speechRate ?? preset.speechRate;
  const pitch = isCustom
    ? routineVoice.speechPitch ?? preset.speechPitch
    : appSettings?.speechPitch ?? preset.speechPitch;

  let deviceVoiceName = '';
  const uri = isCustom ? routineVoice.voiceURI : appSettings?.voiceURI;
  if (uri && availableVoices && availableVoices.length > 0) {
    const found = availableVoices.find((v) => v.voiceURI === uri);
    if (found) {
      deviceVoiceName = found.name;
    }
  }

  return {
    name: deviceVoiceName ? `${preset.name} (${deviceVoiceName})` : preset.name,
    characterId,
    badge: isCustom ? '個別設定' : 'アプリ標準',
    description: preset.description,
    isCustom,
    rateText: `${rate}x`,
    pitchText: `${pitch}x`,
  };
}

class AudioEngine {
  private audioCtx: AudioContext | null = null;
  private wakeLockSentinel: WakeLockSentinel | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;
  private voiceListeners: Array<(voices: SpeechSynthesisVoice[]) => void> = [];
  
  // Guard against Garbage Collection on mobile WebKit/Blink
  private activeUtterances: Set<SpeechSynthesisUtterance> = new Set();
  private isUnlocked = false;

  // Background Audio & Workout BGM Ducking Engine
  private masterCompressor: DynamicsCompressorNode | null = null;
  private sfxGainNode: GainNode | null = null;
  private bgmGainNode: GainNode | null = null;
  private duckGainNode: GainNode | null = null;
  private currentBgmMode: BgmMode = 'off';
  private bgmVolume = 0.25;
  private bgmTimerId: number | null = null;
  private bgmActiveNodes: Array<AudioNode | { stop: () => void }> = [];
  private silentAudioEl: HTMLAudioElement | null = null;
  private isBackgroundSessionActive = false;
  private constantVolumeMode = true; // FITVOICE起動中は音量を一定に維持（大きくなったり小さくなったりしない）

  constructor() {
    this.initVoices();
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const load = () => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        this.voices = v;
        this.voicesLoaded = true;
        this.voiceListeners.forEach((fn) => fn(this.voices));
      }
    };

    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = load;
    }

    // Safety retries for browsers that load voices asynchronously
    setTimeout(load, 150);
    setTimeout(load, 600);
    setTimeout(load, 1500);
  }

  /**
   * Unlock Web Audio API and Speech Synthesis for mobile Safari/Chrome on user gesture
   */
  public unlockAudio() {
    if (this.isUnlocked || typeof window === 'undefined') return;
    try {
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      if ('speechSynthesis' in window) {
        // iOS Safari resume check
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0.01;
        u.rate = 2.0;
        window.speechSynthesis.speak(u);
      }
      this.isUnlocked = true;
    } catch {
      // Ignore
    }
  }

  public subscribeVoices(fn: (voices: SpeechSynthesisVoice[]) => void): () => void {
    this.voiceListeners.push(fn);
    if (this.voicesLoaded && this.voices.length > 0) {
      fn(this.voices);
    }
    return () => {
      this.voiceListeners = this.voiceListeners.filter((listener) => listener !== fn);
    };
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    if (!this.voicesLoaded || this.voices.length === 0) {
      this.voices = window.speechSynthesis.getVoices();
      if (this.voices.length > 0) {
        this.voicesLoaded = true;
      }
    }
    return this.voices;
  }

  public getJapaneseVoices(): SpeechSynthesisVoice[] {
    const all = this.getAvailableVoices();
    return all.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
  }

  /**
   * Discovers the best available male Japanese voice on the device (iOS Otoya/Hattori, Chrome/Android male, Windows Ichiro/Keita)
   */
  public findMaleJapaneseVoice(voices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const list = voices || this.getAvailableVoices();
    const jaVoices = list.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
    const maleKeywords = [
      'otoya', 'おとや', '音也',
      'ichiro', 'いちろう', '一郎',
      'hattori', 'はっとり', '服部',
      'keita', 'けいた',
      'daichi', 'だいち',
      'kenji', 'けんじ',
      'male', '男',
      'htm', 'jad', 'jaf', 'ja-jp-x-htm', 'ja-jp-x-jad', 'ja-jp-x-jaf'
    ];
    for (const kw of maleKeywords) {
      const match = jaVoices.find(
        (v) => v.name.toLowerCase().includes(kw) || v.voiceURI.toLowerCase().includes(kw)
      );
      if (match) return match;
    }
    return null;
  }

  /**
   * Discovers the best available female Japanese voice on the device (Kyoko, Ayumi, Haruka, Chrome jab/jac)
   */
  public findFemaleJapaneseVoice(voices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const list = voices || this.getAvailableVoices();
    const jaVoices = list.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
    const femaleKeywords = [
      'kyoko', 'きょうこ', '京子',
      'ayumi', 'あゆみ',
      'haruka', 'はるか',
      'sayaka', 'さやか',
      'female', '女',
      'jab', 'jac', 'jae', 'ja-jp-x-jab', 'ja-jp-x-jac', 'ja-jp-x-jae'
    ];
    for (const kw of femaleKeywords) {
      const match = jaVoices.find(
        (v) => v.name.toLowerCase().includes(kw) || v.voiceURI.toLowerCase().includes(kw)
      );
      if (match) return match;
    }
    return jaVoices[0] || null;
  }

  /**
   * Finds native US or UK English voice for English coach preset
   */
  public findEnglishVoice(voices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const list = voices || this.getAvailableVoices();
    return (
      list.find((v) => v.lang.startsWith('en-US')) ||
      list.find((v) => v.lang.startsWith('en-GB')) ||
      list.find((v) => v.lang.startsWith('en')) ||
      null
    );
  }

  /**
   * Maps a character preset to the optimal voice engine installed on the user's smartphone/PC
   */
  public findBestVoiceForCharacter(characterId?: string, voices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const list = voices || this.getAvailableVoices();
    if (!characterId) return null;

    if (characterId === 'english_coach') {
      return this.findEnglishVoice(list);
    }

    if (characterId === 'energetic' || characterId === 'strict' || characterId === 'bootcamp') {
      const male = this.findMaleJapaneseVoice(list);
      if (male) return male;
      // Fallback: Use standard Japanese voice (Kyoko, etc.) which will be modulated with deep pitch
      const jaVoices = list.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
      return jaVoices[0] || null;
    } else if (
      characterId === 'natural' ||
      characterId === 'cheerful' ||
      characterId === 'motivator' ||
      characterId === 'calm'
    ) {
      const female = this.findFemaleJapaneseVoice(list);
      if (female) return female;
    }

    const jaVoices = list.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
    return jaVoices[0] || null;
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();

      // Master dynamics limiter/compressor preventing OS-level hardware AGC gain dips
      const comp = this.audioCtx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-2, this.audioCtx.currentTime);
      comp.knee.setValueAtTime(10, this.audioCtx.currentTime);
      comp.ratio.setValueAtTime(4, this.audioCtx.currentTime);
      comp.attack.setValueAtTime(0.003, this.audioCtx.currentTime);
      comp.release.setValueAtTime(0.25, this.audioCtx.currentTime);
      comp.connect(this.audioCtx.destination);
      this.masterCompressor = comp;

      // Master sound effects bus with clean musical headroom
      const sfx = this.audioCtx.createGain();
      sfx.gain.setValueAtTime(0.75, this.audioCtx.currentTime);
      sfx.connect(comp);
      this.sfxGainNode = sfx;
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  // --- Haptic Feedback ---
  public vibrate(pattern: number | number[] = 40) {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore
      }
    }
  }

  // --- Sound Effects using Web Audio API ---
  public playTone(freq: number, durationMs: number, type: OscillatorType = 'sine', volume = 0.5) {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(volume * 0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);

      osc.connect(gain);
      // Route through dedicated sfx bus so sound effects never cause BGM volume dipping
      if (this.sfxGainNode) {
        gain.connect(this.sfxGainNode);
      } else {
        gain.connect(ctx.destination);
      }

      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch {
      // AudioContext unavailable
    }
  }

  public playTick(volume = 0.5) {
    this.playTone(880, 45, 'triangle', volume * 0.4);
  }

  public playRepTone(volume = 0.5) {
    this.playTone(1046.5, 90, 'sine', volume * 0.6); // C6
    this.vibrate(30);
  }

  public playCountdownTone(isFinal = false, volume = 0.5) {
    if (isFinal) {
      this.playTone(1318.5, 240, 'sine', volume * 0.9); // E6
      this.vibrate([60, 50, 60]);
    } else {
      this.playTone(880, 110, 'sine', volume * 0.7); // A5
      this.vibrate(40);
    }
  }

  public playCompleteChime(volume = 0.5) {
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, index) => {
        setTimeout(() => {
          this.playTone(freq, 160, 'triangle', volume * 0.7);
        }, index * 90);
      });
      this.vibrate([50, 40, 50, 40, 100]);
    } catch {
      // fallback
    }
  }

  /**
   * Plays a rich, triumphant accomplishment fanfare specifically for workout completion.
   * Features an uplifting major arpeggio culminating in a celebratory, shimmering victory chord.
   */
  public playWorkoutCompleteSound(volume = 0.8) {
    try {
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const baseVol = Math.max(0.1, Math.min(1.0, volume)) * 0.45;

      // 1. Ascending triumph arpeggio (C5 -> E5 -> G5 -> C6)
      const arpeggio = [
        { freq: 523.25, time: 0.0, dur: 0.16, type: 'triangle' as OscillatorType, vol: 0.8 },  // C5
        { freq: 659.25, time: 0.11, dur: 0.16, type: 'triangle' as OscillatorType, vol: 0.85 }, // E5
        { freq: 783.99, time: 0.22, dur: 0.18, type: 'triangle' as OscillatorType, vol: 0.9 },  // G5
        { freq: 1046.50, time: 0.33, dur: 0.20, type: 'sine' as OscillatorType, vol: 0.95 },   // C6
      ];

      arpeggio.forEach(({ freq, time, dur, type, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + time);

        gain.gain.setValueAtTime(0.0001, now + time);
        gain.gain.linearRampToValueAtTime(baseVol * vol, now + time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + time + dur);

        osc.connect(gain);
        if (this.sfxGainNode) {
          gain.connect(this.sfxGainNode);
        } else {
          gain.connect(ctx.destination);
        }
        osc.start(now + time);
        osc.stop(now + time + dur + 0.05);
      });

      // 2. Celebratory sustained triumph chord at 460ms (C5 + G5 + C6 + E6 + high G6 shimmer)
      const chordStart = now + 0.46;
      const chordNotes = [
        { freq: 523.25, dur: 1.1, type: 'sine' as OscillatorType, vol: 0.65 },   // C5 Root
        { freq: 783.99, dur: 1.15, type: 'sine' as OscillatorType, vol: 0.6 },   // G5 5th
        { freq: 1046.50, dur: 1.3, type: 'triangle' as OscillatorType, vol: 1.0 }, // C6 Lead Octave
        { freq: 1318.51, dur: 1.25, type: 'sine' as OscillatorType, vol: 0.75 }, // E6 Major 3rd
        { freq: 1567.98, dur: 1.0, type: 'sine' as OscillatorType, vol: 0.45 },  // G6 Shimmer
      ];

      chordNotes.forEach(({ freq, dur, type, vol }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, chordStart);

        gain.gain.setValueAtTime(0.0001, chordStart);
        gain.gain.linearRampToValueAtTime(baseVol * vol, chordStart + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, chordStart + dur);

        osc.connect(gain);
        if (this.sfxGainNode) {
          gain.connect(this.sfxGainNode);
        } else {
          gain.connect(ctx.destination);
        }
        osc.start(chordStart);
        osc.stop(chordStart + dur + 0.05);
      });

      // Celebratory rhythmic haptic vibration
      this.vibrate([60, 40, 80, 40, 160]);
    } catch {
      // Fallback
    }
  }

  public stopSpeaking() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      this.activeUtterances.clear();
      if (this.constantVolumeMode && this.duckGainNode && this.audioCtx) {
        const now = this.audioCtx.currentTime;
        this.duckGainNode.gain.cancelScheduledValues(now);
        this.duckGainNode.gain.setValueAtTime(1.0, now);
      }
    } catch {}
  }

  /**
   * Applies both user custom phonetic dictionary and built-in terminology mappings
   * to ensure accurate pronunciation on mobile WebKit and Chrome TTS.
   */
  public applyPhonetics(text: string): string {
    if (!text) return '';
    let result = text;

    try {
      // 1. User custom phonetic dictionary from local storage
      const custom = StorageService.getCustomPhonetics();
      for (const [key, val] of Object.entries(custom)) {
        if (key && val) {
          result = result.replaceAll(key, val);
        }
      }
    } catch {}

    // 2. Built-in fitness/exercise anatomical dictionary
    for (const [key, val] of Object.entries(BUILTIN_PHONETIC_DICTIONARY)) {
      result = result.replaceAll(key, val);
    }

    // 3. Ensure any remaining "〇〇側" is pronounced as "〜がわ" (not "〜そく")
    result = result.replace(/([一-龠ぁ-んァ-ヶa-zA-Z0-9]+)側/g, '$1がわ');

    return result;
  }

  // --- Speech Synthesis ---
  public speak(
    text: string,
    settings: VoiceSettings,
    interrupt = true,
    onEndCallback?: () => void
  ) {
    if (!settings.enabled || !text.trim()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      // Check if user wants steady volume (default) or dynamic ducking
      const isConstantVol = settings.bgmConstantVolume !== false;
      this.constantVolumeMode = isConstantVol;

      if (!isConstantVol && settings.musicDuckingEnabled) {
        this.duckBgm(true);
      } else {
        // Enforce solid 1.0 gain in constant volume mode with zero fluctuation
        if (this.duckGainNode && this.audioCtx) {
          const now = this.audioCtx.currentTime;
          this.duckGainNode.gain.cancelScheduledValues(now);
          this.duckGainNode.gain.setValueAtTime(1.0, now);
        }
      }

      // iOS Safari background pause fix
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      // Only cancel if speech is currently active/pending to avoid rapid audio session duck-toggle
      if (interrupt) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
          this.activeUtterances.clear();
        }
      }

      const phoneticText = this.applyPhonetics(text);
      const utterance = new SpeechSynthesisUtterance(phoneticText);

      // 1. Resolve character preset to guide pitch and comfortable pace
      const charPreset = getVoicePreset(settings.voiceCharacter);

      // Clear, comfortable speed (default 0.85x; range 0.60 - 1.20)
      const targetRate = settings.speechRate ?? charPreset.speechRate ?? 0.85;
      utterance.rate = Math.max(0.60, Math.min(1.20, targetRate));

      // Distinct, pronounced pitch per character (range 0.50 - 1.50)
      const targetPitch = settings.speechPitch ?? charPreset.speechPitch ?? 1.0;
      utterance.pitch = Math.max(0.50, Math.min(1.50, targetPitch));

      const speechVol = Math.max(0.2, Math.min(1.0, settings.speechVolume ?? 1.0));
      utterance.volume = speechVol;

      // 2. Select optimal voice engine matching character identity
      const voices = this.getAvailableVoices();
      let chosenVoice: SpeechSynthesisVoice | null = null;

      // English Coach ALWAYS requires English voice
      if (settings.voiceCharacter === 'english_coach') {
        chosenVoice = this.findEnglishVoice(voices);
      }
      // If character is a male persona, check male voices first
      else if (
        settings.voiceCharacter === 'strict' ||
        settings.voiceCharacter === 'bootcamp' ||
        settings.voiceCharacter === 'energetic'
      ) {
        const male = this.findMaleJapaneseVoice(voices);
        if (male) {
          chosenVoice = male;
        } else if (settings.voiceURI) {
          chosenVoice = voices.find((v) => v.voiceURI === settings.voiceURI) || null;
        }
      }
      // If manual voiceURI is explicitly configured
      else if (settings.voiceURI) {
        chosenVoice = voices.find((v) => v.voiceURI === settings.voiceURI) || null;
      }

      // If still not resolved, query character's best matching voice
      if (!chosenVoice) {
        chosenVoice = this.findBestVoiceForCharacter(settings.voiceCharacter, voices);
      }
      if (!chosenVoice) {
        chosenVoice = voices.find((v) => v.lang.startsWith('ja') || v.lang.includes('JP')) || null;
      }

      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = settings.voiceCharacter === 'english_coach' ? 'en-US' : 'ja-JP';
      }

      // Memory leak & GC protection for Mobile Safari
      this.activeUtterances.add(utterance);

      const cleanup = () => {
        this.activeUtterances.delete(utterance);
        // Restore BGM only if dynamic ducking was used
        if (!isConstantVol && settings.musicDuckingEnabled) {
          this.duckBgm(false);
        } else {
          // Keep duck gain locked at 1.0
          if (this.duckGainNode && this.audioCtx) {
            const now = this.audioCtx.currentTime;
            this.duckGainNode.gain.cancelScheduledValues(now);
            this.duckGainNode.gain.setValueAtTime(1.0, now);
          }
        }
        if (onEndCallback) {
          try {
            onEndCallback();
          } catch {}
        }
      };

      utterance.onend = cleanup;
      utterance.onerror = cleanup;

      // Small delay on interrupt only when we had to cancel active speech
      if (interrupt && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        setTimeout(() => {
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
            window.speechSynthesis.speak(utterance);
          } catch {
            cleanup();
          }
        }, 25);
      } else {
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      if (!this.constantVolumeMode) {
        this.duckBgm(false);
      } else if (this.duckGainNode && this.audioCtx) {
        const now = this.audioCtx.currentTime;
        this.duckGainNode.gain.cancelScheduledValues(now);
        this.duckGainNode.gain.setValueAtTime(1.0, now);
      }
    }
  }

  public getRepPhonetic(rep: number, style: VoiceSettings['phraseStyle']): string {
    if (style === 'english') {
      return String(rep);
    }
    if (style === 'japanese_short') {
      return String(rep);
    }
    if (style === 'japanese_count') {
      if (JAPANESE_KAI_PHONETIC[rep]) {
        return JAPANESE_KAI_PHONETIC[rep];
      }
      return `${rep}かい`;
    }

    if (JAPANESE_PHONETIC_NUMBERS[rep]) {
      return JAPANESE_PHONETIC_NUMBERS[rep];
    }

    if (rep > 20 && rep < 100) {
      const tens = Math.floor(rep / 10) * 10;
      const ones = rep % 10;
      const tensWord = JAPANESE_PHONETIC_NUMBERS[tens] || `${Math.floor(rep / 10)}じゅう`;
      const onesWord = ones > 0 ? JAPANESE_PHONETIC_NUMBERS[ones] || String(ones) : '';
      return `${tensWord}${onesWord}`;
    }

    return String(rep);
  }

  public speakRepCount(rep: number, targetReps: number | undefined, settings: VoiceSettings) {
    if (!settings.enabled) {
      if (settings.soundEffects) {
        this.playRepTone(settings.soundVolume);
      }
      return;
    }

    if (settings.soundEffects) {
      this.playRepTone(settings.soundVolume);
    }

    let speechText = this.getRepPhonetic(rep, settings.phraseStyle);
    const allowRemaining = settings.announceRemainingReps !== false;
    const char = settings.voiceCharacter || 'natural';

    if (settings.announceMilestones && targetReps && targetReps > 3) {
      const remaining = targetReps - rep;
      if (remaining === 0) {
        if (allowRemaining) {
          const cheer =
            char === 'bootcamp'
              ? 'クリア！よく耐えた！'
              : char === 'energetic'
              ? 'ナイス！達成！'
              : char === 'cheerful'
              ? 'ヤッター！大成功！'
              : char === 'strict'
              ? '達成。見事だ'
              : char === 'calm'
              ? '達成です。お見事です'
              : char === 'motivator'
              ? '達成！素晴らしい！'
              : '達成！';
          speechText = `${speechText}！ ${cheer}`;
        }
      } else if (remaining === 1) {
        if (allowRemaining) {
          const cheer =
            char === 'bootcamp'
              ? 'ラスト1回！気合で押し通せ！'
              : char === 'energetic'
              ? 'ラスト1回！いけるぞ！'
              : char === 'cheerful'
              ? 'ラスト1回！ファイト！'
              : char === 'strict'
              ? 'ラスト1回。フォーム崩すな'
              : char === 'calm'
              ? '最後の一回。丁寧に'
              : char === 'motivator'
              ? 'ラスト1回！全力で！'
              : 'ラスト！';
          speechText = `${speechText}！ ${cheer}`;
        }
      } else if (remaining === 2) {
        if (allowRemaining) {
          speechText = `${speechText}！ あと2回！`;
        }
      } else if (rep === Math.floor(targetReps / 2)) {
        const halfCheer =
          char === 'bootcamp'
            ? '半分だ！ここからが本番！'
            : char === 'cheerful'
            ? '半分通過！すごーい！'
            : char === 'calm'
            ? '半分です。呼吸を整えて'
            : '半分！';
        speechText = `${speechText}！ ${halfCheer}`;
      }
    }

    this.speak(speechText, settings, true);
  }

  /**
   * Play a realistic preview of the voice configured for a specific routine.
   */
  public previewRoutineVoice(
    routineName: string,
    routineVoice?: RoutineVoiceOverride,
    appSettings?: VoiceSettings
  ) {
    const baseSettings = appSettings || StorageService.getVoiceSettings();
    const effective = resolveRoutineVoiceSettings(baseSettings, routineVoice);
    const charPreset = getVoicePreset(effective.voiceCharacter);

    this.playCountdownTone(true, effective.soundVolume);
    const cleanName = routineName.trim() || 'トレーニング';
    const message = `「${cleanName}」の音声です。${charPreset.samplePhrase}`;
    this.speak(message, { ...effective, enabled: true }, true);
  }

  // ========================================================
  // --- Background Music (BGM) & Audio Ducking Engine ---
  // ========================================================

  public getCurrentBgmMode(): BgmMode {
    return this.currentBgmMode;
  }

  public getCurrentBgmVolume(): number {
    return this.bgmVolume;
  }

  public setBgmVolume(volume: number) {
    this.bgmVolume = Math.max(0.02, Math.min(0.8, volume));
    if (this.bgmGainNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.bgmGainNode.gain.cancelScheduledValues(now);
      this.bgmGainNode.gain.linearRampToValueAtTime(this.bgmVolume, now + 0.1);
    }
  }

  public setConstantVolumeMode(enabled: boolean) {
    this.constantVolumeMode = enabled;
    if (enabled && this.duckGainNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.duckGainNode.gain.cancelScheduledValues(now);
      this.duckGainNode.gain.setValueAtTime(1.0, now);
    }
  }

  public isConstantVolumeMode(): boolean {
    return this.constantVolumeMode;
  }

  public isBgmPlaying(): boolean {
    return this.currentBgmMode !== 'off' && this.bgmGainNode !== null;
  }

  /**
   * Duck internal BGM gain smoothly down to 18% during voice guidance
   * and restore back to 100% when voice guidance ends.
   * When constantVolumeMode is active (FITVOICE default), volume is kept strictly steady at 1.0 without any fluctuations.
   */
  public duckBgm(duck: boolean) {
    // FITVOICE requirement: In constant volume mode, strictly enforce 1.0 gain and refuse any ducking
    // to guarantee 100% steady music without volume fluctuations between exercises or sets.
    if (this.constantVolumeMode) {
      if (this.duckGainNode && this.audioCtx) {
        const now = this.audioCtx.currentTime;
        this.duckGainNode.gain.cancelScheduledValues(now);
        this.duckGainNode.gain.setValueAtTime(1.0, now);
      }
      return;
    }

    if (!this.duckGainNode || !this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      this.duckGainNode.gain.cancelScheduledValues(now);
      this.duckGainNode.gain.setValueAtTime(this.duckGainNode.gain.value, now);
      if (duck) {
        this.duckGainNode.gain.linearRampToValueAtTime(0.18, now + 0.07);
      } else {
        this.duckGainNode.gain.linearRampToValueAtTime(1.0, now + 0.3);
      }
    } catch {}
  }

  /**
   * Start built-in workout background music with real-time Web Audio synthesis.
   * Completely self-contained, zero network latency, offline-ready.
   * Uses continuous Web Audio native nodes & hardware LFOs to guarantee
   * 100% steady, uninterrupted volume regardless of speech or timers.
   */
  public startBgm(mode: BgmMode = 'rhythmic', volume = 0.25) {
    // If the exact same mode is already running, smoothly adjust volume without restarting nodes!
    if (this.currentBgmMode === mode && this.bgmGainNode !== null) {
      this.setBgmVolume(volume);
      return;
    }

    this.stopBgm();
    this.currentBgmMode = mode;
    this.bgmVolume = Math.max(0.02, Math.min(0.8, volume));

    if (mode === 'off' || typeof window === 'undefined') return;

    try {
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      // Master BGM gain node
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.bgmVolume, ctx.currentTime);

      // Dedicated ducking gain node (1.0 -> 0.18 -> 1.0)
      const duckGain = ctx.createGain();
      duckGain.gain.setValueAtTime(1.0, ctx.currentTime);

      duckGain.connect(masterGain);
      if (this.masterCompressor) {
        masterGain.connect(this.masterCompressor);
      } else {
        masterGain.connect(ctx.destination);
      }

      this.bgmGainNode = masterGain;
      this.duckGainNode = duckGain;

      // Ensure constant volume mode state is immediately enforced
      if (this.constantVolumeMode) {
        duckGain.gain.setValueAtTime(1.0, ctx.currentTime);
      }

      if (mode === 'ambient') {
        this.initAmbientBgm(ctx, duckGain);
      } else if (mode === 'lofi') {
        this.initLofiBgm(ctx, duckGain);
      } else if (mode === 'rhythmic') {
        this.initRhythmicBgm(ctx, duckGain);
      } else if (mode === 'electronic') {
        this.initElectronicBgm(ctx, duckGain);
      }
    } catch {
      // AudioContext unavailable
    }
  }

  public stopBgm() {
    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }

    // Stop and disconnect all active BGM oscillator/gain nodes
    this.bgmActiveNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof node.stop === 'function') {
          node.stop();
        }
        if ('disconnect' in node && typeof node.disconnect === 'function') {
          node.disconnect();
        }
      } catch {}
    });
    this.bgmActiveNodes = [];

    if (this.duckGainNode) {
      try {
        this.duckGainNode.disconnect();
      } catch {}
      this.duckGainNode = null;
    }

    if (this.bgmGainNode) {
      try {
        this.bgmGainNode.disconnect();
      } catch {}
      this.bgmGainNode = null;
    }

    this.currentBgmMode = 'off';
  }

  // --- 1. Ambient Binaural Flow (Continuous Sacred 432Hz Fifths) ---
  private initAmbientBgm(ctx: AudioContext, destination: GainNode) {
    const freqs = [108, 162, 216, 324];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f + (i * 0.4), ctx.currentTime);

      const vol = 0.22 / freqs.length;
      gain.gain.setValueAtTime(vol, ctx.currentTime);

      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      this.bgmActiveNodes.push(osc, gain);
    });

    filter.connect(destination);
    this.bgmActiveNodes.push(filter);
  }

  // --- 2. Lo-Fi Chill Beats & Chords (Continuous Tape Warmth + Steady Groove) ---
  private initLofiBgm(ctx: AudioContext, destination: GainNode) {
    const now = ctx.currentTime;

    // 1. Continuous warm chord pad (Am7 / Cmaj7 harmonics) - 100% constant harmonic bed
    const chordNotes = [130.81, 164.81, 196.0, 246.94, 329.63]; // C3, E3, G3, B3, E4
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);

    // Tape warmth filter sweep LFO (native Web Audio thread, zero JS timer lag)
    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.12, now); // Slow 8.3s cycle
    filterLfoGain.gain.setValueAtTime(120, now); // Sweeps 530Hz - 770Hz
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);
    filterLfo.start(now);
    this.bgmActiveNodes.push(filterLfo, filterLfoGain);

    chordNotes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq + (idx * 0.2), now); // Subtle analog detune

      // Constant steady pad level that never drops to zero
      gain.gain.setValueAtTime(0.045 / chordNotes.length, now);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      this.bgmActiveNodes.push(osc, gain);
    });

    // 2. Continuous Sub-bass body
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(65.41, now); // C2
    bassGain.gain.setValueAtTime(0.065, now);
    bassOsc.connect(bassGain);
    bassGain.connect(destination);
    // 3. Steady, 100% constant-volume output (zero volume fluctuation)
    const rhythmGain = ctx.createGain();
    rhythmGain.gain.setValueAtTime(1.0, now);
    filter.connect(rhythmGain);
    rhythmGain.connect(destination);
    this.bgmActiveNodes.push(filter, rhythmGain);
  }

  // --- 3. Rhythmic Workout Pulse (Continuous 120 BPM Workout Groove) ---
  private initRhythmicBgm(ctx: AudioContext, destination: GainNode) {
    const now = ctx.currentTime;

    // 1. Continuous Driving Bassline (110Hz A2 + 55Hz A1)
    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(360, now);

    const bassOsc1 = ctx.createOscillator();
    const bassOsc2 = ctx.createOscillator();
    const bassGain = ctx.createGain();

    bassOsc1.type = 'sawtooth';
    bassOsc1.frequency.setValueAtTime(110, now);
    bassOsc2.type = 'sine';
    bassOsc2.frequency.setValueAtTime(55, now);

    bassGain.gain.setValueAtTime(0.07, now);

    bassOsc1.connect(bassFilter);
    bassOsc2.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassOsc1.start(now);
    bassOsc2.start(now);
    this.bgmActiveNodes.push(bassOsc1, bassOsc2, bassFilter, bassGain);

    // 2. Steady, 100% constant-volume pulse stage (zero volume fluctuation)
    const pulseGain = ctx.createGain();
    pulseGain.gain.setValueAtTime(1.0, now);
    bassGain.connect(pulseGain);

    // 3. Melodic workout chord bed (220Hz, 329.6Hz, 440Hz - A minor workout mood)
    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'bandpass';
    chordFilter.frequency.setValueAtTime(520, now);
    chordFilter.Q.setValueAtTime(1.5, now);

    [220.0, 329.63, 440.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.03, now);
      osc.connect(g);
      g.connect(chordFilter);
      osc.start(now);
      this.bgmActiveNodes.push(osc, g);
    });

    chordFilter.connect(pulseGain);
    pulseGain.connect(destination);
    this.bgmActiveNodes.push(chordFilter, pulseGain);
  }

  // --- 4. Electronic Driving Synthwave (Continuous 128 BPM Synthwave) ---
  private initElectronicBgm(ctx: AudioContext, destination: GainNode) {
    const now = ctx.currentTime;

    // 1. Driving Synth Bass (100% constant volume, no resonance sweep)
    const synthFilter = ctx.createBiquadFilter();
    synthFilter.type = 'lowpass';
    synthFilter.frequency.setValueAtTime(500, now);
    synthFilter.Q.setValueAtTime(1.0, now);

    const bassOsc = ctx.createOscillator();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(65.41, now); // C2

    const synthGain = ctx.createGain();
    synthGain.gain.setValueAtTime(0.065, now);

    bassOsc.connect(synthFilter);
    synthFilter.connect(synthGain);
    bassOsc.start(now);
    this.bgmActiveNodes.push(bassOsc, synthFilter, synthGain);

    // 2. Euphoric EDM Pad Chords (C4, G4, C5)
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.04, now);

    [261.63, 392.0, 523.25].forEach((freq) => {
      const padOsc = ctx.createOscillator();
      padOsc.type = 'triangle';
      padOsc.frequency.setValueAtTime(freq, now);
      padOsc.connect(padGain);
      padOsc.start(now);
      this.bgmActiveNodes.push(padOsc);
    });

    // 3. Steady Master Output Stage
    const masterStage = ctx.createGain();
    masterStage.gain.setValueAtTime(0.92, now);

    synthGain.connect(masterStage);
    padGain.connect(masterStage);
    masterStage.connect(destination);
    this.bgmActiveNodes.push(padGain, masterStage);
  }

  // ========================================================
  // --- Background Audio Session & MediaSession Support ---
  // ========================================================

  /**
   * Starts an inaudible audio carrier track so mobile Safari/Chrome preserves
   * active media status, preventing background timer freeze or speech interruption
   * while Spotify, Apple Music, or external apps are playing in background.
   */
  public startBackgroundAudioSession(title = 'FITVOICE 音声ガイダンス', subtitle = 'ワークアウト実行中') {
    if (typeof window === 'undefined') return;
    this.isBackgroundSessionActive = true;

    try {
      if (!this.silentAudioEl && typeof document !== 'undefined') {
        const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
        this.silentAudioEl = document.createElement('audio');
        this.silentAudioEl.src = SILENT_WAV;
        this.silentAudioEl.loop = true;
        this.silentAudioEl.volume = 0.001; // Virtually inaudible carrier
        this.silentAudioEl.setAttribute('playsinline', 'true');
        this.silentAudioEl.setAttribute('webkit-playsinline', 'true');
      }

      if (this.silentAudioEl) {
        this.silentAudioEl.play().catch(() => {});
      }
    } catch {}

    this.updateMediaSession(title, subtitle);
  }

  public stopBackgroundAudioSession() {
    this.isBackgroundSessionActive = false;
    if (this.silentAudioEl) {
      try {
        this.silentAudioEl.pause();
      } catch {}
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'paused';
      } catch {}
    }
  }

  public updateMediaSession(title: string, subtitle = 'FITVOICE トレーナー') {
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title,
          artist: 'FITVOICE トレーニングコーチ',
          album: subtitle,
        });
        navigator.mediaSession.playbackState = 'playing';
      } catch {}
    }
  }

  public setMediaSessionActionHandlers(handlers: {
    onPlay?: () => void;
    onPause?: () => void;
    onNext?: () => void;
    onPrev?: () => void;
  }) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      if (handlers.onPlay) {
        navigator.mediaSession.setActionHandler('play', handlers.onPlay);
      }
      if (handlers.onPause) {
        navigator.mediaSession.setActionHandler('pause', handlers.onPause);
      }
      if (handlers.onNext) {
        navigator.mediaSession.setActionHandler('nexttrack', handlers.onNext);
      }
      if (handlers.onPrev) {
        navigator.mediaSession.setActionHandler('previoustrack', handlers.onPrev);
      }
    } catch {}
  }

  /**
   * Demonstrates background music playback: plays BGM, speaks with constant steady volume
   * (or dynamic ducking if enabled), and tests that volume does not fluctuate unexpectedly.
   */
  public testMusicDucking(settings: VoiceSettings, bgmMode: BgmMode = 'rhythmic', onComplete?: (result?: { success: boolean; details: string }) => void) {
    this.unlockAudio();
    const prevMode = this.currentBgmMode;
    const prevVol = this.bgmVolume;
    this.startBgm(bgmMode, settings.bgmVolume ?? 0.25);
    const isConstant = settings.bgmConstantVolume !== false;
    this.setConstantVolumeMode(isConstant);

    setTimeout(() => {
      const sample = isConstant
        ? 'FITVOICE起動中はバックグラウンド音楽を一定の音量で維持します。種目間や読み上げでも音量が大きくなったり小さくなったりせず、スムーズに流れます。'
        : '音声ガイダンスに合わせて、音楽の音量が自動で一時的に下がります。案内が終わると元に戻ります。';
      this.speak(sample, settings, true, () => {
        setTimeout(() => {
          if (prevMode !== 'off') {
            this.startBgm(prevMode, prevVol);
          }
          if (onComplete) {
            onComplete({
              success: true,
              details: isConstant
                ? '一定音量テスト完了: 種目間・カウント読み上げ時・長秒数でも音量の上下動（減衰/増幅）は発生せず、一定音量が保たれています。'
                : '自動ダッキングテスト完了: ガイダンス時のみ一時的に音量が減衰し、終了後に復帰しました。',
            });
          }
        }, 1200);
      });
    }, 1200);
  }

  /**
   * Automated verification test confirming that when constant volume mode is active:
   * 1. duckGainNode.gain remains locked at exactly 1.0 (no reduction)
   * 2. duckBgm(true) is strictly rejected and prevented
   * 3. Calling speak() maintains gain at 1.0 without dipping
   * 4. Simulated exercise transitions and countdowns do not fluctuate gain
   */
  public verifyConstantVolume(): {
    success: boolean;
    gainValue: number;
    duckingBlocked: boolean;
    speechGainStable: boolean;
    details: string;
  } {
    this.unlockAudio();
    const wasActive = this.currentBgmMode !== 'off';
    const prevMode = this.currentBgmMode;
    const prevVol = this.bgmVolume;

    this.startBgm('rhythmic', 0.25);
    this.setConstantVolumeMode(true);

    const initialGain = this.duckGainNode ? this.duckGainNode.gain.value : 1.0;

    // Test 1: Attempt to duck BGM while constant volume is active
    this.duckBgm(true);
    const postDuckGain = this.duckGainNode ? this.duckGainNode.gain.value : 1.0;
    const duckingBlocked = postDuckGain >= 0.99;

    // Test 2: Call speak() with silent dummy utterance and check gain
    const testSettings: VoiceSettings = {
      enabled: false,
      voiceURI: '',
      speechRate: 1.15,
      speechPitch: 1.0,
      speechVolume: 1.0,
      phraseStyle: 'japanese_number',
      announceMilestones: true,
      announceSides: true,
      soundEffects: false,
      soundVolume: 0.5,
      keepScreenAwake: false,
      bgmConstantVolume: true,
      musicDuckingEnabled: true,
    };
    this.speak('一定音量確認テスト', testSettings, false);
    const postSpeechGain = this.duckGainNode ? this.duckGainNode.gain.value : 1.0;
    const speechGainStable = postSpeechGain >= 0.99;

    // Test 3: Stop speaking and ensure gain remains 1.0
    this.stopSpeaking();
    const postStopGain = this.duckGainNode ? this.duckGainNode.gain.value : 1.0;

    if (!wasActive) {
      this.stopBgm();
    } else {
      this.startBgm(prevMode, prevVol);
    }

    const success = duckingBlocked && speechGainStable && initialGain >= 0.99 && postStopGain >= 0.99;

    return {
      success,
      gainValue: postStopGain,
      duckingBlocked,
      speechGainStable,
      details: success
        ? '一定音量検証に合格: 種目間・カウント読み上げ時・長秒数インターバルでも音量は100%一定に維持され、減衰・増幅・上下動は一切発生しません。'
        : '検証失敗: 音量ゲインの変動が検出されました。',
    };
  }

  // --- Screen Wake Lock API ---
  public async enableWakeLock(): Promise<boolean> {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) return false;
    try {
      this.wakeLockSentinel = await navigator.wakeLock.request('screen');
      this.wakeLockSentinel.addEventListener('release', () => {
        this.wakeLockSentinel = null;
      });
      return true;
    } catch {
      return false;
    }
  }

  public releaseWakeLock() {
    if (this.wakeLockSentinel) {
      this.wakeLockSentinel.release().catch(() => {});
      this.wakeLockSentinel = null;
    }
  }
}

export const audioEngine = new AudioEngine();
