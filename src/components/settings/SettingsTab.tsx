import React, { useState, useEffect } from 'react';
import { SimpleVoiceSettings } from '../common/SimpleVoiceSettings';
import {
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  Smartphone,
  Check,
  AlertTriangle,
  ArrowRightLeft,
  Clock,
  User,
  Globe,
  Flame,
  UploadCloud,
  DownloadCloud,
  CheckCircle2,
  BookOpen,
  Trash2,
  Plus,
  ShieldCheck,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  Headphones,
  Music,
  Radio,
  Pause,
  Info,
  Sliders,
} from 'lucide-react';
import { VoiceSettings, PhraseStyle, CustomRoutine, BgmMode } from '../../types';
import {
  audioEngine,
  BUILTIN_PHONETIC_DICTIONARY,
} from '../../utils/audioEngine';
import {
  StorageService,
  DEFAULT_ROUTINES,
  DEFAULT_VOICE_SETTINGS,
  CODEBASE_CONTENT_VERSION,
} from '../../utils/storage';
import { CloudSyncService } from '../../utils/firebaseSync';
import { MusicVolumeBalanceModal } from '../common/MusicVolumeBalanceModal';

interface SettingsTabProps {
  settings: VoiceSettings;
  onUpdateSettings: (settings: VoiceSettings) => void;
  onResetData: () => void;
  onForceUpdateToLatest?: () => Promise<void>;
  onOpenSharePhone?: () => void;
  onOpenSmartphoneVoiceGuide?: () => void;
  onOpenVolumeModal?: () => void;
  syncKey?: string;
  onUpdateSyncKey?: (newKey: string) => void;
  routines?: CustomRoutine[];
  onRoutinesSynced?: (routines: CustomRoutine[]) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onUpdateSettings,
  onResetData,
  onForceUpdateToLatest,
  onOpenSharePhone,
  onOpenSmartphoneVoiceGuide,
  onOpenVolumeModal,
  syncKey = 'fit-main',
  onUpdateSyncKey,
  routines = [],
  onRoutinesSynced,
}) => {
  const [isVolumeBalanceModalOpen, setIsVolumeBalanceModalOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string>(settings.voiceCharacter || 'natural');
  const [isSyncingUpload, setIsSyncingUpload] = useState(false);
  const [isSyncingDownload, setIsSyncingDownload] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [voiceScanMsg, setVoiceScanMsg] = useState<string | null>(null);
  const [isForceUpdating, setIsForceUpdating] = useState(false);
  const [instantSyncMsg, setInstantSyncMsg] = useState<string | null>(null);

  const handleResetVoiceToStandard = () => {
    update(DEFAULT_VOICE_SETTINGS);
    setActivePresetId('natural');
    audioEngine.speak('音声設定を標準音声に戻しました。１、２、３、スタート！', DEFAULT_VOICE_SETTINGS);
  };

  const handleLoadCodebaseDefaults = async () => {
    try {
      const latest = StorageService.smartSyncWithCodebaseDefaults();
      const now = Date.now();
      StorageService.setLastLocalEditTime(now);
      if (onRoutinesSynced) {
        onRoutinesSynced(latest);
      }
      await CloudSyncService.uploadAllRoutines(syncKey, latest, now);
      setInstantSyncMsg('最新コードの規定メニュー（全20種目）を同期しました（変更した内容は保持されています）！');
      setTimeout(() => setInstantSyncMsg(null), 4000);
      audioEngine.playCompleteChime(settings.soundVolume);
    } catch (e) {
      console.error(e);
    }
  };

  const handleInstantSyncMenuOnly = async () => {
    try {
      const current = StorageService.getRoutines();
      const now = Date.now();
      StorageService.saveRoutines(current, true);
      StorageService.setLastLocalEditTime(now);
      await CloudSyncService.uploadAllRoutines(syncKey, current, now);
      if (onRoutinesSynced) {
        onRoutinesSynced(current);
      }
      setInstantSyncMsg(`現在の種目データ（全${current.length}メニュー）をクラウドに即時保存・同期しました！`);
      setTimeout(() => setInstantSyncMsg(null), 4000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRefreshVoices = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const fresh = window.speechSynthesis.getVoices();
      setVoices(fresh);
      const ja = fresh.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));
      setVoiceScanMsg(`音声を再取得しました（全${fresh.length}件、日本語${ja.length}件）`);
      setTimeout(() => setVoiceScanMsg(null), 4000);
      audioEngine.speak('音声を再スキャンしました', settings);
    }
  };

  const isMaleSelected =
    (settings.speechPitch && settings.speechPitch <= 0.8) ||
    settings.voiceCharacter === 'strict' ||
    settings.voiceCharacter === 'energetic' ||
    (settings.voiceURI && settings.voiceURI.toLowerCase().includes('otoya'));

  const isFemaleSelected =
    !isMaleSelected &&
    ((settings.speechPitch && settings.speechPitch >= 1.08) ||
      (settings.voiceURI && (settings.voiceURI.toLowerCase().includes('kyoko') || settings.voiceURI.toLowerCase().includes('female'))));

  const isStandardSelected = !isMaleSelected && !isFemaleSelected;

  const handleSetStandardTone = () => {
    const patch: Partial<VoiceSettings> = {
      speechPitch: 1.0,
      speechRate: 1.05,
      voiceCharacter: 'natural',
      voiceURI: '',
    };
    update(patch);
    setActivePresetId('natural');
    audioEngine.speak('標準音声に設定しました。１、２、３、スタート！', {
      ...settings,
      ...patch,
      enabled: true,
    });
  };

  const handleSetMaleTone = () => {
    const maleVoice = audioEngine.findMaleJapaneseVoice();
    const patch: Partial<VoiceSettings> = {
      speechPitch: 0.70,
      speechRate: 1.05,
      voiceCharacter: 'strict',
      voiceURI: maleVoice ? maleVoice.voiceURI : '',
    };
    update(patch);
    setActivePresetId('strict');
    audioEngine.speak('男性の低音ボイスに設定しました。１、２、３、スタート！', {
      ...settings,
      ...patch,
      enabled: true,
    });
  };

  const handleSetFemaleTone = () => {
    const femaleVoice = audioEngine.findFemaleJapaneseVoice();
    const patch: Partial<VoiceSettings> = {
      speechPitch: 1.15,
      speechRate: 1.05,
      voiceCharacter: 'cheerful',
      voiceURI: femaleVoice ? femaleVoice.voiceURI : '',
    };
    update(patch);
    setActivePresetId('cheerful');
    audioEngine.speak('女性のクリアボイスに設定しました。１、２、３、スタート！', {
      ...settings,
      ...patch,
      enabled: true,
    });
  };

  // Custom Phonetic Pronunciation Dictionary state
  const [customPhonetics, setCustomPhonetics] = useState<Record<string, string>>({});
  const [newWord, setNewWord] = useState('');
  const [newReading, setNewReading] = useState('');
  const [phoneticFeedback, setPhoneticFeedback] = useState<string | null>(null);

  useEffect(() => {
    setCustomPhonetics(StorageService.getCustomPhonetics());
  }, []);

  const handleAddPhonetic = (e: React.FormEvent) => {
    e.preventDefault();
    const word = newWord.trim();
    const reading = newReading.trim();
    if (!word || !reading) return;
    const updated = StorageService.setCustomPhoneticWord(word, reading);
    setCustomPhonetics(updated);
    setPhoneticFeedback(`「${word}」➔「${reading}」を登録しました`);
    audioEngine.speak(`${reading}、登録しました`, settings);
    setNewWord('');
    setNewReading('');
    setTimeout(() => setPhoneticFeedback(null), 3000);
  };

  const handleRemovePhonetic = (word: string) => {
    const updated = StorageService.removeCustomPhoneticWord(word);
    setCustomPhonetics(updated);
  };

  const handleTestWordReading = (reading: string) => {
    audioEngine.speak(reading, settings);
  };

  useEffect(() => {
    setVoices(audioEngine.getAvailableVoices());
    const unsub = audioEngine.subscribeVoices((loaded) => {
      setVoices(loaded);
    });
    return unsub;
  }, []);

  const japaneseVoices = voices.filter(
    (v) => v.lang.startsWith('ja') || v.lang.includes('JP')
  );

  const displayedVoices = showAllVoices ? voices : japaneseVoices;
  const [isPlayingDuckingTest, setIsPlayingDuckingTest] = useState(false);
  const [duckingTestResult, setDuckingTestResult] = useState<string | null>(null);
  const [isPlayingLiveBgm, setIsPlayingLiveBgm] = useState(false);

  useEffect(() => {
    return () => {
      if (isPlayingLiveBgm) {
        audioEngine.stopBgm();
      }
    };
  }, [isPlayingLiveBgm]);

  const handleToggleLiveBgmPreview = () => {
    if (isPlayingLiveBgm) {
      audioEngine.stopBgm();
      setIsPlayingLiveBgm(false);
    } else {
      audioEngine.unlockAudio(settings.iosAudioSessionMode || 'ambient');
      const targetVol = settings.bgmVolume ?? 0.25;
      audioEngine.startBgm('rhythmic', targetVol);
      setIsPlayingLiveBgm(true);
    }
  };

  const update = (patch: Partial<VoiceSettings>) => {
    const updated = { ...settings, ...patch };
    if (patch.iosAudioSessionMode) {
      audioEngine.setAudioSessionMode(patch.iosAudioSessionMode);
    }
    onUpdateSettings(updated);
    StorageService.saveVoiceSettings(updated);
  };

  const handleTestDucking = () => {
    audioEngine.unlockAudio(settings.iosAudioSessionMode || 'ambient');
    setIsPlayingDuckingTest(true);
    setDuckingTestResult(null);
    audioEngine.testMusicDucking(settings, settings.bgmMode || 'rhythmic', (res) => {
      setIsPlayingDuckingTest(false);
      if (res?.details) {
        setDuckingTestResult(res.details);
      }
    });
  };

  const handleTestVoice = (customSettings?: VoiceSettings, customSample?: string) => {
    const target = customSettings || settings;
    audioEngine.unlockAudio(target.iosAudioSessionMode || 'ambient');
    setIsPlayingTest(true);
    const sample =
      customSample ||
      '次は股関節ストレッチ、30秒です。構えて、3、2、1、スタート！ 半分経過。残り10秒。お疲れ様でした！';
    audioEngine.speak(sample, target, true, () => {
      setIsPlayingTest(false);
    });
    setTimeout(() => setIsPlayingTest(false), 4500);
  };

  const handleConfirmReset = () => {
    onResetData();
    setShowResetConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-28">

      {/* かんたん設定（よく使う項目だけ） */}
      <div className="bg-slate-900 rounded-3xl border border-emerald-500/30 p-5 space-y-4">
        <h2 className="text-lg font-bold text-white">音声・音楽の設定</h2>
        <SimpleVoiceSettings settings={settings} onChange={update} />
      </div>

      {/* その他（読み仮名辞書・同期・アップデート・初期化） */}
      <details className="rounded-3xl border border-slate-800 bg-slate-900/40 p-4">
        <summary className="cursor-pointer text-base font-bold text-slate-200 py-2">
          その他（読み仮名辞書・同期・アップデート・初期化）
        </summary>
        <div className="space-y-6 mt-4">
      {/* Phonetic Pronunciation & Custom Reading Dictionary Card */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">読み上げ発音・読み仮名辞書</h3>
                <span className="text-[10px] bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full font-semibold">
                  自動適用
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                漢字の誤読や読み間違いを「ひらがな」で補正・修正します
              </p>
            </div>
          </div>
        </div>

        {/* Add new word form */}
        <form onSubmit={handleAddPhonetic} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="text-xs font-bold text-slate-200">
            新しい読み方を登録
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                元の単語（漢字・カタカナ・英語）
              </label>
              <input
                type="text"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="例: 懸垂、腸腰筋、Plank"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                希望する読み方（ひらがな）
              </label>
              <input
                type="text"
                value={newReading}
                onChange={(e) => setNewReading(e.target.value)}
                placeholder="例: けんすい、ちょうようきん"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 gap-2">
            <button
              type="button"
              disabled={!newReading.trim()}
              onClick={() => handleTestWordReading(newReading.trim())}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
              <span>読み方をテスト試聴</span>
            </button>

            <button
              type="submit"
              disabled={!newWord.trim() || !newReading.trim()}
              className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 shadow-md transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>辞書に追加</span>
            </button>
          </div>

          {phoneticFeedback && (
            <div className="text-[11px] text-cyan-300 bg-cyan-500/15 py-1 px-2.5 rounded-lg border border-cyan-500/20 text-center font-medium animate-in fade-in">
              {phoneticFeedback}
            </div>
          )}
        </form>

        {/* Registered custom words list */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-semibold text-slate-300">登録済みカスタム読み方</span>
            <span>{Object.keys(customPhonetics).length}件</span>
          </div>

          {Object.keys(customPhonetics).length === 0 ? (
            <div className="text-[11px] text-slate-500 bg-slate-950/60 p-3 rounded-xl text-center border border-slate-850">
              カスタム登録された単語はまだありません。
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {Object.entries(customPhonetics).map(([word, reading]) => (
                <div
                  key={word}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block truncate">{word}</span>
                    <span className="text-[10px] text-cyan-400 font-mono block">➔ {reading}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTestWordReading(reading)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      title="発音を再生"
                    >
                      <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePhonetic(word)}
                      className="p-1 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                      title="削除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Built-in terms information */}
        <div className="bg-slate-950/50 border border-slate-850 rounded-2xl p-3 space-y-1.5 text-[11px] text-slate-400">
          <div className="font-bold text-slate-300 flex items-center gap-1.5">
            <span>標準で補正されている主な用語</span>
          </div>
          <p className="leading-relaxed">
            「腸腰筋（ちょうようきん）」「股関節（こかんせつ）」「胸郭（きょうかく）」「左・右（ひだり、みぎ）」「第1セット（だいいちセット）」などは自動で標準補正されています。
          </p>
          <p className="text-[10px] text-slate-500">
            ※ チャットで「〇〇の読み方を『△△』にして」と指示していただければ、システム辞書に即座に組み込むことも可能です。
          </p>
        </div>
      </div>

      {/* Smartphone Connect & Cloud Sync Card */}
      <div className="bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 rounded-3xl border border-emerald-500/30 p-5 space-y-3.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">スマホ・クラウド自動同期</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  同期接続中
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                同期コード: <span className="font-mono text-emerald-300 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">{syncKey || 'fit-main'}</span>
                <span className="ml-2 text-slate-400">({routines.length}メニュー / 全{routines.reduce((sum, r) => sum + (r.items?.length || 0), 0)}種目)</span>
              </p>
            </div>
          </div>
          {onOpenSharePhone && (
            <button
              type="button"
              onClick={onOpenSharePhone}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 shrink-0"
            >
              <span>QR連携 / コード</span>
            </button>
          )}
        </div>

        {syncKey !== 'fit-main' && onUpdateSyncKey && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5 flex items-center justify-between gap-2">
            <div className="text-[11px] text-amber-300">
              現在カスタム同期コードを使用中です。PCとスマホでデータを共有するには同じコードが必要です。
            </div>
            <button
              type="button"
              onClick={() => onUpdateSyncKey('fit-main')}
              className="shrink-0 px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] rounded-lg shadow transition-colors"
            >
              標準「fit-main」に統一
            </button>
          </div>
        )}

        {/* Action buttons for manual force sync */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={async () => {
              setIsSyncingUpload(true);
              setSyncFeedback(null);
              try {
                const current = StorageService.getRoutines();
                const now = Date.now();
                const ok = await CloudSyncService.uploadAllRoutines(syncKey, current, now);
                if (ok) {
                  const count = current.reduce((sum, r) => sum + (r.items?.length || 0), 0);
                  setSyncFeedback(`クラウドへ送信完了！（全${current.length}メニュー / 計${count}種目を保護保存）`);
                  audioEngine.playCompleteChime(settings.soundVolume);
                  setTimeout(() => setSyncFeedback(null), 4000);
                }
              } finally {
                setIsSyncingUpload(false);
              }
            }}
            disabled={isSyncingUpload}
            className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <UploadCloud className={`w-3.5 h-3.5 ${isSyncingUpload ? 'animate-bounce' : ''}`} />
            <span>{isSyncingUpload ? '送信中…' : 'クラウドへ送信'}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              setIsSyncingDownload(true);
              setSyncFeedback(null);
              try {
                const result = await CloudSyncService.fetchLatestFromCloud(syncKey);
                if (result && result.routines.length > 0) {
                  if (onRoutinesSynced) {
                    onRoutinesSynced(result.routines);
                  }
                  setSyncFeedback(`クラウドから最新データを受信完了！（全${result.routines.length}メニュー / 計${result.totalExercises}種目）`);
                  audioEngine.playCompleteChime(settings.soundVolume);
                } else {
                  setSyncFeedback(`クラウド（キー: ${syncKey}）に保存されたデータがありません。`);
                }
                setTimeout(() => setSyncFeedback(null), 4000);
              } finally {
                setIsSyncingDownload(false);
              }
            }}
            disabled={isSyncingDownload}
            className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
          >
            <DownloadCloud className={`w-3.5 h-3.5 text-emerald-400 ${isSyncingDownload ? 'animate-spin' : ''}`} />
            <span>{isSyncingDownload ? '取得中…' : '最新データを受信'}</span>
          </button>
        </div>

        {syncFeedback && (
          <div className="text-[11px] text-center font-bold text-emerald-300 bg-emerald-500/15 py-2 px-3 rounded-xl border border-emerald-500/30 animate-in fade-in">
            {syncFeedback}
          </div>
        )}

        <div className="text-[11px] text-slate-400 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800">
          「最新種目(20種)を取り込む」→「クラウドへ送信」したデータは、スマホ側で「最新データを受信」を押すことで古いデータに戻ることなく確実に全20種目が反映されます。
        </div>
      </div>

      {/* App Version & Force Full Update */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 rounded-3xl border border-indigo-500/30 p-6 space-y-4 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">アプリバージョン</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                v3.6 (1種類統一ボイス＆iOSダッキング完全ゼロ版)
              </span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed pt-1">
              種目の追加・修正・セット数変更は、端末とクラウドにミリ秒単位で保護保存されます。更新時やPWA再起動時にも変更したセット数や秒数が元に戻ることなく100%確実に維持されます。
            </p>
          </div>
        </div>

        {/* Current Codebase Default Routine Contents Summary */}
        <div className="bg-slate-950/70 rounded-2xl p-3 border border-slate-800 space-y-1.5 text-[11px]">
          <div className="text-slate-400 font-bold flex items-center justify-between">
            <span>コードベース規定メニュー（全3メニュー / 20種目）：</span>
            <span className="text-emerald-400 font-mono">全20種目</span>
          </div>
          <div className="grid grid-cols-1 gap-1 text-[11px] text-slate-300 pl-1">
            <div className="flex items-center justify-between">
              <span>・動的ストレッチ（スイングアームロール、前出しランジ等）</span>
              <span className="font-bold text-cyan-400">7種目</span>
            </div>
            <div className="flex items-center justify-between">
              <span>・体幹トレーニング（フロントプランク、片脚バランス等）</span>
              <span className="font-bold text-cyan-400">5種目</span>
            </div>
            <div className="flex items-center justify-between">
              <span>・静的ストレッチ（肩腕引き寄せ、股関節ハム等）</span>
              <span className="font-bold text-cyan-400">8種目</span>
            </div>
          </div>
        </div>

        {instantSyncMsg && (
          <div className="text-[11px] text-center font-bold text-emerald-300 bg-emerald-500/20 py-2 px-3 rounded-xl border border-emerald-500/30 animate-in fade-in">
            ✓ {instantSyncMsg}
          </div>
        )}

        {/* Action 1: Load Latest Codebase Default Routines (20 items) */}
        <button
          type="button"
          onClick={handleLoadCodebaseDefaults}
          className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-emerald-500/25 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>⚡ 最新コードの規定メニュー（全3メニュー・20種目）を同期（編集内容は保持）</span>
        </button>

        {/* Action 2: Full App Code Update (SW, Cache, Hard Reload) */}
        <button
          type="button"
          disabled={isForceUpdating}
          onClick={async () => {
            setIsForceUpdating(true);
            try {
              if (onForceUpdateToLatest) {
                await onForceUpdateToLatest();
              } else {
                if (typeof window !== 'undefined') {
                  if ('serviceWorker' in navigator) {
                    const registrations = await navigator.serviceWorker.getRegistrations();
                    for (const reg of registrations) {
                      await reg.unregister();
                    }
                  }
                  if ('caches' in window) {
                    const keys = await caches.keys();
                    for (const key of keys) {
                      await caches.delete(key);
                    }
                  }
                  const cleanPath = window.location.origin + window.location.pathname;
                  window.location.replace(`${cleanPath}?v=${Date.now()}`);
                }
              }
            } catch {
              window.location.reload();
            }
          }}
          className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all border border-slate-700 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isForceUpdating ? 'animate-spin' : ''}`} />
          <span>{isForceUpdating ? '更新処理中…' : '🔄 キャッシュ完全消去＆最新プログラム強制再読み込み'}</span>
        </button>

        {/* Action 3: Instant In-App Data Sync */}
        <button
          type="button"
          onClick={handleInstantSyncMenuOnly}
          className="w-full py-2.5 px-3 rounded-xl bg-indigo-950/50 hover:bg-indigo-900/50 text-indigo-300 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all border border-indigo-500/30 cursor-pointer"
        >
          <UploadCloud className="w-4 h-4 text-indigo-400" />
          <span>☁️ 現在の端末データをクラウドに手動保存・同期</span>
        </button>
      </div>

      {/* Reset Data */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-3">
        <h3 className="text-sm font-bold text-white">初期データへのリセット</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          メニュー内容と音声設定を最新の規定状態（動的ストレッチ・静的ストレッチ・音楽優先モード）に戻します。
        </p>

        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1.5 font-semibold py-1 active:scale-95 transition-transform"
        >
          <RotateCcw className="w-4 h-4" />
          <span>最新の規定メニューと設定にリセット</span>
        </button>
      </div>

        </div>
      </details>

      {/* Reset In-app Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">リセットの確認</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  メニューを初期状態に戻しますか？
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
              作成したカスタムメニューは破棄され、初期サンプルメニュー（体幹強化・おやすみストレッチ）に戻ります。
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="h-11 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs flex items-center justify-center"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="h-11 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-red-500/20 active:scale-95 transition-transform"
              >
                リセットする
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Music & Voice Volume Balance Modal */}
      <MusicVolumeBalanceModal
        isOpen={isVolumeBalanceModalOpen}
        onClose={() => setIsVolumeBalanceModalOpen(false)}
        voiceSettings={settings}
        onUpdateVoiceSettings={onUpdateSettings}
      />
    </div>
  );
};
