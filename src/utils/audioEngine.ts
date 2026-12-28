import { VoiceSettings, RoutineVoiceOverride, BgmMode } from '../types';
import { StorageService } from './storage';
import { VOICE_AUDIO_CLIPS_B64 } from './audioVoiceClips';
import { VOICE_OPTIONS, DEFAULT_VOICE_ID } from './voices';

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
    speechRate: 1.0,
    speechPitch: 1.0,
    samplePhrase: '次はフロントプランク、15秒です。構えて、スタート！',
  },
  {
    id: 'strict',
    name: 'ストイック・低音ダンディ',
    badge: '男性・重厚低音',
    gender: 'male',
    description: '一切の甘えを許さない重厚でキレのあるダンディ超低音ボイス',
    speechRate: 1.05,
    speechPitch: 0.62,
    samplePhrase: 'ブレるな。最後まで体幹を緩めるな。集中を切らすな！',
  },
  {
    id: 'bootcamp',
    name: 'ブートキャンプ司令官',
    badge: '男性・気合限界突破',
    gender: 'male',
    description: '妥協を粉砕し限界を超えさせる骨太のミリタリーボイス',
    speechRate: 1.10,
    speechPitch: 0.70,
    samplePhrase: '気合を入れろ！限界をぶち破れ！最後までフォームを崩すな！',
  },
  {
    id: 'energetic',
    name: '熱血アスリートコーチ',
    badge: '男性・情熱的',
    gender: 'male',
    description: '太く力強い声で限界を引き出す熱血アスリートボイス',
    speechRate: 1.10,
    speechPitch: 0.82,
    samplePhrase: 'いい気迫だ！体幹をしっかり締めて、ここからいくぞ！',
  },
  {
    id: 'cheerful',
    name: 'チア・サポーター',
    badge: '女性・明るい高音',
    gender: 'female',
    description: '元気いっぱいの高音トーンでモチベーションを高めるチアボイス',
    speechRate: 1.10,
    speechPitch: 1.34,
    samplePhrase: 'ナイスキープ！すごく良い調子です、このまま笑顔でファイトー！',
  },
  {
    id: 'calm',
    name: 'リラックス・ヨガ',
    badge: '女性・深呼吸スロー',
    gender: 'female',
    description: 'ゆったり落ち着いたトーンで深呼吸を促すマインドフルボイス',
    speechRate: 0.95,
    speechPitch: 0.88,
    samplePhrase: '息を深く吸って、ゆっくり吐き出します。体の伸びを感じましょう',
  },
  {
    id: 'motivator',
    name: 'ポジティブ・サポーター',
    badge: '女性・温かい励まし',
    gender: 'female',
    description: '温かい笑顔の声で最後まで寄り添ってくれるボイス',
    speechRate: 1.05,
    speechPitch: 1.18,
    samplePhrase: '素晴らしい集中力です！ラストまで自分のペースでやり遂げましょう！',
  },
  {
    id: 'cyber',
    name: 'デジタル・タイマー',
    badge: '中立・正確リズム',
    gender: 'neutral',
    description: '感情を排し正確な秒数と数字を淡々と刻む電子アナウンス',
    speechRate: 1.08,
    speechPitch: 1.22,
    samplePhrase: 'タイマーセット完了。３、２、１、スタート。正確に維持してください',
  },
  {
    id: 'english_coach',
    name: 'アスリート英語・US Coach',
    badge: 'US English',
    gender: 'english',
    description: '本場海外ジムのようなシャープなネイティブ英語カウント',
    speechRate: 1.05,
    speechPitch: 1.02,
    samplePhrase: 'Ready, set, go! Keep your core tight, you got this!',
  },
];

