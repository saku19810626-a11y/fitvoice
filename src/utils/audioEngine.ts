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
  description: string;
  speechRate: number;
  speechPitch: number;
  samplePhrase: string;
}

export const VOICE_CHARACTER_PRESETS: VoiceCharacterPreset[] = [
  {
    id: 'natural',
    name: '標準トレーナー',
    badge: 'Kyoko / 推奨',
    description: '聞き取りやすく安定したクリアな標準ガイダンス',
    speechRate: 1.15,
    speechPitch: 1.0,
    samplePhrase: '次はフロントプランク、15秒です。構えて、スタート！',
  },
  {
    id: 'energetic',
    name: '熱血アスリートコーチ',
    badge: '元気・ハイテンポ',
    description: 'テンポよく元気をくれるポジティブな熱血コーチ',
    speechRate: 1.3,
    speechPitch: 1.15,
    samplePhrase: 'いい調子です！しっかり体幹をキープしていきましょう！',
  },
  {
    id: 'motivator',
    name: 'ポジティブ・サポーター',
    badge: '励まし・寄り添い',
    description: '温かい声かけで限界突破を楽しく支えてくれるボイス',
    speechRate: 1.18,
    speechPitch: 1.1,
    samplePhrase: '素晴らしい集中力です！ラストまで自分のペースでやり遂げましょう！',
  },
  {
    id: 'calm',
    name: 'リラックス・ヨガ',
    badge: '癒やし・深呼吸',
    description: '落ち着いたトーンで深呼吸を促すマインドフルボイス',
    speechRate: 1.0,
    speechPitch: 0.9,
    samplePhrase: '息を深く吸って、ゆっくり吐き出します。体の伸びを感じましょう',
  },
  {
    id: 'cheerful',
    name: 'チア・サポーター',
    badge: '明るい・高音',
    description: '明るく高めのトーンで最後まで励ましてくれるボイス',
    speechRate: 1.25,
    speechPitch: 1.25,
    samplePhrase: 'ナイスキープ！あと少し、一緒に頑張りましょう！',
  },
  {
    id: 'strict',
    name: 'ストイック・トレーナー',
    badge: '集中・低音',
    description: '集中力を高めるキレのある引き締まった低音ボイス',
    speechRate: 1.25,
    speechPitch: 0.85,
    samplePhrase: 'ブレない体幹を作ります。ラストまで集中を乱さないように！',
  },
  {
    id: 'bootcamp',
    name: 'ブートキャンプ司令官',
    badge: '厳格・限界突破',
    description: '妥協を許さず限界まで追い込むミリタリーボイス',
    speechRate: 1.35,
    speechPitch: 0.95,
    samplePhrase: '妥協するな！あと3回！最後までフォームを崩さず押し通せ！',
  },
  {
    id: 'cyber',
    name: 'デジタル・タイマー',
    badge: 'リズム重視',
    description: 'テンポよく淡々と数字と合図を刻む電子アナウンス',
    speechRate: 1.15,
    speechPitch: 1.2,
    samplePhrase: 'カウント開始。３、２、１、スタート。正確にキープしてください',
  },
  {
    id: 'english_coach',
    name: 'アスリート英語・US Coach',
    badge: 'Global Coach',
    description: '本場海外ジムのようなシャープな英語カウント＆合図',
    speechRate: 1.2,
    speechPitch: 1.05,
    samplePhrase: 'Ready, set, go! Keep your core tight, you got this!',
  },
];

