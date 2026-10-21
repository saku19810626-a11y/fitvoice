export type ItemType = 'time' | 'reps';

export type SideType = 'none' | 'left_right' | 'front_back';

export interface RoutineExerciseItem {
  id: string;
  name: string; // User input: e.g. "フロントプランク", "股関節ストレッチ", "ランジキープ"
  type: ItemType; // 'time' (秒数キープ) or 'reps' (回数カウント)
  durationSeconds: number; // for type === 'time'
  targetReps: number; // for type === 'reps'
  secondsPerRep: number; // cadence for rep pacing (e.g. 2.5s)
  sets: number; // セット回数 (1, 2, 3, ...)
  sideType: SideType; // 'none' (なし) | 'left_right' (左右) | 'front_back' (前後)
  sideSwitchSeconds?: number; // 左右・前後交代の移行秒数 (デフォルト: 5秒)
  restSeconds: number; // セット間の休憩秒数
  intervalToNextSeconds?: number; // 次の種目への移行・インターバル秒数（未指定時はrestSeconds）
  notes?: string;
}

export interface RoutineVoiceOverride {
  useCustomVoice?: boolean; // falseの場合はアプリ標準設定を使用
  voiceCharacter?: string; // natural | energetic | motivator | calm | cheerful | strict | bootcamp | cyber | english_coach
  voiceURI?: string; // 端末の音声URI（空文字なら自動）
  speechRate?: number; // 速度 0.8 - 1.5
  speechPitch?: number; // 高さ 0.6 - 1.4
  phraseStyle?: PhraseStyle; // カウント形式
}

export interface CustomRoutine {
  id: string;
  name: string; // User input: e.g. "夜の全身ストレッチ", "体幹集中プランク", "股関節・腸腰筋ほぐし"
  description?: string;
  items: RoutineExerciseItem[];
  createdAt: number;
  voice?: RoutineVoiceOverride; // トレーニングごとの個別音声設定
}

export type PhraseStyle = 'japanese_number' | 'japanese_count' | 'japanese_short' | 'english';

export type BgmMode = 'off' | 'lofi' | 'rhythmic' | 'electronic' | 'ambient';

export interface VoiceSettings {
  enabled: boolean;
  voiceURI: string;
  speechRate: number; // 0.8 to 1.4
  speechPitch: number; // 0.8 to 1.3
  speechVolume: number; // 0.1 to 1.0
  phraseStyle: PhraseStyle;
  announceMilestones: boolean; // "半分経過", "残り10秒", "3, 2, 1"
  announceRemainingReps?: boolean; // 「あと2回」「ラスト1回」のアナウンス (デフォルト: true)
  announceSides: boolean; // "反対側に交代" / "前後に交代"
  announceNextExerciseInRest?: boolean; // 休憩中に次の種目名を読み上げる (デフォルト: true)
  voiceCharacter?: string; // 音声キャラクタープリセット (natural | energetic | calm | cheerful | strict | cyber)
  defaultSideSwitchSeconds?: number; // 左右・前後交代の基本移行秒数 (デフォルト: 5秒)
  prepCountdownSeconds?: number; // 種目開始前の準備・構え秒数 (デフォルト: 5秒)
  soundEffects: boolean; // Beep / chime alerts
  soundVolume: number;
  keepScreenAwake: boolean; // Screen Wake Lock API
  musicDuckingEnabled?: boolean; // 外部音楽(Spotify/Apple Music等)の同時再生 (デフォルト: true)
  bgmConstantVolume?: boolean; // バックグラウンド音楽を一定音量で維持（音量の上下動・変動を防止） (デフォルト: true)
  guidanceAudioMode?: 'music_priority' | 'tts_speech'; // 'music_priority' (完全一定音量・ダッキング防止・Web Audio音源) | 'tts_speech' (端末合成音声読み上げ)
  bgmMode?: BgmMode; // 内蔵ワークアウトBGM ('off' | 'lofi' | 'rhythmic' | 'electronic' | 'ambient')
  bgmVolume?: number; // 内蔵BGM音量 0.05 - 0.5 (デフォルト: 0.25)
}