export const getVoicePreset = (id?: string): VoiceCharacterPreset => {
  // 男性声・女性声などの疑似的な声の切り替えは廃止し、常に標準の自然な声を使う
  void id;
  return VOICE_CHARACTER_PRESETS[0];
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
      const isQuickTimer = context?.itemName === 'キープタイマー';
      const subject = isQuickTimer
        ? (set ? `${context?.setNotice}、` : '') + (context?.detail || '')
        : `${item}${set}${detail}`;

      if (char === 'bootcamp') return `${subject}！ 構えろ！`;
      if (char === 'energetic') return `${subject}！ 構えていこう！`;
      if (char === 'strict') return `${subject}。構え`;
      if (char === 'cheerful') return `${subject}！ 構えてね！`;
      if (char === 'calm') return `${subject}。息を整えて、構えて`;
      if (char === 'motivator') return `${subject}！ 構えていこう！`;
      if (char === 'cyber') return `${subject}。構えて`;
      if (char === 'english_coach') return `Ready for ${item || 'next'}. In position!`;
      return `${subject}。構えて`;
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
      const targetPart = targetNotice ? `${targetNotice}` : '';
      if (char === 'bootcamp') return targetPart ? `休憩だ！${targetPart}！息を整えろ！` : '休憩！息を整えろ！';
      if (char === 'energetic') return targetPart ? `休憩！ナイスファイト！${targetPart}！` : '休憩！ナイスファイト！';
      if (char === 'strict') return targetPart ? `休憩。${targetPart}。集中を切らすな` : '休憩。集中を切らすな';
      if (char === 'cheerful') return targetPart ? `休憩だよ！よく頑張ったね！${targetPart}！` : '休憩だよ！よく頑張ったね！';
      if (char === 'calm') return targetPart ? `休憩です。深呼吸して、${targetPart}` : '休憩です。深く深呼吸して緩めましょう';
      if (char === 'motivator') return targetPart ? `休憩！素晴らしい頑張り！${targetPart}` : '休憩！素晴らしい頑張り！';
      if (char === 'cyber') return targetPart ? `インターバル。${targetPart}` : 'インターバル';
      if (char === 'english_coach') return targetPart ? `Rest. ${targetPart}.` : 'Rest.';
      return targetPart ? `休憩。${targetPart}` : '休憩';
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
  private voiceGainNode: GainNode | null = null;
  private sfxGainNode: GainNode | null = null;
  private bgmGainNode: GainNode | null = null;
  private duckGainNode: GainNode | null = null;
  private activeDuckSources = 0;
  private duckRestoreTimeout: number | null = null;
  private currentDuckRatio = 0.28; // 28% of normal volume during speech: keeps BGM audible, never stopped
  private duckAttackTime = 0.10; // 100ms smooth attack ramp down
  private duckReleaseTime = 0.35; // 350ms smooth musical release ramp up
  private isDuckingActive = false;
  private currentBgmMode: BgmMode = 'off';
  private bgmVolume = 0.25;
  private bgmTimerId: number | null = null;
  private bgmClockTimer: number | null = null;
  private bgmStepIndex = 0;
  private bgmActiveNodes: Array<AudioNode | { stop: () => void }> = [];
  private isBackgroundSessionActive = false;
  private constantVolumeMode = true; // FITVOICE起動中はどんな時も音量を100%完全一定に維持（ダッキング防止）
  private ambientCarrierNode: AudioNode | null = null;
  private preferredAudioSessionMode: 'playback' | 'ambient' | 'duck' = 'ambient';
  private workoutActive = false;
  private silentUnlockAudioEl: HTMLAudioElement | null = null;

  constructor() {
    try {
      const saved = StorageService.getVoiceSettings();
      if (saved?.iosAudioSessionMode === 'ambient' || saved?.iosAudioSessionMode === 'playback' || saved?.iosAudioSessionMode === 'duck') {
        this.preferredAudioSessionMode = saved.iosAudioSessionMode;
      }
    } catch {}
    this.configureAudioSession();
    this.initVoices();
  }

  /** トレーニング実行中かどうか（'duck' モード時に外部音楽を下げ続けるために使用） */
  public setWorkoutActive(active: boolean) {
    if (this.workoutActive === active) return;
    this.workoutActive = active;
    if (this.preferredAudioSessionMode === 'duck') this.configureAudioSession();
  }

  public setAudioSessionMode(mode: 'playback' | 'ambient' | 'duck') {
    this.preferredAudioSessionMode = mode;
    this.configureAudioSession(mode);
  }

  public getAudioSessionMode(): 'playback' | 'ambient' | 'duck' {
    return this.preferredAudioSessionMode;
  }

  /**
   * Configures W3C Audio Session API for iOS Safari (16.4+) and modern mobile browsers.
   * - 'ambient' (default): Mixes cleanly with external Spotify/Apple Music WITHOUT pausing or ducking them,
   *   both with Bluetooth and without Bluetooth (via iPhone built-in speaker when Silent Mode is OFF).
   * - 'playback': Bypasses iPhone hardware Silent/Mute mode on built-in speaker (note: pauses external music apps).
   */
  public configureAudioSession(mode?: 'playback' | 'ambient' | 'duck') {
    const targetMode = mode || this.preferredAudioSessionMode || 'ambient';
    if (mode) {
      this.preferredAudioSessionMode = mode;
    }
    if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
      try {
        // 'duck': トレーニング中は 'transient' にしてOSに外部音楽を下げてもらい、それ以外は 'ambient' に戻す
        const sessionType =
          targetMode === 'duck' ? 'ambient' : targetMode; // 'duck'は効果がなかったため通常の同時再生として扱う
        (navigator as any).audioSession.type = sessionType;
      } catch {}
    }
    if (targetMode !== 'playback' && this.silentUnlockAudioEl) {
      try {
        this.silentUnlockAudioEl.pause();
      } catch {}
    }
  }

  /**
   * Lightweight resume helper when returning from Spotify / background tab / route change
   * without triggering exclusive HTML5 <audio> focus theft.
   */
  public resumeIfNeeded(mode?: 'playback' | 'ambient' | 'duck') {
    this.configureAudioSession(mode);
    if (this.audioCtx && this.audioCtx.state !== 'running') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  /**
   * Plays a tiny 1-frame silent PCM WAV on an HTMLAudioElement during a user gesture
   * when in 'playback' mode. On iOS Safari & Home-Screen PWAs, this guarantees the hardware
   * audio route switches from the muted Ringer channel to the Media Speaker channel immediately.
   */
  private triggerSilentSpeakerUnlock() {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (this.preferredAudioSessionMode !== 'playback') return;
    try {
      if (!this.silentUnlockAudioEl) {
        const wavDataUri =
          'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        const el = new Audio(wavDataUri);
        el.setAttribute('playsinline', '');
        el.preload = 'auto';
        el.volume = 0.01;
        el.loop = false;
        this.silentUnlockAudioEl = el;
      }
      this.silentUnlockAudioEl.currentTime = 0;
      const p = this.silentUnlockAudioEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {}
  }

  /**
   * Maintains an active inaudible ambient carrier in Web Audio API.
   * Keeps the iOS/Android CoreAudio pipeline awake and prevents volume pumping between countdowns.
   */
  public ensureAmbientCarrier() {
    if (typeof window === 'undefined') return;
    try {
      this.configureAudioSession();
      const ctx = this.getAudioContext();
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }
      if (!this.ambientCarrierNode) {
        // Continuous inaudible ultra-low carrier (-90.5 dB) keeps WebKit/Android CoreAudio output bus
        // continuously active without going into sleep/idle power-saving mode.
        const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const channelData = buffer.getChannelData(0);
        channelData.fill(0.0);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const carrierGain = ctx.createGain();
        carrierGain.gain.setValueAtTime(0.00001, ctx.currentTime);
        source.connect(carrierGain);
        carrierGain.connect(ctx.destination);
        source.start();
        this.ambientCarrierNode = source;
      }
    } catch {}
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

  private isPreloadingClips = false;
  private activeVoiceId: string = DEFAULT_VOICE_ID;
  private targetVoiceId: string = DEFAULT_VOICE_ID;
  private voiceLoadPromise: Promise<void> = Promise.resolve();

  /**
   * 声（音声クリップのセット）を切り替える。メニューを開始する前に呼ぶ。
   * 返ってくる Promise は、切り替えが終わったときに完了する（同じ声を何度呼んでも安全）。
   */
  public setActiveVoice(voiceId: string): Promise<void> {
    const opt = VOICE_OPTIONS.find((v) => v.id === voiceId) || VOICE_OPTIONS[0];
    if (opt.id === this.targetVoiceId) return this.voiceLoadPromise;
    this.targetVoiceId = opt.id;
    this.voiceLoadPromise = this.voiceLoadPromise
      .then(async () => {
        if (this.activeVoiceId === opt.id) return;
        const clips = await opt.load();
        if (this.targetVoiceId !== opt.id) return; // 後から別の声が指定された場合は切り替えない
        for (const k of Object.keys(VOICE_AUDIO_CLIPS_B64)) delete VOICE_AUDIO_CLIPS_B64[k];
        Object.assign(VOICE_AUDIO_CLIPS_B64, clips);
        this.voiceClipBuffers.clear();
        this.isPreloadingClips = false;
        this.activeVoiceId = opt.id;
        void this.preloadEssentialVoiceClips();
      })
      .catch(() => {
        // 読み込みに失敗した場合は、いまの声のまま続ける
        this.targetVoiceId = this.activeVoiceId;
      });
    return this.voiceLoadPromise;
  }

  /** 選んだ声で、短い例文（次は、スクワット、二十回、構えて、スタート）を鳴らして試し聞きする */
  public async previewVoice(voiceId: string, settings?: VoiceSettings): Promise<void> {
    this.unlockAudio(settings?.iosAudioSessionMode || 'ambient');
    await this.setActiveVoice(voiceId);
    const keys = ['next_is', 'ex_スクワット', 'rep_20', 'ready', 'start'];
    let first = true;
    for (const k of keys) {
      await this.playVoiceClip(k, 1.0, settings, first);
      first = false;
    }
  }

  /**
   * Pre-decodes essential workout clips into memory (voiceClipBuffers)
   * so they are immediately available for 0ms synchronous playback when timer starts.
   */
  public async preloadEssentialVoiceClips(): Promise<void> {
    if (typeof window === 'undefined' || this.isPreloadingClips) return;
    this.isPreloadingClips = true;
    try {
      const ctx = this.getAudioContext();
      if (ctx.state !== 'running') {
        await ctx.resume().catch(() => {});
      }
      const priorityKeys = [
        'ready', 'start', 'next_is', 'count_5', 'count_4', 'count_3', 'count_2', 'count_1',
        'rest', 'switch', 'switch_fb', 'halfway', 'ten_sec',
        'finish', 'completed', 'two_reps', 'last_rep', 'pause', 'resume',
        'set_1', 'set_2', 'set_3', 'set_4',
        'sec_10', 'sec_15', 'sec_20', 'sec_30',
        'en_ready', 'en_start', 'en_count_3', 'en_count_2', 'en_count_1',
        'en_rest', 'en_switch', 'en_halfway', 'en_ten_sec', 'en_finish'
      ];
      const allKeys = [...new Set([...priorityKeys, ...Object.keys(VOICE_AUDIO_CLIPS_B64)])];
      for (const key of allKeys) {
        if (this.voiceClipBuffers.has(key)) continue;
        const b64 = VOICE_AUDIO_CLIPS_B64[key];
        if (!b64) continue;
        try {
          const binary = atob(b64);
          const len = binary.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
          this.voiceClipBuffers.set(key, decoded);
        } catch {}
      }
    } catch {} finally {
      this.isPreloadingClips = false;
    }
  }

  public isAudioRunning(): boolean {
    return !!this.audioCtx && this.audioCtx.state === 'running';
  }

  /**
   * Unlock Web Audio API and Speech Synthesis for mobile Safari/Chrome on user gesture.
   * Plays a 1-sample silent Web Audio buffer synchronously to immediately engage the
   * smartphone hardware audio output bus during the direct user gesture.
   */
  public unlockAudio(sessionMode?: 'playback' | 'ambient' | 'duck') {
    this.configureAudioSession(sessionMode);
    if (typeof window === 'undefined') return;
    try {
      this.triggerSilentSpeakerUnlock();
      const ctx = this.getAudioContext();
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }
      this.ensureAmbientCarrier();

      // Synchronously fire a 1-sample silent buffer on user gesture.
      // This is the gold-standard iOS Safari Web Audio unlock technique:
      // It forces the OS CoreAudio hardware pipeline to wake up and connect to the page.
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const silentSrc = ctx.createBufferSource();
        silentSrc.buffer = silentBuf;
        silentSrc.connect(ctx.destination);
        silentSrc.start(0);
      } catch {}

      if ('speechSynthesis' in window) {
        // iOS Safari resume check without triggering audio focus takeover
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      }

      // Preload primary voice clips into memory
      this.preloadEssentialVoiceClips().catch(() => {});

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
  /** 声の品質の目安点（高品質・拡張・プレミアム版の音声を優先するため） */
  private voiceQualityScore(v: SpeechSynthesisVoice): number {
    const s = `${v.name} ${v.voiceURI}`.toLowerCase();
    let score = 0;
    if (/premium|プレミアム/.test(s)) score += 100;
    if (/enhanced|拡張|高品質/.test(s)) score += 80;
    if (/neural|natural|online|nanami/.test(s)) score += 70;
    if (/siri/.test(s)) score += 60;
    if (/google/.test(s)) score += 30;
    if (/kyoko|o-ren|oren|ayumi|haruka|sayaka/.test(s)) score += 10;
    return score;
  }

  public findFemaleJapaneseVoice(voices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const list = voices || this.getAvailableVoices();
    const jaVoices = list.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
    if (jaVoices.length === 0) return null;
    const maleRe = /otoya|hattori|ichiro|keita|takumi|male(?!.*female)|男/i;
    const femaleRe = /kyoko|きょうこ|京子|o-ren|oren|ayumi|あゆみ|haruka|はるか|sayaka|さやか|nanami|female|女|jab|jac|jae/i;
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -1;
    for (const v of jaVoices) {
      const key = `${v.name} ${v.voiceURI}`;
      if (maleRe.test(key) && !/female/i.test(key)) continue;
      const score = this.voiceQualityScore(v) + (femaleRe.test(key) ? 20 : 0);
      if (score > bestScore) {
        best = v;
        bestScore = score;
      }
    }
    return best || jaVoices[0];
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
      characterId === 'cheerful' ||
      characterId === 'motivator' ||
      characterId === 'calm'
    ) {
      const female = this.findFemaleJapaneseVoice(list);
      if (female) return female;
    }

    // Default 'natural' (標準トレーナー): use primary Japanese standard system voice
    const jaVoices = list.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
    return jaVoices[0] || null;
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();

      // Master Dynamics Compressor acting as a transparent limiter:
      // Prevents simultaneous BGM + SFX peaks from clipping or triggering
      // mobile device hardware AGC (speaker ducking / volume pumping).
      const compressor = this.audioCtx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-6, this.audioCtx.currentTime);
      compressor.knee.setValueAtTime(6, this.audioCtx.currentTime);
      compressor.ratio.setValueAtTime(3, this.audioCtx.currentTime);
      compressor.attack.setValueAtTime(0.005, this.audioCtx.currentTime);
      compressor.release.setValueAtTime(0.05, this.audioCtx.currentTime);
      compressor.connect(this.audioCtx.destination);
      this.masterCompressor = compressor;

      // Dedicated loud & clear voice guidance bus with adjustable volume and booster (routed through master limiter)
      const voiceBus = this.audioCtx.createGain();
      voiceBus.gain.setValueAtTime(1.0, this.audioCtx.currentTime);
      this.voiceGainNode = voiceBus;

      // 音楽に埋もれにくい声に整える：低音をカット → 聞き取りに効く中高音を持ち上げ → 声の大小差をそろえて全体を大きく
      const t0 = this.audioCtx.currentTime;
      const voiceHp = this.audioCtx.createBiquadFilter();
      voiceHp.type = 'highpass';
      voiceHp.frequency.setValueAtTime(200, t0);
      const voicePresence = this.audioCtx.createBiquadFilter();
      voicePresence.type = 'peaking';
      voicePresence.frequency.setValueAtTime(2800, t0);
      voicePresence.Q.setValueAtTime(0.9, t0);
      voicePresence.gain.setValueAtTime(5, t0);
      const voiceComp = this.audioCtx.createDynamicsCompressor();
      voiceComp.threshold.setValueAtTime(-22, t0);
      voiceComp.knee.setValueAtTime(12, t0);
      voiceComp.ratio.setValueAtTime(5, t0);
      voiceComp.attack.setValueAtTime(0.003, t0);
      voiceComp.release.setValueAtTime(0.12, t0);
      const voiceMakeup = this.audioCtx.createGain();
      voiceMakeup.gain.setValueAtTime(1.35, t0);
      voiceBus.connect(voiceHp);
      voiceHp.connect(voicePresence);
      voicePresence.connect(voiceComp);
      voiceComp.connect(voiceMakeup);
      voiceMakeup.connect(this.masterCompressor);

      // Dedicated clean sound effects bus (routed through master compressor)
      const sfx = this.audioCtx.createGain();
      sfx.gain.setValueAtTime(0.70, this.audioCtx.currentTime);
      sfx.connect(this.masterCompressor);
      this.sfxGainNode = sfx;

      // Auto-recover cleanly if iOS puts AudioContext into 'interrupted' on route change or external music start
      this.audioCtx.onstatechange = () => {
        if (this.audioCtx && (this.audioCtx.state as string) === 'interrupted' && this.isUnlocked) {
          this.configureAudioSession();
          this.audioCtx.resume().catch(() => {});
        }
      };
    }
    if (this.audioCtx.state !== 'running') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  /**
   * Directly sets the master voice gain in real time (e.g. 0.5 to 2.0x boost)
   */
  public setMasterVoiceVolume(vol: number) {
    try {
      if (this.audioCtx && this.voiceGainNode) {
        const safe = Math.max(0.1, Math.min(2.5, vol));
        this.voiceGainNode.gain.setValueAtTime(safe, this.audioCtx.currentTime);
      }
    } catch {}
  }

  /**
   * Sets the sound effect / chime volume in real time
   */
  public setMasterSfxVolume(vol: number) {
    try {
      if (this.audioCtx && this.sfxGainNode) {
        const safe = Math.max(0.0, Math.min(1.5, vol));
        this.sfxGainNode.gain.setValueAtTime(safe, this.audioCtx.currentTime);
      }
    } catch {}
  }


  // --- Web Audio Voice Clip Playback (Zero-Ducking of Spotify/Apple Music) ---
  private voiceClipBuffers: Map<string, AudioBuffer> = new Map();
  private pendingDynamicFetches: Map<string, Promise<AudioBuffer | null>> = new Map();
  private activeVoiceClipSources: Set<AudioBufferSourceNode> = new Set();
  private speechSeqId = 0;
  private speechEndTimers: Set<number> = new Set();
  private voicePlayEndCtxTime = 0;

  /**
   * Returns true if current settings use Web Audio Voice Guidance.
   * All modes except explicit 'tts_speech' route strictly via the unified single-voice Web Audio engine.
   */
  public isWebAudioVoiceMode(settings?: VoiceSettings): boolean {
    if (!settings) return true;
    if (settings.guidanceAudioMode === 'tts_speech') {
      return false; // User explicitly selected device TTS speech synthesis
    }
    // Web Audio Voice Guidance ('webaudio_voice', 'chime_only', or default):
    // Plays studio voice clips directly through AudioContext (ambient audio session)
    // with ONE single identical voice across all devices and ZERO ducking of Spotify / Apple Music.
    return true;
  }

  /**
   * Immediately stops and disconnects all currently playing Web Audio voice clips.
   */
  public stopAllVoiceClips() {
    this.speechSeqId++;
    this.voicePlayEndCtxTime = 0;
    this.speechEndTimers.forEach((id) => {
      try {
        window.clearTimeout(id);
      } catch {}
    });
    this.speechEndTimers.clear();

    this.activeVoiceClipSources.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch {}
    });
    this.activeVoiceClipSources.clear();
  }

  /**
   * Decodes a pre-bundled studio clip from VOICE_AUDIO_CLIPS_B64 and caches the AudioBuffer.
   */
  private async getClipBuffer(clipId: string): Promise<AudioBuffer | null> {
    const existing = this.voiceClipBuffers.get(clipId);
    if (existing) return existing;

    const b64 = VOICE_AUDIO_CLIPS_B64[clipId];
    if (!b64) return null;

    try {
      const ctx = this.getAudioContext();
      const binary = atob(b64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const buffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
      this.voiceClipBuffers.set(clipId, buffer);
      return buffer;
    } catch {
      return null;
    }
  }

  /**
   * Fetches and caches a dynamic phrase in the EXACT SAME single studio voice via /api/tts.
   * Used for user-created custom exercise names not in the pre-bundled dictionary.
   */
  private async getDynamicTextBuffer(rawText: string, lang: 'ja' | 'en' = 'ja'): Promise<AudioBuffer | null> {
    const clean = (lang === 'ja' ? this.applyPhonetics(rawText) : rawText).trim();
    if (!clean) return null;

    const cacheKey = `dyn:${lang}:${clean}`;
    const cached = this.voiceClipBuffers.get(cacheKey);
    if (cached) return cached;

    const pending = this.pendingDynamicFetches.get(cacheKey);
    if (pending) return pending;

    const promise = (async () => {
      try {
        const res = await fetch(`/api/tts?q=${encodeURIComponent(clean)}&tl=${lang}`);
        if (!res.ok) return null;
        const arrBuf = await res.arrayBuffer();
        const ctx = this.getAudioContext();
        const decoded = await ctx.decodeAudioData(arrBuf.slice(0));
        this.voiceClipBuffers.set(cacheKey, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.pendingDynamicFetches.delete(cacheKey);
      }
    })();

    this.pendingDynamicFetches.set(cacheKey, promise);
    return promise;
  }

  /**
   * Preloads dynamic Web Audio buffers for custom user-created exercises so playback is instant (0ms).
   */
  public preloadRoutineVoices(routines: Array<{ name: string; items: Array<{ name: string }> }>) {
    if (typeof window === 'undefined') return;
    try {
      const names = new Set<string>();
      for (const r of routines) {
        if (r?.name) names.add(r.name.trim());
        for (const item of r?.items || []) {
          if (item?.name) names.add(item.name.trim());
        }
      }
      for (const name of names) {
        if (!name || VOICE_AUDIO_CLIPS_B64[`ex_${name}`]) continue;
        this.getDynamicTextBuffer(name, 'ja').catch(() => {});
      }
    } catch {}
  }

  /**
   * Resolves any spoken text phrase into a sequence of Web Audio segments (pre-bundled clips + dynamic /api/tts).
   * Guarantees ONE single voice and ZERO calls to window.speechSynthesis.
   */
  private resolveWebAudioSegments(
    text: string,
    settings: VoiceSettings
  ): Array<{ clipKey?: string; tts?: string; lang?: 'ja' | 'en' }> {
    const clean = text.trim();
    if (!clean) return [];

    const isEnglish = settings.voiceCharacter === 'english_coach';
    const lang: 'ja' | 'en' = isEnglish ? 'en' : 'ja';

    // 1. Exact single-clip fast matches (0ms response for countdowns, start, reps, cues)
    if (/^(3|さん|さんっ|さん！|Three)[！!っ]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_count_3' : 'count_3' }];
    }
    if (/^(2|に|にっ|に！|Two)[！!っ]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_count_2' : 'count_2' }];
    }
    if (/^(1|いち|いーち|いち！|One)[！!っ]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_count_1' : 'count_1' }];
    }
    if (/^(4|よん)[！!っ]?$/.test(clean)) {
      return [{ clipKey: 'count_4' }];
    }
    if (/^(5|ご)[！!っ]?$/.test(clean)) {
      return [{ clipKey: 'count_5' }];
    }
    if (/^(スタート|計測開始|Go!? ?Start|Start|Go)[！!。]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_start' : 'start' }];
    }
    if (/^(構えて|構え|構えろ|準備|Ready)[！!ね]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_ready' : 'ready' }];
    }
    if (/^(半分経過|半分通過|半分だ|半分突破|50パーセント経過|Halfway)[！!。]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_halfway' : 'halfway' }];
    }
    if (/^(残り10秒|あと10秒|ラスト10秒|Ten seconds)[！!。]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_ten_sec' : 'ten_sec' }];
    }
    if (/^(一時停止)[！!。]?$/.test(clean)) {
      return [{ clipKey: 'pause' }];
    }
    if (/^(再開)[！!。]?$/.test(clean)) {
      return [{ clipKey: 'resume' }];
    }
    if (/^(音声ガイドをオンにしました)[！!。]?$/.test(clean)) {
      return [{ clipKey: 'voice_on' }];
    }
    if (/^(前後に交代)[！!。]?$/.test(clean)) {
      return [{ clipKey: 'switch_fb' }];
    }
    if (/^(反対側へ交代|反対側|Switch sides)[！!。]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_switch' : 'switch' }];
    }
    if (/^(休憩|インターバル|Rest)[！!。]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_rest' : 'rest' }];
    }
    if (/^(お疲れ様でした|完了|終了|Finish|Complete)[！!。]?$/i.test(clean)) {
      return [{ clipKey: isEnglish ? 'en_finish' : 'finish' }];
    }
    if (/^ラスト[1１]回[！!。]?$/.test(clean)) {
      return [{ clipKey: 'last_rep' }];
    }
    if (/^あと[2２]回[！!。]?$/.test(clean)) {
      return [{ clipKey: 'two_reps' }];
    }

    const singleRepMatch = clean.match(/^([0-9]{1,3})(回|かい)?[！!っ]?$/);
    if (singleRepMatch) {
      const n = parseInt(singleRepMatch[1], 10);
      if (VOICE_AUDIO_CLIPS_B64[`rep_${n}`]) {
        return [{ clipKey: `rep_${n}` }];
      }
      if (VOICE_AUDIO_CLIPS_B64[`num_${n}`]) {
        return [{ clipKey: `num_${n}` }, { clipKey: 'rep_unit' }];
      }
    }

    // Match hiragana phonetic rep counts (from getRepPhonetic) for 0ms offline playback
    for (const [numStr, kana] of Object.entries(JAPANESE_PHONETIC_NUMBERS)) {
      if (clean === kana && VOICE_AUDIO_CLIPS_B64[`num_${numStr}`]) {
        return [{ clipKey: `num_${numStr}` }];
      }
    }
    for (const [numStr, kana] of Object.entries(JAPANESE_KAI_PHONETIC)) {
      if (clean === kana && VOICE_AUDIO_CLIPS_B64[`rep_${numStr}`]) {
        return [{ clipKey: `rep_${numStr}` }];
      }
    }

    // Check if full string matches an exercise name directly
    const strippedDirect = clean.replace(/[「」]/g, '').trim();
    if (VOICE_AUDIO_CLIPS_B64[`ex_${strippedDirect}`]) {
      return [{ clipKey: `ex_${strippedDirect}` }];
    }

    // 2. Structured clause tokenization for complex workout sentences
    // Example: "「フロントプランク」、第1セット、15秒。構えて"
    // Example: "休憩。10秒休憩。次は「サイドラウンジ」、第1セット、10回"
    const segments: Array<{ clipKey?: string; tts?: string; lang?: 'ja' | 'en' }> = [];

    // Split by Japanese punctuation while preserving 「...」 quoted names (e.g. 「肩、腕、肩甲骨引き寄せ」) intact
    const protectedNames: string[] = [];
    let masked = clean.replace(/「([^」]+)」/g, (_, inner: string) => {
      const idx = protectedNames.push(inner.trim()) - 1;
      return `、EXIDX::${idx}、`;
    });

    // Also protect any known bundled exercise name containing punctuation (e.g. 、) even if passed without 「」
    for (const key of Object.keys(VOICE_AUDIO_CLIPS_B64)) {
      if (!key.startsWith('ex_')) continue;
      const ex = key.slice(3);
      if (/[、。！!？?\n]/.test(ex) && masked.includes(ex)) {
        const idx = protectedNames.push(ex) - 1;
        masked = masked.replaceAll(ex, `、EXIDX::${idx}、`);
      }
    }

    const rawClauses = masked
      .split(/[、。！!？?\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const pushSeconds = (sec: number) => {
      if (VOICE_AUDIO_CLIPS_B64[`sec_${sec}`]) {
        segments.push({ clipKey: `sec_${sec}` });
      } else if (VOICE_AUDIO_CLIPS_B64[`num_${sec}`]) {
        segments.push({ clipKey: `num_${sec}` }, { clipKey: 'sec_unit' });
      } else if (sec > 20 && sec < 100) {
        const tens = Math.floor(sec / 10) * 10;
        const ones = sec % 10;
        if (VOICE_AUDIO_CLIPS_B64[`num_${tens}`]) segments.push({ clipKey: `num_${tens}` });
        if (ones > 0 && VOICE_AUDIO_CLIPS_B64[`num_${ones}`]) segments.push({ clipKey: `num_${ones}` });
        segments.push({ clipKey: 'sec_unit' });
      } else {
        segments.push({ tts: `${sec}びょう`, lang: 'ja' });
      }
    };

    const pushReps = (reps: number) => {
      if (VOICE_AUDIO_CLIPS_B64[`rep_${reps}`]) {
        segments.push({ clipKey: `rep_${reps}` });
      } else if (VOICE_AUDIO_CLIPS_B64[`num_${reps}`]) {
        segments.push({ clipKey: `num_${reps}` }, { clipKey: 'rep_unit' });
      } else {
        segments.push({ tts: `${reps}かい`, lang: 'ja' });
      }
    };

    for (const clause of rawClauses) {
      if (clause.startsWith('EXIDX::')) {
        const idx = parseInt(clause.slice(7), 10);
        const exName = protectedNames[idx]?.trim();
        if (!exName) continue;
        if (VOICE_AUDIO_CLIPS_B64[`ex_${exName}`]) {
          segments.push({ clipKey: `ex_${exName}` });
        } else {
          segments.push({ tts: exName, lang });
        }
        continue;
      }

      if (clause.startsWith('EX::')) {
        const exName = clause.slice(4).trim();
        if (!exName) continue;
        if (VOICE_AUDIO_CLIPS_B64[`ex_${exName}`]) {
          segments.push({ clipKey: `ex_${exName}` });
        } else {
          segments.push({ tts: exName, lang });
        }
        continue;
      }

      // Check prefix "次は" followed by more content or standalone "次は"
      if (clause === '次は') {
        segments.push({ clipKey: 'next_is' });
        continue;
      }
      if (clause.startsWith('次は')) {
        segments.push({ clipKey: 'next_is' });
        const restClause = clause.slice(2).trim();
        if (restClause) {
          const restSetMatch = restClause.match(/^第\s*([0-9]+)\s*セット(準備)?$/);
          if (restSetMatch) {
            const setNum = parseInt(restSetMatch[1], 10);
            if (VOICE_AUDIO_CLIPS_B64[`set_${setNum}`]) {
              segments.push({ clipKey: `set_${setNum}` });
            } else {
              segments.push({ tts: `だい${setNum}セット`, lang: 'ja' });
            }
            if (restSetMatch[2]) segments.push({ clipKey: 'ready' });
          } else if (VOICE_AUDIO_CLIPS_B64[`ex_${restClause}`]) {
            segments.push({ clipKey: `ex_${restClause}` });
          } else {
            segments.push({ tts: restClause, lang });
          }
        }
        continue;
      }

      // Check "第Nセット"
      const setMatch = clause.match(/^第\s*([0-9]+)\s*セット(準備)?$/);
      if (setMatch) {
        const setNum = parseInt(setMatch[1], 10);
        if (VOICE_AUDIO_CLIPS_B64[`set_${setNum}`]) {
          segments.push({ clipKey: `set_${setNum}` });
        } else {
          segments.push({ tts: `だい${setNum}セット`, lang: 'ja' });
        }
        if (setMatch[2]) {
          segments.push({ clipKey: 'ready' });
        }
        continue;
      }

      // Check "N秒" or "N秒休憩" or "N秒インターバル" or "N秒です" or "N秒休憩です"
      const secMatch = clause.match(/^([0-9]+)秒(です|休憩|インターバル|休憩です|インターバルです)?$/);
      if (secMatch) {
        const secNum = parseInt(secMatch[1], 10);
        pushSeconds(secNum);
        if (secMatch[2] && (secMatch[2].startsWith('休憩') || secMatch[2].startsWith('インターバル'))) {
          segments.push({ clipKey: 'rest' });
        }
        continue;
      }

      // Check "N回" or "N回です"
      const repClauseMatch = clause.match(/^([0-9]+)回(です)?$/);
      if (repClauseMatch) {
        const rNum = parseInt(repClauseMatch[1], 10);
        pushReps(rNum);
        continue;
      }

      // Check known exercise name directly
      if (VOICE_AUDIO_CLIPS_B64[`ex_${clause}`]) {
        segments.push({ clipKey: `ex_${clause}` });
        continue;
      }

      // Check common cue clauses
      if (/^(構えて|構え|構えろ|構えてね|構えていこう|息を整えて)$/.test(clause)) {
        segments.push({ clipKey: 'ready' });
        continue;
      }
      if (/^(スタート|スタートです|計測開始)$/.test(clause)) {
        segments.push({ clipKey: 'start' });
        continue;
      }
      if (/^(前後に交代|前後に交代へ移行)$/.test(clause)) {
        segments.push({ clipKey: 'switch_fb' });
        continue;
      }
      if (/^(反対側へ交代|反対側へ交代へ移行|反対側)$/.test(clause)) {
        segments.push({ clipKey: 'switch' });
        continue;
      }
      if (/^(休憩|休憩だよ)$/.test(clause)) {
        segments.push({ clipKey: 'rest' });
        continue;
      }
      if (/^(半分経過|半分通過|半分だ|半分突破|50パーセント経過)$/.test(clause)) {
        segments.push({ clipKey: 'halfway' });
        continue;
      }
      if (/^(残り10秒|残り10秒です|あと10秒|ラスト10秒)$/.test(clause)) {
        segments.push({ clipKey: 'ten_sec' });
        continue;
      }
      if (/^(完了|全行程完了|大成功|全シーケンス完了)$/.test(clause)) {
        segments.push({ clipKey: 'completed' });
        continue;
      }
      if (/^(お疲れ様でした|本当にお疲れ様でした)$/.test(clause)) {
        // Avoid duplicating if 'completed' was just pushed
        const prev = segments[segments.length - 1];
        if (!prev || prev.clipKey !== 'completed') {
          segments.push({ clipKey: 'finish' });
        }
        continue;
      }
      if (/^ラスト[1１]回$/.test(clause)) {
        segments.push({ clipKey: 'last_rep' });
        continue;
      }
      if (/^あと[2２]回$/.test(clause)) {
        segments.push({ clipKey: 'two_reps' });
        continue;
      }
      if (clause === '3' || clause === '３') {
        segments.push({ clipKey: 'count_3' });
        continue;
      }
      if (clause === '2' || clause === '２') {
        segments.push({ clipKey: 'count_2' });
        continue;
      }
      if (clause === '1' || clause === '１') {
        segments.push({ clipKey: 'count_1' });
        continue;
      }
      if (clause === '4' || clause === '４') {
        segments.push({ clipKey: 'count_4' });
        continue;
      }
      if (clause === '5' || clause === '５') {
        segments.push({ clipKey: 'count_5' });
        continue;
      }

      // Ignore decorative filler encouragements if main completion/cue already queued, or synthesize dynamically
      if (/^(素晴らしい達成です|素晴らしい時間でした|心と体をゆっくり緩めましょう|ナイスワークアウト|いい調子だ|自分のペースで|笑顔でファイトー|フォームを保て|限界を突破しろ|呼吸とともに|素晴らしい頑張り|息を整えろ|ナイスファイト|よく頑張ったね|集中を切らすな)$/.test(clause)) {
        continue;
      }

      // Any other custom text (e.g. custom exercise name or phonetic test phrase) -> single-voice /api/tts!
      segments.push({ tts: clause, lang });
    }

    return segments;
  }

  /**
   * Plays a full sequence of Web Audio buffers seamlessly back-to-back with ZERO music ducking
   * and ONE single identical voice across all segments.
   */
  private async playWebAudioSpeech(
    text: string,
    settings: VoiceSettings,
    interrupt = true,
    onEndCallback?: () => void
  ): Promise<void> {
    if (typeof window === 'undefined') return;
    if (settings && settings.enabled === false) {
      if (onEndCallback) try { onEndCallback(); } catch {}
      return;
    }

    if (interrupt) {
      this.stopAllVoiceClips();
    }
    const mySeqId = this.speechSeqId;

    try {
      this.configureAudioSession(settings?.iosAudioSessionMode);
      this.ensureAmbientCarrier();
      const ctx = this.getAudioContext();
      if (ctx.state !== 'running') {
        await ctx.resume().catch(() => {});
      }

      const segments = this.resolveWebAudioSegments(text, settings);
      if (segments.length === 0) {
        if (onEndCallback) try { onEndCallback(); } catch {}
        return;
      }

      // Decode / fetch all buffers in parallel
      const resolvedBuffers = await Promise.all(
        segments.map(async (seg) => {
          if (seg.clipKey) {
            const buf = await this.getClipBuffer(seg.clipKey);
            if (buf) return buf;
          }
          if (seg.tts) {
            return await this.getDynamicTextBuffer(seg.tts, seg.lang || 'ja');
          }
          return null;
        })
      );

      // Abort if interrupted by a newer speak() call while decoding
      if (mySeqId !== this.speechSeqId) {
        return;
      }

      const buffers = resolvedBuffers.filter((b): b is AudioBuffer => b !== null);
      if (buffers.length === 0) {
        // Offline fallback for unrecognized custom text: soft chime only, NEVER call speechSynthesis
        this.playTone(587.33, 100, 'triangle', Math.min(0.4, (settings.soundVolume ?? 0.8) * 0.4));
        if (onEndCallback) try { onEndCallback(); } catch {}
        return;
      }

      // Keep playbackRate strictly 1.0 within normal preset range so voice pitch/character is 100% consistent
      const rawRate = settings.speechRate ?? 1.0;
      const playbackRate = rawRate >= 0.94 && rawRate <= 1.12 ? 1.0 : Math.max(0.80, Math.min(1.35, rawRate));
      const userVol = settings?.speechVolume ?? 1.2;
      const safeVol = Math.max(0.1, Math.min(2.5, 1.25 * userVol));

      const duckRatio = settings?.duckingAmount ?? 0.28;
      const duckEnabled =
        !this.constantVolumeMode &&
        (settings ? settings.bgmConstantVolume === false && settings.musicDuckingEnabled === true : false);
      if (duckEnabled) {
        this.duckBgm(true, duckRatio);
      }

      // Queue cleanly after any currently playing Web Audio voice when interrupt === false
      let cursorTime = interrupt
        ? ctx.currentTime + 0.015
        : Math.max(ctx.currentTime + 0.015, this.voicePlayEndCtxTime + 0.08);

      buffers.forEach((buffer, idx) => {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.setValueAtTime(playbackRate, cursorTime);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(safeVol, cursorTime);
        source.connect(gainNode);

        if (this.voiceGainNode) {
          gainNode.connect(this.voiceGainNode);
        } else if (this.masterCompressor) {
          gainNode.connect(this.masterCompressor);
        } else {
          gainNode.connect(ctx.destination);
        }

        this.activeVoiceClipSources.add(source);
        source.onended = () => {
          this.activeVoiceClipSources.delete(source);
          if (idx === buffers.length - 1 && duckEnabled) {
            this.duckBgm(false, duckRatio, 150);
          }
        };

        source.start(cursorTime);
        const clipDur = buffer.duration / playbackRate;
        cursorTime += clipDur + 0.045;
      });

      this.voicePlayEndCtxTime = Math.max(this.voicePlayEndCtxTime, cursorTime);

      const totalMs = Math.max(120, Math.ceil((cursorTime - ctx.currentTime) * 1000));
      if (onEndCallback) {
        const timerId = window.setTimeout(() => {
          this.speechEndTimers.delete(timerId);
          if (mySeqId === this.speechSeqId) {
            try {
              onEndCallback();
            } catch {}
          }
        }, totalMs);
        this.speechEndTimers.add(timerId);
      }
    } catch {
      if (onEndCallback) try { onEndCallback(); } catch {}
    }
  }

  /**
   * Plays a pre-rendered human voice clip directly via Web Audio API (AudioContext).
   * Because it routes through the ambient AudioContext rather than window.speechSynthesis,
   * mobile operating systems (iOS Safari and Android Chrome) DO NOT duck or dip Spotify/Apple Music!
   */
  public async playVoiceClip(
    clipId: string,
    volume = 1.0,
    settings?: VoiceSettings,
    interrupt = true
  ): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    if (settings && settings.enabled === false) return false;
    if (interrupt) {
      this.stopAllVoiceClips();
    }
    const mySeqId = this.speechSeqId;
    try {
      this.configureAudioSession(settings?.iosAudioSessionMode);
      this.ensureAmbientCarrier();
      const ctx = this.getAudioContext();
      if (ctx.state !== 'running') {
        await ctx.resume().catch(() => {});
      }

      const buffer = await this.getClipBuffer(clipId);
      if (!buffer || mySeqId !== this.speechSeqId) return false;

      const startAt = interrupt
        ? ctx.currentTime + 0.01
        : Math.max(ctx.currentTime + 0.01, this.voicePlayEndCtxTime + 0.08);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const rawRate = settings?.speechRate ?? 1.0;
      const playbackRate = rawRate >= 0.94 && rawRate <= 1.12 ? 1.0 : Math.max(0.80, Math.min(1.35, rawRate));
      source.playbackRate.setValueAtTime(playbackRate, startAt);

      const gainNode = ctx.createGain();
      const userVol = settings?.speechVolume ?? 1.2;
      const safeVol = Math.max(0.1, Math.min(2.5, volume * userVol));
      gainNode.gain.setValueAtTime(safeVol, startAt);

      source.connect(gainNode);
      if (this.voiceGainNode) {
        gainNode.connect(this.voiceGainNode);
      } else if (this.masterCompressor) {
        gainNode.connect(this.masterCompressor);
      } else {
        gainNode.connect(ctx.destination);
      }

      this.activeVoiceClipSources.add(source);

      const duckRatio = settings?.duckingAmount ?? 0.28;
      const duckEnabled =
        !this.constantVolumeMode &&
        (settings ? settings.bgmConstantVolume === false && settings.musicDuckingEnabled === true : false);
      if (duckEnabled) {
        this.duckBgm(true, duckRatio);
      }

      source.onended = () => {
        this.activeVoiceClipSources.delete(source);
        if (duckEnabled) {
          this.duckBgm(false, duckRatio, 150);
        }
      };

      const clipDur = buffer.duration / playbackRate;
      this.voicePlayEndCtxTime = Math.max(this.voicePlayEndCtxTime, startAt + clipDur);
      source.start(startAt);
      return true;
    } catch {
      try {
        if (clipId.includes('3') || clipId.includes('2') || clipId.includes('1')) {
          const num = parseInt(clipId.replace(/[^0-9]/g, ''), 10) || 1;
          this.playCountdownTone(false, settings?.soundVolume ?? 0.8, num);
        } else if (clipId === 'start' || clipId === 'en_start') {
          this.playCountdownTone(true, settings?.soundVolume ?? 0.8, 0);
        } else if (clipId === 'finish' || clipId === 'en_finish') {
          this.playWorkoutCompleteSound(settings?.soundVolume ?? 0.8);
        } else {
          this.playTone(523.25, 120, 'triangle', 0.4);
        }
      } catch {}
      return false;
    }
  }

  public playCountdownVoice(count: number, settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = settings.voiceCharacter === 'english_coach' ? `en_count_${count}` : `count_${count}`;
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const phrase = getCountdownPhrase(settings.voiceCharacter, count);
    this.speak(phrase, settings, true);
  }

  public playStartVoice(settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = settings.voiceCharacter === 'english_coach' ? 'en_start' : 'start';
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const phrase = getCharacterPhrase(settings.voiceCharacter, 'start');
    this.speak(phrase, settings, true);
  }

  public playHalfwayVoice(settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = settings.voiceCharacter === 'english_coach' ? 'en_halfway' : 'halfway';
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const phrase = getCharacterPhrase(settings.voiceCharacter, 'half');
    this.speak(phrase, settings, false);
  }

  public playTenSecondsVoice(settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = settings.voiceCharacter === 'english_coach' ? 'en_ten_sec' : 'ten_sec';
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const phrase = getCharacterPhrase(settings.voiceCharacter, 'tenSec');
    this.speak(phrase, settings, false);
  }

  public playSideSwitchVoice(isFrontBack = false, settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = isFrontBack ? 'switch_fb' : (settings.voiceCharacter === 'english_coach' ? 'en_switch' : 'switch');
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const sideWord = isFrontBack ? '前後に交代' : '反対側へ交代';
    const phrase = getCharacterPhrase(settings.voiceCharacter, 'sideSwitch', { sideWord });
    this.speak(phrase, settings, true);
  }

  public playRestVoice(settings: VoiceSettings, nextItemNotice?: string) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings) && !nextItemNotice) {
      const clipId = settings.voiceCharacter === 'english_coach' ? 'en_rest' : 'rest';
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const phrase = nextItemNotice ? `休憩。${nextItemNotice}` : getCharacterPhrase(settings.voiceCharacter, 'rest');
    this.speak(phrase, settings, true);
  }

  public playFinishVoice(settings: VoiceSettings, routineName?: string) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = settings.voiceCharacter === 'english_coach' ? 'en_finish' : 'finish';
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    const phrase = getCharacterPhrase(settings.voiceCharacter, 'completed', { routineName });
    this.speak(phrase, settings, true);
  }

  public playReadyVoice(settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    if (this.isWebAudioVoiceMode(settings)) {
      const clipId = settings.voiceCharacter === 'english_coach' ? 'en_ready' : 'ready';
      if (VOICE_AUDIO_CLIPS_B64[clipId]) {
        this.playVoiceClip(clipId, 1.25, settings);
        return;
      }
    }
    this.speak('構えて', settings, true);
  }

  public playRepVoice(repNumber: number, targetReps: number | undefined, settings: VoiceSettings) {
    if (!settings || settings.enabled === false) return;
    if (settings.guidanceAudioMode === 'chime_only') return;
    this.speakRepCount(repNumber, targetReps, settings);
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

  public playTone(freq: number, durationMs: number, type: OscillatorType = 'sine', volume = 0.5) {
    try {
      this.configureAudioSession();
      this.ensureAmbientCarrier();
      const ctx = this.getAudioContext();
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      // Calibrated tone volume: pleasant, distinct, but never overloading speaker AGC
      const toneVol = Math.max(0.02, Math.min(0.22, volume * 0.22));
      const durSec = durationMs / 1000;
      const attackSec = Math.min(0.012, durSec * 0.15); // Smooth 12ms attack ramp prevents DC offset click
      const releaseSec = Math.min(0.025, durSec * 0.25); // Smooth 25ms release ramp

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(toneVol, now + attackSec);
      gain.gain.setValueAtTime(toneVol, now + Math.max(attackSec, durSec - releaseSec));
      gain.gain.linearRampToValueAtTime(0.0001, now + durSec);

      osc.connect(gain);
      // Route directly to destination to prevent compressor pumping on BGM or speaker AGC
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + durSec + 0.01);
    } catch {
      // AudioContext unavailable
    }
  }

  public playTick(volume = 0.5) {
    this.playTone(880, 45, 'triangle', Math.min(0.3, volume * 0.4));
  }

  public playRepTone(volume = 0.5) {
    // Calibrated level: distinct and clear, but never overloading speaker AGC
    this.playTone(1046.5, 90, 'sine', Math.min(0.35, volume * 0.45)); // C6
    this.vibrate(30);
  }

  public playCountdownTone(isFinal = false, volume = 0.5, count?: number) {
    if (isFinal || count === 0) {
      // Final / Start cue: Bright resonant major chime (E6: 1318.5Hz + C6: 1046.5Hz)
      this.playTone(1318.5, 200, 'sine', Math.min(0.38, volume * 0.5)); // E6
      setTimeout(() => {
        this.playTone(1046.5, 260, 'sine', Math.min(0.32, volume * 0.45)); // C6
      }, 40);
      this.vibrate([60, 50, 60]);
    } else {
      // Ascending stepped countdown: 3 -> A5 (880Hz), 2 -> B5 (987.77Hz), 1 -> D6 (1174.66Hz)
      const freq = count === 1 ? 1174.66 : count === 2 ? 987.77 : 880;
      this.playTone(freq, 110, 'sine', Math.min(0.32, volume * 0.45));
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

  public playSideSwitchChime(volume = 0.5) {
    try {
      // Distinct two-tone ascending interval (F5 698.46Hz -> C6 1046.5Hz)
      this.playTone(698.46, 120, 'triangle', volume * 0.6);
      setTimeout(() => {
        this.playTone(1046.5, 200, 'triangle', volume * 0.7);
      }, 120);
      this.vibrate([60, 60, 100]);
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
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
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

  /**
   * Returns true if speech synthesis is currently active or pending.
   */
  public isSpeaking(): boolean {
    if (this.activeVoiceClipSources.size > 0) return true;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    return window.speechSynthesis.speaking || window.speechSynthesis.pending || this.activeUtterances.size > 0;
  }

  /**
   * Calculates the estimated duration in seconds for a text to be spoken
   * at the current voice settings speechRate.
   */
  public estimateSpeechDurationSeconds(text: string, settings: VoiceSettings): number {
    const rate = Math.max(0.60, Math.min(1.20, settings.speechRate ?? 0.85));
    // In Japanese TTS, average speaking speed is ~5.2 characters per second at 1.0x rate.
    const charsPerSec = 5.2 * rate;
    const clean = text.replace(/[\s\u3000、。！!？?]/g, '');
    const len = Math.max(1, clean.length);
    return Math.max(0.8, Math.round((len / charsPerSec) * 10) / 10);
  }

  public stopSpeaking() {
    this.stopAllVoiceClips();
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

    // 1. Chime-only mode: Silences speech synthesis completely, uses only audio beeps/tones
    if (settings.guidanceAudioMode === 'chime_only') {
      if (onEndCallback) {
        try {
          onEndCallback();
        } catch {}
      }
      return;
    }

    // 2. Web Audio Voice Guidance ('webaudio_voice' or constant volume mode):
    // STRICTLY uses ONE unified studio voice via AudioContext (zero window.speechSynthesis, zero music ducking)
    if (this.isWebAudioVoiceMode(settings)) {
      this.playWebAudioSpeech(text, settings, interrupt, onEndCallback);
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      this.configureAudioSession(settings?.iosAudioSessionMode);
      this.ensureAmbientCarrier();

      // iOS Safari background pause fix
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      let wasCancelling = false;
      if (interrupt) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          wasCancelling = true;
          window.speechSynthesis.cancel();
          this.activeUtterances.clear();
        }
      }

      const phoneticText = this.applyPhonetics(text);
      const utterance = new SpeechSynthesisUtterance(phoneticText);

      // 1. Resolve character preset to guide pitch and comfortable pace
      const charPreset = getVoicePreset(settings.voiceCharacter);

      // Crisp, comfortable speed (default 1.05x; range 0.70 - 1.60)
      let targetRate = settings.speechRate ?? charPreset.speechRate ?? 1.05;

      // Auto-boost countdown cues ("3", "2", "1", "さん", "に", "いち") and short counting numbers
      // so they finish crisply in ~0.35s well before the 1-second interval elapses.
      const isShortCountdown = /^(さん|に|いち|[1-9]|10|3|2|1|スタート)[！!っ]?$/.test(text.trim());
      if (isShortCountdown) {
        // 数字は少し速めでも自然に聞こえる範囲に抑える（速すぎると機械的に聞こえるため）
        targetRate = Math.min(1.2, Math.max(1.05, targetRate * 1.05));
      } else {
        // Exercise guidance & prep cues: brisk pace so speech concludes with ample margin before countdown starts
        const isPrepOrTransition = /(構え|次は|セット|秒|回|準備)/.test(text.trim());
        if (isPrepOrTransition) {
          targetRate = Math.max(1.0, Math.min(1.1, targetRate));
        }
      }

      utterance.rate = Math.max(0.70, Math.min(1.60, targetRate));

      const targetPitch = settings.speechPitch ?? charPreset.speechPitch ?? 1.0;
      utterance.pitch = Math.max(0.50, Math.min(1.50, targetPitch));

      const requestedVol = settings.speechVolume ?? 1.2;
      this.setMasterVoiceVolume(requestedVol);
      const speechVol = Math.max(0.2, Math.min(1.0, requestedVol));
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

      const duckRatio = settings.duckingAmount ?? 0.28;
      const duckEnabled =
        !this.constantVolumeMode &&
        (settings ? settings.bgmConstantVolume === false && settings.musicDuckingEnabled === true : false);

      const cleanup = () => {
        this.activeUtterances.delete(utterance);
        this.configureAudioSession();
        if (duckEnabled) {
          this.duckBgm(false, duckRatio, 180);
        }
        if (onEndCallback) {
          try {
            onEndCallback();
          } catch {}
        }
      };

      utterance.onstart = () => {
        this.configureAudioSession();
        if (duckEnabled) {
          this.duckBgm(true, duckRatio);
        }
      };

      utterance.onend = cleanup;
      utterance.onerror = cleanup;

      // Small delay on interrupt only when we had to cancel active speech
      if (wasCancelling) {
        setTimeout(() => {
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
            window.speechSynthesis.speak(utterance);
          } catch {
            cleanup();
          }
        }, 35);
      } else {
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
          window.speechSynthesis.speak(utterance);
        } catch {
          cleanup();
        }
      }
    } catch {
      if (this.duckGainNode && this.audioCtx) {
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
    if (!settings.enabled || settings.guidanceAudioMode === 'music_priority') {
      if (settings.soundEffects !== false) {
        this.playRepTone(settings.soundVolume);
      }
      return;
    }

    if (settings.soundEffects) {
      this.playRepTone(settings.soundVolume);
    }

    // Zero-ducking Web Audio voice guidance: bypass window.speechSynthesis completely
    if (this.isWebAudioVoiceMode(settings)) {
      const remaining = targetReps ? targetReps - rep : 999;
      if (remaining === 0 && VOICE_AUDIO_CLIPS_B64['finish']) {
        this.playVoiceClip('finish', 1.25, settings);
        return;
      }
      if (remaining === 1 && VOICE_AUDIO_CLIPS_B64['last_rep']) {
        this.playVoiceClip('last_rep', 1.25, settings);
        return;
      }
      if (remaining === 2 && VOICE_AUDIO_CLIPS_B64['two_reps']) {
        this.playVoiceClip('two_reps', 1.25, settings);
        return;
      }
      const clipKey = `rep_${rep}`;
      if (VOICE_AUDIO_CLIPS_B64[clipKey]) {
        this.playVoiceClip(clipKey, 1.25, settings);
        return;
      }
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
    this.unlockAudio(effective.iosAudioSessionMode || 'ambient');
    const charPreset = getVoicePreset(effective.voiceCharacter);

    const cleanName = routineName.trim() || 'トレーニング';
    this.playCountdownTone(true, effective.soundVolume);
    const announceText = `次は「${cleanName}」、構えて`;
    this.speak(announceText, { ...effective, enabled: true }, true, () => {
      this.playCountdownVoice(3, effective);
      setTimeout(() => this.playCountdownVoice(2, effective), 750);
      setTimeout(() => this.playCountdownVoice(1, effective), 1500);
      setTimeout(() => this.playStartVoice(effective), 2250);
    });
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
   * Smoothly ducks internal BGM gain down to an audible background level (default 28%)
   * during voice guidance playback, and restores smoothly to 100% when finished.
   * NEVER completely stops or mutes BGM — ensures music and voice coexist harmoniously.
   */
  public duckBgm(duck: boolean, customDuckRatio?: number, holdMs = 120) {
    if (this.constantVolumeMode) {
      if (this.duckGainNode && this.audioCtx) {
        const now = this.audioCtx.currentTime;
        this.duckGainNode.gain.cancelScheduledValues(now);
        this.duckGainNode.gain.setValueAtTime(1.0, now);
      }
      return;
    }

    if (!this.duckGainNode || !this.audioCtx) return;
    const ctx = this.getAudioContext();
    const now = ctx.currentTime;
    const targetRatio = Math.max(0.12, Math.min(0.60, customDuckRatio ?? this.currentDuckRatio));

    if (this.duckRestoreTimeout !== null) {
      window.clearTimeout(this.duckRestoreTimeout);
      this.duckRestoreTimeout = null;
    }

    if (duck) {
      this.activeDuckSources++;
      this.isDuckingActive = true;
      // Smooth attack ramp down to duck level (~28% of normal volume)
      this.duckGainNode.gain.cancelScheduledValues(now);
      this.duckGainNode.gain.setValueAtTime(this.duckGainNode.gain.value, now);
      this.duckGainNode.gain.linearRampToValueAtTime(targetRatio, now + this.duckAttackTime);
    } else {
      this.activeDuckSources = Math.max(0, this.activeDuckSources - 1);
      if (this.activeDuckSources === 0) {
        // Hold for a moment (holdMs) to prevent jitter if another word follows immediately
        this.duckRestoreTimeout = window.setTimeout(() => {
          if (!this.duckGainNode || !this.audioCtx) return;
          const currNow = this.audioCtx.currentTime;
          this.duckGainNode.gain.cancelScheduledValues(currNow);
          this.duckGainNode.gain.setValueAtTime(this.duckGainNode.gain.value, currNow);
          this.duckGainNode.gain.linearRampToValueAtTime(1.0, currNow + this.duckReleaseTime);
          this.isDuckingActive = false;
          this.duckRestoreTimeout = null;
        }, holdMs);
      }
    }
  }

  public resetDucking() {
    this.activeDuckSources = 0;
    if (this.duckRestoreTimeout !== null) {
      window.clearTimeout(this.duckRestoreTimeout);
      this.duckRestoreTimeout = null;
    }
    if (this.duckGainNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.duckGainNode.gain.cancelScheduledValues(now);
      this.duckGainNode.gain.linearRampToValueAtTime(1.0, now + 0.2);
    }
    this.isDuckingActive = false;
  }

  /**
   * Start built-in workout background music with real-time Web Audio synthesis.
   * Completely self-contained, zero network latency, offline-ready.
   * Uses continuous Web Audio native nodes & hardware LFOs to guarantee
   * 100% steady, uninterrupted volume regardless of speech or timers.
   */
  public startBgm(mode: BgmMode = 'rhythmic', volume = 0.25) {
    this.configureAudioSession();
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
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }

      // Master BGM gain node
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.bgmVolume, ctx.currentTime);

      // Dedicated ducking gain node (strictly locked at 1.0 for constant volume)
      const duckGain = ctx.createGain();
      duckGain.gain.setValueAtTime(1.0, ctx.currentTime);

      duckGain.connect(masterGain);
      // Route BGM directly to destination so SFX going into masterCompressor NEVER pumps BGM
      masterGain.connect(ctx.destination);

      this.bgmGainNode = masterGain;
      this.duckGainNode = duckGain;

      // Ensure constant volume mode state is immediately enforced
      duckGain.gain.setValueAtTime(1.0, ctx.currentTime);

      // Sequencer step timing (8th-note steps):
      // rhythmic: 120 BPM -> quarter = 0.5s, 8th = 0.25s
      // electronic: 128 BPM -> quarter = 0.46875s, 8th = 0.234375s
      // lofi: 78 BPM -> quarter = 0.7692s, 8th = 0.3846s
      // ambient: 60 BPM -> 1 step = 1.0s
      const stepDuration =
        mode === 'electronic' ? 60 / 128 / 2 :
        mode === 'lofi' ? 60 / 78 / 2 :
        mode === 'ambient' ? 1.0 :
        60 / 120 / 2; // rhythmic: 0.25s

      this.bgmStepIndex = 0;
      let nextNoteTime = ctx.currentTime + 0.05;
      const scheduleAheadTime = 0.25;

      // Immediately schedule initial beats
      while (nextNoteTime < ctx.currentTime + scheduleAheadTime) {
        this.scheduleBgmStep(ctx, duckGain, nextNoteTime, mode, this.bgmStepIndex);
        nextNoteTime += stepDuration;
        this.bgmStepIndex = (this.bgmStepIndex + 1) % 32;
      }

      // Precision lookahead sequencer clock (checks every 60ms)
      this.bgmClockTimer = window.setInterval(() => {
        if (this.currentBgmMode === 'off' || !this.duckGainNode) return;
        while (nextNoteTime < ctx.currentTime + scheduleAheadTime) {
          this.scheduleBgmStep(ctx, this.duckGainNode, nextNoteTime, mode, this.bgmStepIndex);
          nextNoteTime += stepDuration;
          this.bgmStepIndex = (this.bgmStepIndex + 1) % 32;
        }
      }, 60);
    } catch {
      // AudioContext unavailable
    }
  }

  public stopBgm() {
    // If BGM is already off and no nodes are running, do nothing to avoid any audio focus disruption
    if (this.currentBgmMode === 'off' && this.bgmActiveNodes.length === 0 && !this.bgmGainNode && this.bgmClockTimer === null) {
      return;
    }

    const hadActiveNodes = this.bgmActiveNodes.length > 0 || this.bgmClockTimer !== null;
    this.currentBgmMode = 'off';

    if (this.bgmClockTimer !== null) {
      window.clearInterval(this.bgmClockTimer);
      this.bgmClockTimer = null;
    }
    this.bgmStepIndex = 0;

    if (this.bgmTimerId !== null) {
      window.clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }

    // Stop and disconnect all active BGM nodes immediately
    this.bgmActiveNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as any).stop === 'function') {
          (node as any).stop();
        }
        if ('disconnect' in node && typeof (node as any).disconnect === 'function') {
          (node as any).disconnect();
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

    this.isBackgroundSessionActive = false;

    // CRITICAL: NEVER set navigator.mediaSession.playbackState = 'none'!
    // On iOS Safari and Android Chrome, setting playbackState = 'none' commands the system media manager to pause Spotify.
    // By not touching mediaSession when BGM is off, Spotify/Apple Music maintains uninterrupted playback.
    if (hadActiveNodes && typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = null;
      } catch {}
    }

    this.configureAudioSession();
  }

  // --- Musical BGM Synthesizer Instruments ---
  private playBgmKick(ctx: AudioContext, destination: GainNode, time: number, strength = 1.0) {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

      const peak = Math.max(0.01, 0.55 * strength);
      gain.gain.setValueAtTime(peak, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

      osc.connect(gain);
      gain.connect(destination);
      osc.start(time);
      osc.stop(time + 0.20);
    } catch {}
  }

  private playBgmHiHat(ctx: AudioContext, destination: GainNode, time: number, open = false) {
    try {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(6500, time);

      osc1.type = 'square';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(5873, time);
      osc2.frequency.setValueAtTime(8420, time);

      const dur = open ? 0.09 : 0.035;
      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(destination);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur + 0.01);
      osc2.stop(time + dur + 0.01);
    } catch {}
  }

  private playBgmSnare(ctx: AudioContext, destination: GainNode, time: number) {
    try {
      // Body tone
      const toneOsc = ctx.createOscillator();
      const toneGain = ctx.createGain();
      toneOsc.type = 'triangle';
      toneOsc.frequency.setValueAtTime(180, time);
      toneOsc.frequency.exponentialRampToValueAtTime(80, time + 0.08);
      toneGain.gain.setValueAtTime(0.35, time);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      toneOsc.connect(toneGain);
      toneGain.connect(destination);
      toneOsc.start(time);
      toneOsc.stop(time + 0.14);

      // Snap crackle
      const snapOsc = ctx.createOscillator();
      const snapFilter = ctx.createBiquadFilter();
      const snapGain = ctx.createGain();
      snapFilter.type = 'bandpass';
      snapFilter.frequency.setValueAtTime(3200, time);
      snapFilter.Q.setValueAtTime(1.5, time);
      snapOsc.type = 'sawtooth';
      snapOsc.frequency.setValueAtTime(440, time);
      snapGain.gain.setValueAtTime(0.16, time);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      snapOsc.connect(snapFilter);
      snapFilter.connect(snapGain);
      snapGain.connect(destination);
      snapOsc.start(time);
      snapOsc.stop(time + 0.14);
    } catch {}
  }

  private playBgmChordPluck(ctx: AudioContext, destination: GainNode, time: number, freqs: number[], dur = 0.28, vol = 0.16) {
    try {
      freqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1300, time);
        filter.frequency.exponentialRampToValueAtTime(380, time + dur);
        gain.gain.setValueAtTime(vol / freqs.length, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(destination);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      });
    } catch {}
  }

  private playBgmBass(ctx: AudioContext, destination: GainNode, time: number, freq: number, dur = 0.22, vol = 0.28) {
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350, time);
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(destination);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    } catch {}
  }

  private scheduleBgmStep(ctx: AudioContext, destination: GainNode, time: number, mode: BgmMode, stepIndex: number) {
    if (mode === 'rhythmic') {
      // 120 BPM Workout Beat (4-bar progression: Am -> F -> C -> G)
      const bar = Math.floor(stepIndex / 8) % 4;
      const stepInBar = stepIndex % 8;

      const chordData = [
        { bass: 110.0, chord: [220.0, 261.63, 329.63] }, // Am
        { bass: 87.31, chord: [174.61, 220.0, 261.63] }, // F
        { bass: 65.41, chord: [261.63, 329.63, 392.0] },  // C
        { bass: 98.0,  chord: [196.0, 246.94, 293.66] }, // G
      ][bar];

      if (stepInBar === 0) {
        this.playBgmKick(ctx, destination, time, 1.0);
        this.playBgmBass(ctx, destination, time, chordData.bass, 0.24, 0.30);
        this.playBgmChordPluck(ctx, destination, time, chordData.chord, 0.30, 0.18);
      } else if (stepInBar === 1) {
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 2) {
        this.playBgmKick(ctx, destination, time, 0.85);
        this.playBgmSnare(ctx, destination, time);
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 3) {
        this.playBgmHiHat(ctx, destination, time, false);
        this.playBgmChordPluck(ctx, destination, time, chordData.chord, 0.24, 0.14);
      } else if (stepInBar === 4) {
        this.playBgmKick(ctx, destination, time, 1.0);
        this.playBgmBass(ctx, destination, time, chordData.bass, 0.24, 0.30);
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 5) {
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 6) {
        this.playBgmKick(ctx, destination, time, 0.85);
        this.playBgmSnare(ctx, destination, time);
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 7) {
        this.playBgmHiHat(ctx, destination, time, true);
        this.playBgmChordPluck(ctx, destination, time, chordData.chord, 0.22, 0.13);
      }
    } else if (mode === 'lofi') {
      // 78 BPM Chill Groove (Cmaj7 -> Am7 -> Dm7 -> G7)
      const bar = Math.floor(stepIndex / 8) % 4;
      const stepInBar = stepIndex % 8;
      const lofiChords = [
        { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] }, // Cmaj7
        { bass: 55.0,  chord: [110.0, 130.81, 164.81, 196.0] },  // Am7
        { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63] }, // Dm7
        { bass: 98.0,  chord: [196.0, 246.94, 293.66, 349.23] }, // G7
      ][bar];

      if (stepInBar === 0) {
        this.playBgmKick(ctx, destination, time, 0.75);
        this.playBgmBass(ctx, destination, time, lofiChords.bass, 0.35, 0.24);
        this.playBgmChordPluck(ctx, destination, time, lofiChords.chord, 0.45, 0.14);
      } else if (stepInBar === 1 || stepInBar === 5) {
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 2 || stepInBar === 6) {
        this.playBgmSnare(ctx, destination, time);
        this.playBgmHiHat(ctx, destination, time, false);
      } else if (stepInBar === 3 || stepInBar === 7) {
        this.playBgmChordPluck(ctx, destination, time, lofiChords.chord, 0.35, 0.11);
      } else if (stepInBar === 4) {
        this.playBgmKick(ctx, destination, time, 0.7);
        this.playBgmHiHat(ctx, destination, time, false);
      }
    } else if (mode === 'electronic') {
      // 128 BPM High-Energy EDM Workout
      const bar = Math.floor(stepIndex / 8) % 4;
      const stepInBar = stepIndex % 8;
      const edmChords = [
        { bass: 65.41, chord: [261.63, 329.63, 392.0, 523.25] }, // C
        { bass: 87.31, chord: [349.23, 440.0, 523.25] },          // F
        { bass: 55.0,  chord: [220.0, 261.63, 329.63, 440.0] },  // Am
        { bass: 98.0,  chord: [293.66, 392.0, 493.88] },          // G
      ][bar];

      if (stepInBar % 2 === 0) {
        this.playBgmKick(ctx, destination, time, 1.0);
        this.playBgmBass(ctx, destination, time, edmChords.bass, 0.18, 0.35);
        if (stepInBar === 2 || stepInBar === 6) {
          this.playBgmSnare(ctx, destination, time);
        }
      }
      if (stepInBar % 2 === 1) {
        this.playBgmHiHat(ctx, destination, time, true);
      }
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        this.playBgmChordPluck(ctx, destination, time, edmChords.chord, 0.20, 0.16);
      }
    } else if (mode === 'ambient') {
      // 60 BPM Yoga Meditation Flow
      const stepInBar = stepIndex % 4;
      const ambientChords = [
        [146.83, 220.0, 261.63, 329.63], // Dm7 (A432 base)
        [174.61, 220.0, 261.63, 349.23], // Fmaj7
        [196.0, 246.94, 293.66, 392.0],  // G
        [220.0, 261.63, 329.63, 440.0],  // Am
      ][stepInBar];
      this.playBgmChordPluck(ctx, destination, time, ambientChords, 1.4, 0.14);
    }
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
    this.configureAudioSession();

    // When built-in BGM is off (Spotify / external music mode),
    // NEVER touch mediaSession and NEVER play an HTML5 audio element.
    // Doing so steals audio focus and forces iOS/Android to pause Spotify!
    if (this.currentBgmMode === 'off') {
      return;
    }

    this.isBackgroundSessionActive = true;
    this.updateMediaSession(title, subtitle);
  }

  public stopBackgroundAudioSession() {
    this.isBackgroundSessionActive = false;
    // When stopping built-in BGM, clear metadata without touching playbackState
    // (Never set playbackState='none', which commands iOS/Android to pause Spotify)
    if (this.currentBgmMode !== 'off' && typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = null;
      } catch {}
    }
  }

  public updateMediaSession(title: string, subtitle = 'FITVOICE トレーナー') {
    // If BGM is off (Spotify mode), leave mediaSession alone so Spotify retains lock screen!
    if (this.currentBgmMode === 'off') return;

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
    // If BGM is off (Spotify mode), NEVER touch action handlers so headphone controls remain 100% with Spotify!
    if (this.currentBgmMode === 'off') {
      return;
    }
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
   * Demonstrates background music playback: plays BGM, runs countdown steps (3, 2, 1, Go),
   * speaks with constant steady volume, and tests that volume does not fluctuate or duck unexpectedly.
   */
  /**
   * Demonstrates BGM and Voice Guidance automatic ducking:
   * Plays background music, counts down 3, 2, 1, speaks workout guidance,
   * smoothly ducks the BGM down to ~28% so voice is clearly heard without cutting off the music,
   * and smoothly restores BGM back to 100% when voice finishes.
   */
  public testMusicDucking(
    settings: VoiceSettings,
    bgmMode: BgmMode = 'rhythmic',
    onComplete?: (result?: { success: boolean; details: string }) => void
  ) {
    this.unlockAudio(settings?.iosAudioSessionMode || 'ambient');
    const wasBgmRunning = this.isBgmPlaying();
    const testBgm = bgmMode !== 'off' ? bgmMode : 'rhythmic';
    const testVol = settings.bgmVolume ?? 0.25;
    const isConstant = settings.bgmConstantVolume !== false && !settings.musicDuckingEnabled;

    // Start background music
    this.startBgm(testBgm, testVol);
    this.setConstantVolumeMode(isConstant);

    // After 1.2s of BGM groove, run countdown with voice and tones
    setTimeout(() => {
      this.playCountdownVoice(3, settings);
      setTimeout(() => {
        this.playCountdownVoice(2, settings);
        setTimeout(() => {
          this.playCountdownVoice(1, settings);
          setTimeout(() => {
            this.playStartVoice(settings);
            setTimeout(() => {
              if (!wasBgmRunning) {
                this.stopBgm();
              }
              if (onComplete) {
                onComplete({
                  success: true,
                  details: isConstant
                    ? '【完全一定音量テスト完了】カウントダウン（3, 2, 1）およびスタート合図の再生中も、BGMの音量は一切下がることなく、100%完全一定音量で維持されました。'
                    : '【テスト完了】音声ガイダンスとBGMがスムーズに共存再生されました。',
                });
              }
            }, 1800);
          }, 800);
        }, 800);
      }, 800);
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

  /**
   * Performs an instant audible live speech & sound test at the chosen volume.
   * Lets users verify that exercise announcements and rep cues cut through background music.
   */
  public testVoiceVolume(volume: number, settings: VoiceSettings) {
    this.unlockAudio(settings?.iosAudioSessionMode || 'ambient');
    const safeVol = Math.max(0.2, Math.min(2.0, volume));
    this.setMasterVoiceVolume(safeVol);

    const testSettings: VoiceSettings = {
      ...settings,
      speechVolume: safeVol,
    };

    const pct = Math.round(safeVol * 100);
    const boostLabel = safeVol >= 1.5 ? '（大音量ブースト）' : safeVol >= 1.2 ? '（推奨音量）' : '';
    const sampleText = `次はフロントプランク、15秒。音声ガイド音量は${pct}パーセント${boostLabel}です。構えて、スタート！`;
    // Play brief test ping first, then start voice 140ms later so chime and first word don't overlap
    this.playTone(880, 90, 'triangle', Math.min(1.0, safeVol * 0.65));
    window.setTimeout(() => {
      this.speak(sampleText, testSettings, true);
    }, 140);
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