export const getVoicePreset = (id?: string): VoiceCharacterPreset => {
  return (
    VOICE_CHARACTER_PRESETS.find((p) => p.id === id) ||
    VOICE_CHARACTER_PRESETS[0]
  );
};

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
  return {
    ...appSettings,
    ...(routineVoice.voiceCharacter ? { voiceCharacter: routineVoice.voiceCharacter } : {}),
    ...(routineVoice.voiceURI !== undefined ? { voiceURI: routineVoice.voiceURI } : {}),
    ...(routineVoice.speechRate !== undefined ? { speechRate: routineVoice.speechRate } : {}),
    ...(routineVoice.speechPitch !== undefined ? { speechPitch: routineVoice.speechPitch } : {}),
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

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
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
      gain.connect(ctx.destination);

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
        gain.connect(ctx.destination);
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
        gain.connect(ctx.destination);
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
      window.speechSynthesis.cancel();
      this.activeUtterances.clear();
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
      }

      // iOS Safari background pause fix
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      if (interrupt) {
        window.speechSynthesis.cancel();
        this.activeUtterances.clear();
      }

      const phoneticText = this.applyPhonetics(text);
      const utterance = new SpeechSynthesisUtterance(phoneticText);

      // Boost voice volume & rate slightly when playing along with background music so voice cuts through
      const baseVol = settings.speechVolume ?? 1.0;
      utterance.rate = Math.max(0.85, Math.min(1.6, (settings.speechRate || 1.15) * 1.03));
      utterance.pitch = Math.max(0.6, Math.min(1.5, settings.speechPitch || 1.0));
      utterance.volume = Math.max(0.3, Math.min(1.0, baseVol));

      const voices = this.getAvailableVoices();
      if (settings.voiceURI) {
        const found = voices.find((v) => v.voiceURI === settings.voiceURI);
        if (found) {
          utterance.voice = found;
          utterance.lang = found.lang;
        }
      }

      if (!utterance.voice) {
        const jaVoice = voices.find((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
        if (jaVoice) {
          utterance.voice = jaVoice;
          utterance.lang = jaVoice.lang;
        } else {
          utterance.lang = 'ja-JP';
        }
      }

      // Memory leak & GC protection for Mobile Safari
      this.activeUtterances.add(utterance);

      const cleanup = () => {
        this.activeUtterances.delete(utterance);
        // Restore BGM only if dynamic ducking was used
        if (!isConstantVol && settings.musicDuckingEnabled) {
          this.duckBgm(false);
        }
        if (onEndCallback) {
          try {
            onEndCallback();
          } catch {}
        }
      };

      utterance.onend = cleanup;
      utterance.onerror = cleanup;

      // Small delay on interrupt ensures mobile WebKit finishes cancel before speaking
      if (interrupt) {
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
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      this.duckBgm(false);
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

    if (settings.announceMilestones && targetReps && targetReps > 3) {
      const remaining = targetReps - rep;
      if (remaining === 0) {
        if (allowRemaining) {
          speechText = `${speechText}！ 達成！`;
        }
      } else if (remaining === 1) {
        if (allowRemaining) {
          speechText = `${speechText}！ ラスト！`;
        }
      } else if (remaining === 2) {
        if (allowRemaining) {
          speechText = `${speechText}！ あと2回！`;
        }
      } else if (rep === Math.floor(targetReps / 2)) {
        speechText = `${speechText}！ 半分！`;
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
  }

  public isConstantVolumeMode(): boolean {
    return this.constantVolumeMode;
  }

  /**
   * Duck internal BGM gain smoothly down to 18% during voice guidance
   * and restore back to 100% when voice guidance ends.
   * When constantVolumeMode is active, volume is kept steady without any fluctuations.
   */
  public duckBgm(duck: boolean) {
    if (this.constantVolumeMode) return; // FITVOICE起動中は一定音量を維持（音量の上下動を防止）
    if (!this.duckGainNode || !this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      this.duckGainNode.gain.cancelScheduledValues(now);
      this.duckGainNode.gain.setValueAtTime(this.duckGainNode.gain.value, now);
      if (duck) {
        // Fast, smooth ducking down to 18% volume within 70ms
        this.duckGainNode.gain.linearRampToValueAtTime(0.18, now + 0.07);
      } else {
        // Gentle, seamless fade-back to 100% volume over 300ms
        this.duckGainNode.gain.linearRampToValueAtTime(1.0, now + 0.3);
      }
    } catch {}
  }

  /**
   * Start built-in workout background music with real-time Web Audio synthesis.
   * Completely self-contained, zero network latency, offline-ready.
   */
  public startBgm(mode: BgmMode = 'rhythmic', volume = 0.25) {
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
      masterGain.connect(ctx.destination);

      this.bgmGainNode = masterGain;
      this.duckGainNode = duckGain;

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

    if (this.bgmGainNode) {
      try {
        this.bgmGainNode.disconnect();
      } catch {}
      this.bgmGainNode = null;
    }

    if (this.duckGainNode) {
      try {
        this.duckGainNode.disconnect();
      } catch {}
      this.duckGainNode = null;
    }

    this.currentBgmMode = 'off';
  }

  // --- 1. Ambient Binaural Flow ---
  private initAmbientBgm(ctx: AudioContext, destination: GainNode) {
    const freqs = [108, 162, 216, 324]; // Harmonic sacred 432Hz fifths & octaves
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f + (i * 0.4), ctx.currentTime); // gentle detuning for lush stereo warmth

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

  // --- 2. Lo-Fi Chill Beats & Chords ---
  private initLofiBgm(ctx: AudioContext, destination: GainNode) {
    const chords = [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
    ];
    let chordIdx = 0;

    const playChordStep = () => {
      if (!this.bgmGainNode) return;
      const now = ctx.currentTime;
      const currentNotes = chords[chordIdx % chords.length];
      chordIdx++;

      // Soft sub-bass kick on downbeat
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(90, now);
      kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.35);

      kickGain.gain.setValueAtTime(0.35, now);
      kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      kickOsc.connect(kickGain);
      kickGain.connect(destination);
      kickOsc.start(now);
      kickOsc.stop(now + 0.4);

      // Warm vintage low-passed chord
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, now);

      currentNotes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

        osc.connect(gain);
        gain.connect(filter);
        osc.start(now);
        osc.stop(now + 1.5);
      });

      filter.connect(destination);
    };

    playChordStep();
    this.bgmTimerId = window.setInterval(playChordStep, 1600); // ~75 BPM
  }

  // --- 3. Rhythmic Workout Pulse (120 BPM) ---
  private initRhythmicBgm(ctx: AudioContext, destination: GainNode) {
    const bassNotes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    let step = 0;

    const playRhythmStep = () => {
      if (!this.bgmGainNode) return;
      const now = ctx.currentTime;
      const isDownbeat = step % 4 === 0;
      const isBackbeat = step % 4 === 2;

      // 1. Kick on downbeats (beats 1 & 3)
      if (isDownbeat || isBackbeat) {
        const kickOsc = ctx.createOscillator();
        const kickGain = ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(140, now);
        kickOsc.frequency.exponentialRampToValueAtTime(45, now + 0.2);

        kickGain.gain.setValueAtTime(isDownbeat ? 0.45 : 0.3, now);
        kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        kickOsc.connect(kickGain);
        kickGain.connect(destination);
        kickOsc.start(now);
        kickOsc.stop(now + 0.25);
      }

      // 2. Offbeat Hi-Hat tick on eighth notes
      const hatOsc = ctx.createOscillator();
      const hatGain = ctx.createGain();
      hatOsc.type = 'square';
      hatOsc.frequency.setValueAtTime(3500 + (step % 2) * 500, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(4000, now);

      hatGain.gain.setValueAtTime(0.04, now);
      hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      hatOsc.connect(filter);
      filter.connect(hatGain);
      hatGain.connect(destination);
      hatOsc.start(now);
      hatOsc.stop(now + 0.06);

      // 3. Cadence Bass Pulse
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sawtooth';
      const bassFreq = bassNotes[step % bassNotes.length];
      bassOsc.frequency.setValueAtTime(bassFreq, now);

      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(400, now);

      bassGain.gain.setValueAtTime(0.08, now);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.2);

      step++;
    };

    playRhythmStep();
    this.bgmTimerId = window.setInterval(playRhythmStep, 250); // 120 BPM 8th notes (250ms)
  }

  // --- 4. Electronic Driving Synthwave (128 BPM) ---
  private initElectronicBgm(ctx: AudioContext, destination: GainNode) {
    const bassline = [65.41, 65.41, 77.78, 87.31, 65.41, 98.0, 87.31, 77.78];
    let step = 0;

    const playElectronicStep = () => {
      if (!this.bgmGainNode) return;
      const now = ctx.currentTime;

      // Punchy electronic kick on every quarter beat
      if (step % 2 === 0) {
        const kickOsc = ctx.createOscillator();
        const kickGain = ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(160, now);
        kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

        kickGain.gain.setValueAtTime(0.42, now);
        kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

        kickOsc.connect(kickGain);
        kickGain.connect(destination);
        kickOsc.start(now);
        kickOsc.stop(now + 0.2);
      }

      // Synth bass sequencer
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassline[step % bassline.length], now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      const cutoff = 500 + Math.sin(step * 0.3) * 300;
      filter.frequency.setValueAtTime(cutoff, now);
      filter.Q.setValueAtTime(4, now);

      bassGain.gain.setValueAtTime(0.09, now);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      bassOsc.connect(filter);
      filter.connect(bassGain);
      bassGain.connect(destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.16);

      step++;
    };

    playElectronicStep();
    this.bgmTimerId = window.setInterval(playElectronicStep, 234); // ~128 BPM 8th notes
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
  public testMusicDucking(settings: VoiceSettings, bgmMode: BgmMode = 'rhythmic', onComplete?: () => void) {
    this.unlockAudio();
    this.startBgm(bgmMode, settings.bgmVolume ?? 0.25);
    const isConstant = settings.bgmConstantVolume !== false;
    this.setConstantVolumeMode(isConstant);

    setTimeout(() => {
      const sample = isConstant
        ? 'FITVOICE起動中はバックグラウンド音楽を一定の音量で維持します。種目間や読み上げでも音量が大きくなったり小さくなったりせず、スムーズに流れます。'
        : '音声ガイダンスに合わせて、音楽の音量が自動で一時的に下がります。案内が終わると元に戻ります。';
      this.speak(sample, settings, true, () => {
        setTimeout(() => {
          this.stopBgm();
          if (onComplete) onComplete();
        }, 1200);
      });
    }, 1200);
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
