import {
  CustomRoutine,
  RoutineExerciseItem,
  VoiceSettings,
} from '../types';

export const DEFAULT_ROUTINES: CustomRoutine[] = [
  {
    id: 'routine-dynamic',
    name: '動的ストレッチ',
    description: '運動前のウォーミングアップ・関節可動域を広げるダイナミックストレッチ',
    createdAt: 1700000000000,
    voice: {
      useCustomVoice: false, // アプリ標準の音声設定に従う（ユーザーが設定した声・速度・高さをそのまま使用）
    },
    items: [
      {
        id: 'item-1791011895467-1',
        name: 'スイングアームロール',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 1,
        sideType: 'front_back',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012074038-2',
        name: '回旋チェストツイスト',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012095885-3',
        name: 'サイドラウンジ',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012126632-4',
        name: '前出しランジ',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012171678-5',
        name: '股関節可動トレーニング①',
        type: 'time',
        durationSeconds: 20,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 2,
        sideType: 'none',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012199357-6',
        name: '股関節可動トレーニング②',
        type: 'time',
        durationSeconds: 20,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 8,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012248199-7',
        name: 'ストロールシャトルタップ',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 2,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
    ],
  },
  {
    id: 'core-routine-1',
    name: '体幹トレーニング',
    description: 'プランクとバランス動作でブレないインナーマッスルを作る',
    createdAt: 1700000000001,
    voice: {
      useCustomVoice: false, // アプリ標準の音声設定に従う
    },
    items: [
      {
        id: 'item-1',
        name: 'フロントプランク',
        type: 'time',
        durationSeconds: 15,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 2,
        sideType: 'none',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '背中をまっすぐに保ち、お腹を引き締める',
      },
      {
        id: 'item-2',
        name: 'サイドプランク (左右)',
        type: 'time',
        durationSeconds: 15,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 2,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '脇腹のくびれ・体幹側面の強化',
      },
      {
        id: 'item-3',
        name: 'バードドッグ (ダイアゴナル)',
        type: 'time',
        durationSeconds: 15,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 2,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '対角の手足をゆっくり伸ばして戻す',
      },
      {
        id: 'item-4',
        name: 'ロシアンツイスト',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 2,
        sideType: 'none',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '息を吐ききり、お腹を薄く固めたままキープ',
      },
      {
        id: 'item-1791012417642-5',
        name: '片脚バランス',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
    ],
  },
  {
    id: 'stretch-routine-1',
    name: '静的ストレッチ',
    description: '股関節と背中・下半身を緩めて睡眠の質を高める',
    createdAt: 1700000000002,
    voice: {
      useCustomVoice: false, // アプリ標準の音声設定に従う
    },
    items: [
      {
        id: 'item-1791012461785-1',
        name: '肩、腕、肩甲骨引き寄せ',
        type: 'time',
        durationSeconds: 10,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 3,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012496666-2',
        name: '体側、脇腹ストレッチ',
        type: 'time',
        durationSeconds: 10,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012533492-3',
        name: '首、肩上部ストレッチ',
        type: 'time',
        durationSeconds: 10,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 3,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012583585-4',
        name: '手首、前腕ストレッチ',
        type: 'time',
        durationSeconds: 10,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012618867-5',
        name: 'ふくらはぎ、アキレス腱',
        type: 'time',
        durationSeconds: 10,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012644995-6',
        name: 'キャット、ドック',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'none',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012682389-7',
        name: '股関節、ハムストリング',
        type: 'time',
        durationSeconds: 10,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 10,
        intervalToNextSeconds: 5,
        notes: '',
      },
      {
        id: 'item-1791012719588-8',
        name: '足関節、内返しストレッチ',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 2,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 10,
        intervalToNextSeconds: 5,
        notes: '',
      },
    ],
  },
];

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  enabled: true,
  voiceURI: '',
  speechRate: 1.0, // 自然な聞き取りやすい標準速度
  speechPitch: 1.0, // 自然な標準の高さ
  speechVolume: 1.0,
  phraseStyle: 'japanese_number', // いち, に, さん...
  announceMilestones: true, // "半分経過", "残り10秒", "3, 2, 1"
  announceRemainingReps: true, // 「あと2回」「ラスト1回」のアナウンス
  announceSides: true, // "反対側に交代" / "前後に交代"
  announceNextExerciseInRest: true, // 休憩中に次の種目名を読み上げる
  voiceCharacter: 'natural', // 標準クリアボイス
  defaultSideSwitchSeconds: 5, // 左右・前後交代の基本移行秒数
  prepCountdownSeconds: 5, // 種目開始前の準備・構え秒数
  soundEffects: true,
  soundVolume: 0.8,
  keepScreenAwake: true,
  musicDuckingEnabled: false, // どんな時も音楽は一定音量
  duckingAmount: 0.28,
  bgmConstantVolume: true, // FITVOICE起動中は常に完全一定音量モード
  guidanceAudioMode: 'tts_speech', // 端末合成音声読み上げ（自然な標準日本語音声ガイダンス）
  announceExerciseNameInWebAudioMode: true,
  bgmMode: 'off',
  bgmVolume: 0.25,
};

export const CODEBASE_CONTENT_VERSION = 'v3.3.2_20261026_music_constant';

const STORAGE_KEYS = {
  ROUTINES: 'fitvoice_custom_routines_v3',
  SETTINGS: 'fitvoice_voice_settings_v3',
  BACKUP: 'fitvoice_backup_routines',
  RECENT_SECONDS: 'fitvoice_recent_seconds',
  RECENT_REPS: 'fitvoice_recent_reps',
  CUSTOM_PHONETICS: 'fitvoice_custom_phonetics_v1',
  CONTENT_VERSION: 'fitvoice_content_version',
};

export const DEFAULT_RECENT_SECONDS = [10, 15, 20, 30, 45, 60];
export const DEFAULT_RECENT_REPS = [5, 10, 15, 20, 30];

export class StorageService {
  /**
   * Synchronizes stored routines with the latest codebase default routines.
   * Updates built-in system routines to the latest definitions while keeping user-created custom routines.
   */
  public static syncWithCodebaseDefaults(currentRoutines: CustomRoutine[]): CustomRoutine[] {
    const defaultIds = new Set(DEFAULT_ROUTINES.map((d) => d.id));
    const userCustomRoutines = currentRoutines.filter((r) => !defaultIds.has(r.id));
    // The latest default routines from code + any user custom routines
    return [...DEFAULT_ROUTINES, ...userCustomRoutines];
  }

  /**
   * Retrieves the current routines.
   * Auto-migrates to latest code defaults when a new version is detected.
   */
  public static getRoutines(): CustomRoutine[] {
    try {
      const storedVersion = localStorage.getItem(STORAGE_KEYS.CONTENT_VERSION);
      const isNewCodeVersion = storedVersion !== CODEBASE_CONTENT_VERSION;

      // 1. Primary: ALWAYS read active key first!
      const data = localStorage.getItem(STORAGE_KEYS.ROUTINES);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // When updated code is deployed to GitHub/Vercel, automatically update
            // the system default routines with the newest items from code!
            if (isNewCodeVersion) {
              const updated = this.syncWithCodebaseDefaults(parsed);
              this.saveRoutines(updated);
              localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
              return updated;
            }

            return parsed.map((r: CustomRoutine) => ({
              ...r,
              items: (r.items || []).map((it: any) => ({
                ...it,
                sets: it.sets || 1,
                sideType: it.sideType || 'none',
                intervalToNextSeconds:
                  it.intervalToNextSeconds !== undefined
                    ? it.intervalToNextSeconds
                    : (it.restSeconds ?? 5),
              })),
            }));
          }
        } catch {
          // ignore corrupted JSON and fallback
        }
      }

      // 2. Backup key fallback (only if active key was missing or empty)
      const backupData = localStorage.getItem(STORAGE_KEYS.BACKUP);
      if (backupData) {
        try {
          const parsedBackup = JSON.parse(backupData);
          if (Array.isArray(parsedBackup) && parsedBackup.length > 0) {
            const normalized = parsedBackup.map((r: CustomRoutine) => ({
              ...r,
              items: (r.items || []).map((it: any) => ({
                ...it,
                sets: it.sets || 1,
                sideType: it.sideType || 'none',
                intervalToNextSeconds:
                  it.intervalToNextSeconds !== undefined
                    ? it.intervalToNextSeconds
                    : (it.restSeconds ?? 5),
              })),
            }));
            const updated = isNewCodeVersion ? this.syncWithCodebaseDefaults(normalized) : normalized;
            this.saveRoutines(updated);
            localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
            return updated;
          }
        } catch {}
      }

      // 3. Default fallback: User's customized routines
      this.saveRoutines(DEFAULT_ROUTINES);
      localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
      return DEFAULT_ROUTINES;
    } catch {
      return DEFAULT_ROUTINES;
    }
  }

  /**
   * Completely force resets stored routines to the latest code defaults.
   * Wipes stale cached routine items while PRESERVING the user's voice settings.
   */
  public static forceResetToLatestCodebaseDefaults(): CustomRoutine[] {
    try {
      this.saveRoutines(DEFAULT_ROUTINES);
      // NOTE: Do not overwrite the user's custom voice settings!
      localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
      return DEFAULT_ROUTINES;
    } catch {
      return DEFAULT_ROUTINES;
    }
  }

  /**
   * Resets voice settings back to the standard natural trainer defaults.
   */
  public static resetVoiceSettingsToStandard(): VoiceSettings {
    try {
      this.saveVoiceSettings(DEFAULT_VOICE_SETTINGS);
      return DEFAULT_VOICE_SETTINGS;
    } catch {
      return DEFAULT_VOICE_SETTINGS;
    }
  }

  /**
   * Saves updated routines to local storage and updates the backup.
   */
  public static saveRoutines(routines: CustomRoutine[]) {
    try {
      const serialized = JSON.stringify(routines);
      localStorage.setItem(STORAGE_KEYS.ROUTINES, serialized);
      localStorage.setItem(STORAGE_KEYS.BACKUP, serialized);

      // Clean up legacy keys so they never interfere again
      const legacyKeys = [
        'fitvoice_custom_routines_v2',
        'fitvoice_custom_routines_v1',
        'fitvoice_custom_routines',
        'fitvoice_routines',
      ];
      for (const k of legacyKeys) {
        localStorage.removeItem(k);
      }
    } catch (e) {
      console.error('StorageService.saveRoutines error:', e);
    }
  }

  public static getVoiceSettings(): VoiceSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!data) return DEFAULT_VOICE_SETTINGS;
      const parsed = JSON.parse(data);
      // Recover from temporary webaudio_voice test mode back to natural TTS speech
      if (!parsed.guidanceAudioMode || parsed.guidanceAudioMode === 'webaudio_voice') {
        parsed.guidanceAudioMode = 'tts_speech';
      }
      if (parsed.bgmConstantVolume === undefined) {
        parsed.bgmConstantVolume = true;
      }
      if (parsed.musicDuckingEnabled === undefined) {
        parsed.musicDuckingEnabled = false;
      }
      if (parsed.voiceCharacter === undefined) {
        parsed.voiceCharacter = 'natural';
      }
      return { ...DEFAULT_VOICE_SETTINGS, ...parsed };
    } catch {
      return DEFAULT_VOICE_SETTINGS;
    }
  }

  public static saveVoiceSettings(settings: VoiceSettings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('StorageService.saveVoiceSettings error:', e);
    }
  }

  public static getRecentSeconds(): number[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECENT_SECONDS);
      if (!data) return DEFAULT_RECENT_SECONDS;
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RECENT_SECONDS;
    } catch {
      return DEFAULT_RECENT_SECONDS;
    }
  }

  public static addRecentSeconds(seconds: number): number[] {
    try {
      const current = this.getRecentSeconds();
      const updated = [seconds, ...current.filter((s) => s !== seconds)].slice(0, 8);
      localStorage.setItem(STORAGE_KEYS.RECENT_SECONDS, JSON.stringify(updated));
      return updated;
    } catch {
      return DEFAULT_RECENT_SECONDS;
    }
  }

  public static getRecentReps(): number[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RECENT_REPS);
      if (!data) return DEFAULT_RECENT_REPS;
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RECENT_REPS;
    } catch {
      return DEFAULT_RECENT_REPS;
    }
  }

  public static addRecentReps(reps: number): number[] {
    try {
      const current = this.getRecentReps();
      const updated = [reps, ...current.filter((r) => r !== reps)].slice(0, 8);
      localStorage.setItem(STORAGE_KEYS.RECENT_REPS, JSON.stringify(updated));
      return updated;
    } catch {
      return DEFAULT_RECENT_REPS;
    }
  }

  public static getCustomPhonetics(): Record<string, string> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_PHONETICS);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  public static saveCustomPhonetics(dict: Record<string, string>) {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_PHONETICS, JSON.stringify(dict));
    } catch (e) {
      console.error('StorageService.saveCustomPhonetics error:', e);
    }
  }

  public static setCustomPhoneticWord(word: string, reading: string): Record<string, string> {
    const current = this.getCustomPhonetics();
    const updated = { ...current, [word.trim()]: reading.trim() };
    this.saveCustomPhonetics(updated);
    return updated;
  }

  public static removeCustomPhoneticWord(word: string): Record<string, string> {
    const current = this.getCustomPhonetics();
    delete current[word];
    this.saveCustomPhonetics(current);
    return { ...current };
  }
}
