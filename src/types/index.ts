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
  updatedAt?: number; // 最終更新日時 (ミリ秒タイムスタンプ)
  voiceId?: string; // このメニューで使う声（未設定＝音声設定で選んだ声）
  voice?: RoutineVoiceOverride; // トレーニングごとの個別音声設定
}

export type PhraseStyle = 'japanese_number' | 'japanese_count' | 'japanese_short' | 'english';

export type BgmMode = 'off' | 'lofi' | 'rhythmic' | 'electronic' | 'ambient';

export interface VoiceSettings {
  enabled: boolean;
  voiceURI: string;
  speechRate: number; // 0.8 to 1.4
  speechPitch: number; // 0.8 to 1.3
  speechVolume: number; // 0.2 to 2.0 (20% - 200% 音量ブースト対応)
  phraseStyle: PhraseStyle;
  announceMilestones: boolean; // "半分経過", "残り10秒", "3, 2, 1"
  announceRemainingReps?: boolean; // 「あと2回」「ラスト1回」のアナウンス (デフォルト: true)
  announceSides: boolean; // "反対側に交代" / "前後に交代"
  announceNextExerciseInRest?: boolean; // 休憩中に次の種目名を読み上げる (デフォルト: true)
  voiceCharacter?: string; // 音声キャラクタープリセット (natural | energetic | calm | cheerful | strict | cyber)
  defaultSideSwitchSeconds?: number; // 左右・前後交代の基本移行秒数 (デフォルト: 5秒)
  defaultVoiceId?: string; // 声の選択（既定の声）
  prepCountdownSeconds?: number; // 種目開始前の準備・構え秒数 (デフォルト: 5秒)
  soundEffects: boolean; // Beep / chime alerts
  soundVolume: number;
  keepScreenAwake: boolean; // Screen Wake Lock API
  musicDuckingEnabled?: boolean; // 音声ガイダンス再生時にBGMを自動ダッキング（一時的に音量を下げる）(デフォルト: true)
  duckingAmount?: number; // ダッキング時のBGM音量比率 (0.15 - 0.50, デフォルト: 0.28 = 28%に減衰して共存)
  bgmConstantVolume?: boolean; // バックグラウンド音楽を一定音量で維持（ダッキング無効化モード）
  guidanceAudioMode?: 'webaudio_voice' | 'music_priority' | 'tts_speech' | 'chime_only'; // 'webaudio_voice' (Web Audio声のガイダンス) | 'music_priority' (互換) | 'tts_speech' (端末合成音声読み上げ) | 'chime_only' (チャイム音のみ)
  announceExerciseNameInWebAudioMode?: boolean; // Web Audio音声モード時にも種目開始時に種目名を読み上げるか (デフォルト: true)
  iosAudioSessionMode?: 'playback' | 'ambient' | 'duck'; // 'duck': 外部音楽をトレーニング中だけ自動で小さくする
  // // 'ambient': Spotify/Apple Music同時再生(Bluetoothなしでも消音OFFで本体スピーカー再生・標準) | 'playback': 消音モード貫通(外部音楽は停止)
  audioSessionPreferenceExplicit?: boolean; // ユーザーが手動で出力モードを選択済みかどうか
  bgmMode?: BgmMode; // 内蔵ワークアウトBGM ('off' | 'lofi' | 'rhythmic' | 'electronic' | 'ambient')
  bgmVolume?: number; // 内蔵BGM音量 0.05 - 0.5 (デフォルト: 0.25)
}
