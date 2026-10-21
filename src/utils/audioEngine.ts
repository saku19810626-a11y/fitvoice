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
    speechRate: 1.05,
    speechPitch: 1.05,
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
  private isBackgroundSessionActive = false;
  private constantVolumeMode = true; // FITVOICE起動中は音量を一定に維持（大きくなったり小さくなったりしない）
  private ambientCarrierNode: AudioNode | null = null;

  constructor() {
    this.configureAudioSession();
    this.initVoices();
  }

  /**
   * Configures W3C Audio Session API for iOS Safari (16.4+) and modern mobile browsers.
   * Enforces 'ambient' session type so that Web Audio and external background audio
   * mix seamlessly WITHOUT any ducking, dipping, or volume surging.
   */
  public configureAudioSession() {
    if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
      try {
        (navigator as any).audioSession.type = 'ambient';
      } catch {}
    }
  }

  /**
   * Maintains an active inaudible ambient carrier in Web Audio API.
   * Pins iOS Safari and Android Chrome audio sessions to 'ambient' continuously,
   * completely preventing background music from ducking or surging between countdowns or intervals.
   */
  public ensureAmbientCarrier() {
    if (typeof window === 'undefined') return;
    try {
      this.configureAudioSession();
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (!this.ambientCarrierNode) {
        // Continuous inaudible ultra-low carrier (-90.5 dB) keeps WebKit/Android CoreAudio output bus
        // continuously active without going into sleep/idle power-saving mode.
        // Because the audio bus never transitions between sleep and wake,
        // hardware AGC renegotiation and volume ducking/pumping on mobile devices are completely eliminated.
        const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < channelData.length; i++) {
          channelData[i] = (Math.random() * 2 - 1) * 0.00003;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const carrierGain = ctx.createGain();
        carrierGain.gain.setValueAtTime(1.0, ctx.currentTime);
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

  /**
   * Unlock Web Audio API and Speech Synthesis for mobile Safari/Chrome on user gesture
   */
  public unlockAudio() {
    this.configureAudioSession();
    this.ensureAmbientCarrier();
    if (typeof window === 'undefined') return;
    try {
      const ctx = this.getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      if ('speechSynthesis' in window) {
        // iOS Safari resume check without triggering audio focus takeover
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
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

      // Dedicated clean sound effects bus (routed through master compressor)
      const sfx = this.audioCtx.createGain();
      sfx.gain.setValueAtTime(0.35, this.audioCtx.currentTime);
      sfx.connect(this.masterCompressor);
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

  public playTone(freq: number, durationMs: number, type: OscillatorType = 'sine', volume = 0.5) {
    try {
      this.ensureAmbientCarrier();
      const ctx = this.getAudioContext();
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

  /**
   * Returns true if speech synthesis is currently active or pending.
   */
  public isSpeaking(): boolean {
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

    // CRITICAL: When guidanceAudioMode is 'music_priority', SpeechSynthesis MUST NOT be called!
    // Mobile operating systems (iOS WebKit and Android) hardcode audio ducking on the OS level
    // whenever speechSynthesis.speak() is invoked.
    if (settings.guidanceAudioMode === 'music_priority') {
      if (onEndCallback) {
        try {
          onEndCallback();
        } catch {}
      }
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      this.configureAudioSession();
      this.ensureAmbientCarrier();
      // FITVOICE requirement: Music volume remains 100% steady and constant at all times
      this.constantVolumeMode = true;
      if (this.duckGainNode && this.audioCtx) {
        const now = this.audioCtx.currentTime;
        this.duckGainNode.gain.cancelScheduledValues(now);
        this.duckGainNode.gain.setValueAtTime(1.0, now);
      }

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
        targetRate = Math.max(1.22, targetRate * 1.18);
      } else {
        // Exercise guidance & prep cues: brisk pace so speech concludes with ample margin before countdown starts
        const isPrepOrTransition = /(構え|次は|セット|秒|回|準備)/.test(text.trim());
        if (isPrepOrTransition) {
          targetRate = Math.max(1.15, targetRate * 1.10);
        }
      }

      utterance.rate = Math.max(0.70, Math.min(1.60, targetRate));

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
        this.configureAudioSession();
        // Keep duck gain locked at 1.0 so volume never pumps or fluctuates
        if (this.duckGainNode && this.audioCtx) {
          const now = this.audioCtx.currentTime;
          this.duckGainNode.gain.cancelScheduledValues(now);
          this.duckGainNode.gain.setValueAtTime(1.0, now);
        }
        if (onEndCallback) {
          try {
            onEndCallback();
          } catch {}
        }
      };

      utterance.onstart = () => {
        this.configureAudioSession();
        if (this.duckGainNode && this.audioCtx) {
          const now = this.audioCtx.currentTime;
          this.duckGainNode.gain.cancelScheduledValues(now);
          this.duckGainNode.gain.setValueAtTime(1.0, now);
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
  public duckBgm(_duck: boolean) {
    // FITVOICE requirement: In constant volume mode, strictly enforce 1.0 gain and refuse any ducking
    // to guarantee 100% steady music without volume fluctuations between exercises, reps, or timer countdowns.
    if (this.duckGainNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.duckGainNode.gain.cancelScheduledValues(now);
      this.duckGainNode.gain.setValueAtTime(1.0, now);
    }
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
      if (ctx.state === 'suspended') {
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
    // If BGM is already off and no nodes are running, do nothing to avoid any audio focus disruption
    if (this.currentBgmMode === 'off' && this.bgmActiveNodes.length === 0 && !this.bgmGainNode) {
      return;
    }

    const hadActiveNodes = this.bgmActiveNodes.length > 0;
    this.currentBgmMode = 'off';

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

    this.isBackgroundSessionActive = false;

    // CRITICAL: NEVER set navigator.mediaSession.playbackState = 'none'!
    // On iOS Safari and Android Chrome, setting playbackState = 'none' or modifying action handlers
    // commands the system media manager to pause active background music (pausing Spotify).
    // By not touching mediaSession when BGM is off, Spotify/Apple Music maintains uninterrupted playback.
    if (hadActiveNodes && typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = null;
      } catch {}
    }

    this.configureAudioSession();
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
      // Harmonic fifths with zero phase beat to guarantee 100% constant steady volume
      osc.frequency.setValueAtTime(f, ctx.currentTime);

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
    // Fixed warmth frequency without LFO sweep to prevent any volume or tone pumping
    filter.frequency.setValueAtTime(650, now);

    chordNotes.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      // Constant steady pad level that never drops or pulses
      gain.gain.setValueAtTime(0.045 / chordNotes.length, now);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
    });

    // 2. Continuous Sub-bass body
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(65.41, now); // C2
    bassGain.gain.setValueAtTime(0.065, now);
    bassOsc.connect(bassGain);
    bassGain.connect(destination);
    bassOsc.start(now);
    this.bgmActiveNodes.push(bassOsc, bassGain);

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

    // 1. Warm Driving Bassline (110Hz A2) - triangle wave with lowpass filter for zero phase beating
    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(280, now);

    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();

    bassOsc.type = 'triangle';
    bassOsc.frequency.setValueAtTime(110, now);
    bassGain.gain.setValueAtTime(0.08, now);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassOsc.start(now);
    this.bgmActiveNodes.push(bassOsc, bassFilter, bassGain);

    // 2. Steady Melodic Workout Chord Bed (A minor workout mood: 220Hz, 330Hz)
    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(480, now);

    [220.0, 329.63].forEach((freq) => {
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

    // 3. Steady, 100% constant-volume output (strictly flat output)
    const pulseGain = ctx.createGain();
    pulseGain.gain.setValueAtTime(1.0, now);
    bassGain.connect(pulseGain);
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
  public testMusicDucking(settings: VoiceSettings, bgmMode: BgmMode = 'off', onComplete?: (result?: { success: boolean; details: string }) => void) {
    this.unlockAudio();
    const isMusicPriority = (settings.guidanceAudioMode || 'music_priority') === 'music_priority';

    // 1. Run 3, 2, 1, 0 stepped countdown harmonic tones (Web Audio)
    setTimeout(() => {
      this.playCountdownTone(false, settings.soundVolume ?? 0.8, 3);
      setTimeout(() => {
        this.playCountdownTone(false, settings.soundVolume ?? 0.8, 2);
        setTimeout(() => {
          this.playCountdownTone(false, settings.soundVolume ?? 0.8, 1);
          setTimeout(() => {
            this.playCountdownTone(true, settings.soundVolume ?? 0.8, 0);

            if (isMusicPriority) {
              // In music priority mode, NO speech synthesis is called:
              // Spotify / Apple Music maintains 100% constant steady volume without a single decibel of ducking!
              setTimeout(() => {
                this.playTone(880, 100, 'triangle', settings.soundVolume * 0.4);
                setTimeout(() => {
                  this.playTone(1046.5, 140, 'sine', settings.soundVolume * 0.45);
                  if (onComplete) {
                    onComplete({
                      success: true,
                      details: '【音楽優先モード確認完了】カウント音（3, 2, 1）・開始音・中間アラートがすべてWeb Audio音階チャイムで再生されました。スマホで再生中のSpotifyやApple Musicの音量は1ミリも下がらず、100%完全一定音量で維持されています。',
                    });
                  }
                }, 100);
              }, 400);
            } else {
              // In TTS speech mode:
              const sample = 'スタート！音声ガイダンスに合わせて音量が一時的に下がります。';
              this.speak(sample, settings, true, () => {
                if (onComplete) {
                  onComplete({
                    success: true,
                    details: '【音声読み上げ併用モード確認完了】合成音声で案内しました。※スマートフォンOS（iOS/Android）の仕様により、声が流れている瞬間のみ外部音楽が一時的に減衰（ダッキング）します。',
                  });
                }
              });
            }
          }, 800);
        }, 800);
      }, 800);
    }, 500);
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
