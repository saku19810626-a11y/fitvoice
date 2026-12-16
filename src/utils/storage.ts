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
    updatedAt: 1794465302619,
    voice: {
      useCustomVoice: false,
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
        sets: 2,
        sideType: 'none',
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
        sets: 2,
        sideType: 'none',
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
        restSeconds: 10,
        intervalToNextSeconds: 10,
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
        intervalToNextSeconds: 10,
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
        sideSwitchSeconds: 10,
        restSeconds: 10,
        intervalToNextSeconds: 10,
        notes: '',
      },
      {
        id: 'item-1791012248199-7',
        name: 'ストロールシャトルタップ',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 3,
        sideType: 'none',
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
    updatedAt: 1794465341103,
    voice: {
      useCustomVoice: false,
      voiceCharacter: 'natural',
      voiceURI: '',
      speechRate: 1.05,
      speechPitch: 1.0,
      phraseStyle: 'japanese_number',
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
        restSeconds: 10,
        intervalToNextSeconds: 8,
        notes: '背中をまっすぐに保ち、お腹を引き締める',
      },
      {
        id: 'item-2',
        name: 'サイドプランク (左右)',
        type: 'time',
        durationSeconds: 15,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 4,
        sideType: 'none',
        sideSwitchSeconds: 5,
        restSeconds: 10,
        intervalToNextSeconds: 10,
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
        sideSwitchSeconds: 10,
        restSeconds: 10,
        intervalToNextSeconds: 10,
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
        restSeconds: 10,
        intervalToNextSeconds: 10,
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
    updatedAt: 1794465395817,
    voice: {
      useCustomVoice: false,
      voiceCharacter: 'natural',
      voiceURI: '',
      speechRate: 1.05,
      speechPitch: 1.0,
      phraseStyle: 'japanese_number',
    },
    items: [
      {
        id: 'item-1791012461785-1',
        name: '肩、腕、肩甲骨引き寄せ',
        type: 'time',
        durationSeconds: 15,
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
        durationSeconds: 15,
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
        durationSeconds: 15,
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
        durationSeconds: 15,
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
        durationSeconds: 15,
        targetReps: 10,
        secondsPerRep: 3,
        sets: 1,
        sideType: 'left_right',
        sideSwitchSeconds: 5,
        restSeconds: 5,
        intervalToNextSeconds: 10,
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
        intervalToNextSeconds: 10,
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
        intervalToNextSeconds: 10,
        notes: '',
      },
      {
        id: 'item-1791012719588-8',
        name: '足関節、内返しストレッチ',
        type: 'reps',
        durationSeconds: 30,
        targetReps: 10,
        secondsPerRep: 2,
        sets: 4,
        sideType: 'none',
        sideSwitchSeconds: 5,
        restSeconds: 5,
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
  speechVolume: 1.2, // デフォルト120%（音楽再生中でも音声ガイドがくっきり聞こえる推奨音量）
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
  musicDuckingEnabled: false, // どんな時も音楽は完全一定音量（ダッキング無効）
  duckingAmount: 0.28,
  bgmConstantVolume: true, // FITVOICE起動中は常に完全一定音量モード（ゼロダッキング）
  guidanceAudioMode: 'webaudio_voice', // Web Audio固定ボイス（Spotify等の音楽音量変動ゼロ・推奨）
  announceExerciseNameInWebAudioMode: true, // 種目名（次はフロントプランク等）を確実に音声読み上げ
  iosAudioSessionMode: 'ambient', // Spotify/Apple Music同時再生優先（Bluetoothなしでも音楽と共存・標準）
  bgmMode: 'off',
  bgmVolume: 0.25,
};

export const CODEBASE_CONTENT_VERSION = 'v3.5.0_20261112_sync_user_customized_routines';

const STORAGE_KEYS = {
  ROUTINES: 'fitvoice_custom_routines_v3',
  SETTINGS: 'fitvoice_voice_settings_v3',
  BACKUP: 'fitvoice_backup_routines',
  RECENT_SECONDS: 'fitvoice_recent_seconds',
  RECENT_REPS: 'fitvoice_recent_reps',
  CUSTOM_PHONETICS: 'fitvoice_custom_phonetics_v1',
  CONTENT_VERSION: 'fitvoice_content_version',
  LAST_LOCAL_EDIT: 'fitvoice_last_local_edit_ts_v1',
};

export const DEFAULT_RECENT_SECONDS = [10, 15, 20, 30, 45, 60];
export const DEFAULT_RECENT_REPS = [5, 10, 15, 20, 30];

export class StorageService {
  /**
   * Gets the timestamp of the most recent local user edit.
   */
  public static getLastLocalEditTime(): number {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LAST_LOCAL_EDIT);
      return raw ? parseInt(raw, 10) || 0 : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Sets the timestamp of the latest local user edit.
   */
  public static setLastLocalEditTime(time: number = Date.now()): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_LOCAL_EDIT, String(time));
    } catch {}
  }

  /**
   * Intelligently merges active user routines with the latest codebase default routines.
   * Keeps user-modified sets, reps, and durations, while ensuring all latest default exercises exist.
   */
  public static smartMergeWithCodebaseDefaults(currentRoutines: CustomRoutine[]): CustomRoutine[] {
    const defaultIds = new Set(DEFAULT_ROUTINES.map((d) => d.id));
    const userCustomRoutines = currentRoutines.filter((r) => !defaultIds.has(r.id));

    const mergedDefaults = DEFAULT_ROUTINES.map((defRoutine) => {
      const existing = currentRoutines.find((r) => r.id === defRoutine.id);
      if (!existing) return defRoutine;

      const existingItemMap = new Map((existing.items || []).map((it) => [it.name, it]));
      const mergedItems = defRoutine.items.map((defItem) => {
        const userItem = existingItemMap.get(defItem.name);
        if (userItem) {
          return {
            ...defItem,
            ...userItem,
            sets: Math.max(1, parseInt(String(userItem.sets), 10) || defItem.sets || 1),
            durationSeconds: Math.max(1, parseInt(String(userItem.durationSeconds), 10) || defItem.durationSeconds || 20),
            targetReps: Math.max(1, parseInt(String(userItem.targetReps), 10) || defItem.targetReps || 10),
            secondsPerRep: Math.max(0.5, parseFloat(String(userItem.secondsPerRep)) || defItem.secondsPerRep || 3),
            restSeconds: Math.max(0, parseInt(String(userItem.restSeconds ?? defItem.restSeconds ?? 5), 10)),
            sideSwitchSeconds: Math.max(1, parseInt(String(userItem.sideSwitchSeconds ?? defItem.sideSwitchSeconds ?? 5), 10)),
            intervalToNextSeconds: Math.max(
              0,
              parseInt(String(userItem.intervalToNextSeconds ?? defItem.intervalToNextSeconds ?? 5), 10)
            ),
          };
        }
        return defItem;
      });

      // Keep any user-added items inside this routine
      const defItemNames = new Set(defRoutine.items.map((it) => it.name));
      const extraUserItems = (existing.items || []).filter((it) => !defItemNames.has(it.name));

      return {
        ...defRoutine,
        name: existing.name || defRoutine.name,
        description: existing.description ?? defRoutine.description,
        voice: existing.voice ?? defRoutine.voice,
        updatedAt: Math.max(existing.updatedAt || 0, Date.now()),
        items: [...mergedItems, ...extraUserItems],
      };
    });

    return [...mergedDefaults, ...userCustomRoutines];
  }

  /**
   * Retrieves the current routines.
   * Strictly preserves user modifications (set counts, durations, intervals) across reloads and updates.
   */
  public static getRoutines(): CustomRoutine[] {
    try {
      // 0. Check if a code refresh was flagged
      const pendingRefresh = localStorage.getItem('fitvoice_pending_code_refresh');
      if (pendingRefresh === '1') {
        localStorage.removeItem('fitvoice_pending_code_refresh');
        return this.forceResetToLatestCodebaseDefaults();
      }

      const storedVersion = localStorage.getItem(STORAGE_KEYS.CONTENT_VERSION);

      // 1. Primary: ALWAYS read active user routines first!
      const data = localStorage.getItem(STORAGE_KEYS.ROUTINES);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sanitized: CustomRoutine[] = parsed.map((r: CustomRoutine) => ({
              ...r,
              items: (r.items || []).map((it: any) => ({
                ...it,
                sets: Math.max(1, parseInt(String(it.sets), 10) || 1),
                sideType: it.sideType || 'none',
                durationSeconds: Math.max(1, parseInt(String(it.durationSeconds), 10) || 20),
                targetReps: Math.max(1, parseInt(String(it.targetReps), 10) || 10),
                secondsPerRep: Math.max(0.5, parseFloat(String(it.secondsPerRep)) || 3),
                restSeconds: Math.max(0, parseInt(String(it.restSeconds ?? 5), 10)),
                sideSwitchSeconds: Math.max(1, parseInt(String(it.sideSwitchSeconds ?? 5), 10)),
                intervalToNextSeconds:
                  it.intervalToNextSeconds !== undefined
                    ? Math.max(0, parseInt(String(it.intervalToNextSeconds), 10))
                    : Math.max(0, parseInt(String(it.restSeconds ?? 5), 10)),
              })),
            }));

            // If codebase version updated from a new deployment, perform non-destructive smart merge
            if (storedVersion !== CODEBASE_CONTENT_VERSION) {
              localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
              const merged = this.smartMergeWithCodebaseDefaults(sanitized);
              this.saveRoutines(merged, false);
              return merged;
            }

            return sanitized;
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
            return parsedBackup.map((r: CustomRoutine) => ({
              ...r,
              items: (r.items || []).map((it: any) => ({
                ...it,
                sets: Math.max(1, parseInt(String(it.sets), 10) || 1),
                sideType: it.sideType || 'none',
                durationSeconds: Math.max(1, parseInt(String(it.durationSeconds), 10) || 20),
                targetReps: Math.max(1, parseInt(String(it.targetReps), 10) || 10),
                restSeconds: Math.max(0, parseInt(String(it.restSeconds ?? 5), 10)),
                intervalToNextSeconds:
                  it.intervalToNextSeconds !== undefined
                    ? Math.max(0, parseInt(String(it.intervalToNextSeconds), 10))
                    : Math.max(0, parseInt(String(it.restSeconds ?? 5), 10)),
              })),
            }));
          }
        } catch {}
      }

      // 3. First-run default initialization only (when user has never created or loaded routines)
      this.saveRoutines(DEFAULT_ROUTINES, false);
      this.setLastLocalEditTime(0);
      localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
      return DEFAULT_ROUTINES;
    } catch {
      return DEFAULT_ROUTINES;
    }
  }

  /**
   * Intelligently syncs with codebase defaults while STRICTLY PRESERVING
   * all user-modified sets, reps, durations, intervals, and custom items!
   */
  public static smartSyncWithCodebaseDefaults(): CustomRoutine[] {
    try {
      const current = this.getRoutines();
      const merged = this.smartMergeWithCodebaseDefaults(current);
      const now = Date.now();
      this.saveRoutines(merged, true);
      this.setLastLocalEditTime(now);
      localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
      return merged;
    } catch {
      return this.getRoutines();
    }
  }

  /**
   * Completely force resets stored routines to the latest code defaults.
   * Wipes stale cached routine items while PRESERVING the user's voice settings.
   */
  public static forceResetToLatestCodebaseDefaults(): CustomRoutine[] {
    try {
      const now = Date.now();
      const freshDefaults = DEFAULT_ROUTINES.map((r) => ({
        ...r,
        updatedAt: now,
      }));
      this.saveRoutines(freshDefaults, true);
      this.setLastLocalEditTime(now);
      localStorage.setItem(STORAGE_KEYS.CONTENT_VERSION, CODEBASE_CONTENT_VERSION);
      return freshDefaults;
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
  public static saveRoutines(routines: CustomRoutine[], updateTimestamp = true) {
    try {
      const serialized = JSON.stringify(routines);
      localStorage.setItem(STORAGE_KEYS.ROUTINES, serialized);
      localStorage.setItem(STORAGE_KEYS.BACKUP, serialized);

      if (updateTimestamp) {
        this.setLastLocalEditTime(Date.now());
      }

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
      // Migrate to Web Audio zero-ducking voice guidance mode to eliminate smartphone music ducking
      // 声は常に録音ボイス（Web Audio）。スマホの読み上げ機能は音楽を止めてしまうため使わない。
      // 以前に「自然な声」を選んで保存されていても、ここで自動的に戻す。
      if (parsed.guidanceAudioMode !== 'chime_only') {
        parsed.guidanceAudioMode = 'webaudio_voice';
      }
      parsed.voiceCharacter = 'natural';
      parsed.bgmConstantVolume = true;
      parsed.musicDuckingEnabled = false;
      if (parsed.announceExerciseNameInWebAudioMode === undefined) {
        parsed.announceExerciseNameInWebAudioMode = true;
      }
      if (parsed.speechVolume === undefined) {
        parsed.speechVolume = 1.2;
      }
      if (parsed.voiceCharacter === undefined) {
        parsed.voiceCharacter = 'natural';
      }
      if (!parsed.iosAudioSessionMode || !parsed.audioSessionPreferenceExplicit) {
        parsed.iosAudioSessionMode = 'ambient';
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
