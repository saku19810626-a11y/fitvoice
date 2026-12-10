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

      {/* くわしい設定（通常は触らなくてOK） */}
      <details className="rounded-3xl border border-slate-800 bg-slate-900/40 p-4">
        <summary className="cursor-pointer text-base font-bold text-slate-200 py-2">
          くわしい設定（声の速さ・音楽バランスなど）
        </summary>
        <div className="space-y-6 mt-4">
      {/* 2. Smartphone Voice Guidance Section */}
      <div className="bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 rounded-3xl border border-emerald-500/40 p-5 space-y-3.5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-400">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>スマホでの音声ガイダンス</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.2 rounded-full border border-emerald-500/30">
                完全ハンズフリー
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              スマホ画面を見ずに、声のカウント・開始合図・左右交代だけでトレーニングできます。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlockAudio(settings.iosAudioSessionMode || 'ambient');
              audioEngine.playCountdownTone(true, settings.soundVolume);
              audioEngine.speak(
                '次はフロントプランク、30秒です。構えて、3、2、1、スタート！ スマホ音声ガイダンスは正常に動作しています。',
                { ...settings, enabled: true },
                true
              );
            }}
            className="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-md"
          >
            <Volume2 className="w-4 h-4" />
            <span>スマホ音声をテスト再生</span>
          </button>

          {onOpenSmartphoneVoiceGuide && (
            <button
              type="button"
              onClick={onOpenSmartphoneVoiceGuide}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 border border-slate-700 transition-all"
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>音声ガイダンス一覧・試聴</span>
            </button>
          )}
        </div>

        {/* iPhone / Smartphone Music Coexistence vs Silent-Bypass Mode Toggle */}
        <div className="bg-slate-950/75 rounded-2xl p-3 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-emerald-400" />
              <span>iPhone・スマホ出力モード</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold">Bluetoothなしでも音楽同時OK</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                update({ iosAudioSessionMode: 'ambient', audioSessionPreferenceExplicit: true });
                audioEngine.unlockAudio('ambient');
              }}
              className={`p-2.5 rounded-xl text-left border transition-all active:scale-[0.98] ${
                (settings.iosAudioSessionMode || 'ambient') === 'ambient'
                  ? 'bg-emerald-500/20 border-emerald-500 text-white ring-1 ring-emerald-500/40'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-bold text-white">音楽同時再生（標準）</div>
              <div className="text-[9px] text-slate-300 mt-0.5 leading-snug">Spotify等を止めず本体・BT両対応</div>
            </button>
            <button
              type="button"
              onClick={() => {
                update({ iosAudioSessionMode: 'playback', audioSessionPreferenceExplicit: true });
                audioEngine.unlockAudio('playback');
              }}
              className={`p-2.5 rounded-xl text-left border transition-all active:scale-[0.98] ${
                settings.iosAudioSessionMode === 'playback'
                  ? 'bg-amber-500/20 border-amber-500 text-white ring-1 ring-amber-500/40'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-bold text-white">消音貫通（アプリ単独）</div>
              <div className="text-[9px] text-slate-300 mt-0.5 leading-snug">消音でも鳴る（外部音楽は停止）</div>
            </button>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            {(settings.iosAudioSessionMode || 'ambient') === 'ambient'
              ? '※ BluetoothなしでもSpotify/Apple Musicを止めず本体スピーカーから同時再生できます。本体スピーカーで声が聞こえない時はiPhoneの「消音モード」をOFFにしてください。'
              : '※ iPhoneの消音モードがONでも本体スピーカーから確実に声が鳴りますが、iOS仕様によりSpotify等の外部音楽は停止します。'}
          </p>
        </div>
      </div>

      {/* Voice Controls Header */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">音声読み上げ設定</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ストレッチや体幹中のタイマー音声案内を調整
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetVoiceToStandard}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 active:scale-95 transition-all shadow-sm"
              title="初期推奨の女性標準ボイス・速度1.0xに戻す"
            >
              <RotateCcw className="w-3 h-3 text-cyan-400" />
              <span>標準に戻す</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextEnabled = !settings.enabled;
                update({ enabled: nextEnabled });
                if (nextEnabled) {
                  audioEngine.unlockAudio();
                  audioEngine.playTone(880, 100, 'triangle', 0.4);
                  audioEngine.speak('音声ガイドをオンにしました', { ...settings, enabled: true });
                } else {
                  audioEngine.stopSpeaking();
                  audioEngine.stopAllVoiceClips();
                  audioEngine.playTone(440, 70, 'triangle', 0.25);
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 ${
                settings.enabled
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
              title={settings.enabled ? '音声ガイドをOFF（完全消音）にする' : '音声ガイドをONにする'}
            >
              <span className={`w-2 h-2 rounded-full ${settings.enabled ? 'bg-slate-950 animate-pulse' : 'bg-slate-500'}`} />
              <span>{settings.enabled ? '音声 ON' : '音声 OFF'}</span>
            </button>
          </div>
        </div>

        {/* Visual status banner when voice is OFF */}
        {!settings.enabled && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2.5 flex items-center justify-between text-xs text-amber-300 animate-in fade-in">
            <div className="flex items-center gap-2">
              <VolumeX className="w-4 h-4 text-amber-400 shrink-0" />
              <span>現在<strong>音声ガイドはOFF（完全ミュート）</strong>です。カウント音や読み上げは一切鳴りません。</span>
            </div>
            <button
              type="button"
              onClick={() => {
                update({ enabled: true });
                audioEngine.unlockAudio();
                audioEngine.playTone(880, 100, 'triangle', 0.4);
                audioEngine.speak('音声ガイドをオンにしました', { ...settings, enabled: true });
              }}
              className="ml-2 px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-[10px] shrink-0 active:scale-95 transition-all"
            >
              ONにする
            </button>
          </div>
        )}

        {/* Active Voice Engine Notice */}
        <div
          className={`rounded-2xl p-3.5 border text-xs space-y-1 ${
            settings.guidanceAudioMode !== 'tts_speech' && settings.guidanceAudioMode !== 'chime_only'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
              : 'bg-slate-950/60 border-slate-800 text-slate-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {settings.guidanceAudioMode === 'chime_only'
                  ? '現在の音声方式：電子チャイム音のみ'
                  : settings.guidanceAudioMode === 'tts_speech'
                  ? '現在の音声方式：端末合成音声（TTS）'
                  : '現在の音声方式：統一スタジオボイス（1種類・ダッキングゼロ）'}
              </span>
            </span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            {settings.guidanceAudioMode === 'tts_speech'
              ? '端末内蔵TTSを使用中のため、iPhoneでは音楽のダッキングや声質の変化が発生する場合があります。下の「統一スタジオボイス」への切り替えを推奨します。'
              : '種目名・セット数・秒数・回数・カウントダウンすべてを同一のスタジオ音声1種類でWeb Audio再生します。iPhone（iOS）やPCでも声が切り替わらず、Spotify/Apple Musicの音量も一切下がりません。'}
          </p>
        </div>

        {/* 1. Voice Tone Selection (Simple 3 options: Standard, Male, Female) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300">
              声の種類（トーン）
            </label>
            <span className="text-[10px] text-slate-400">タップですぐ切り替え＆試聴</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleSetStandardTone}
              className={`py-3 px-2 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                isStandardSelected
                  ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/40'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="text-base mb-1">🌟</div>
              <div className="text-xs font-bold text-white">標準音声</div>
              <div className="text-[10px] text-slate-400 mt-0.5">クリア・標準</div>
            </button>

            <button
              type="button"
              onClick={handleSetMaleTone}
              className={`py-3 px-2 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                isMaleSelected
                  ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-sm ring-1 ring-cyan-500/40'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="text-base mb-1">👨</div>
              <div className="text-xs font-bold text-white">男性声</div>
              <div className="text-[10px] text-slate-400 mt-0.5">低音・力強い</div>
            </button>

            <button
              type="button"
              onClick={handleSetFemaleTone}
              className={`py-3 px-2 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                isFemaleSelected
                  ? 'bg-pink-500/20 border-pink-500 text-white shadow-sm ring-1 ring-pink-500/40'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="text-base mb-1">👩</div>
              <div className="text-xs font-bold text-white">女性声</div>
              <div className="text-[10px] text-slate-400 mt-0.5">高音・明るい</div>
            </button>
          </div>
        </div>

        {/* 2. Voice Selector from Device */}
        <div className="space-y-2 pt-1 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300 block">
              端末の音声エンジン (TTS音源)
            </label>
            <label className="flex items-center gap-1.5 text-[10px] text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={showAllVoices}
                onChange={(e) => setShowAllVoices(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-500"
              />
              <span>多言語・英語音声も表示</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={settings.voiceURI}
              onChange={(e) => update({ voiceURI: e.target.value })}
              className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500 truncate"
            >
              <option value="">端末の標準音声 (自動)</option>
              {displayedVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleTestVoice(settings, '音声のテストです。１、２、３、スタート！')}
              disabled={isPlayingTest}
              className="h-10 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform shrink-0 border border-slate-700"
              title="選択中の音声を試聴"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
              <span>試聴</span>
            </button>

            <button
              type="button"
              onClick={handleRefreshVoices}
              className="h-10 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform shrink-0 border border-slate-700"
              title="iPhoneに追加した音声を再検出・読み込み"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>再スキャン</span>
            </button>
          </div>

          {voiceScanMsg && (
            <p className="text-[11px] text-emerald-400 bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20 text-center font-bold animate-in fade-in">
              {voiceScanMsg}
            </p>
          )}

          {japaneseVoices.length > 0 && (
            <p className="text-[10px] text-slate-400">
              ※ お使いのブラウザ・端末から {japaneseVoices.length} 種類の日本語音声を検出しました
            </p>
          )}
        </div>

          {/* iPhone Voice Addition Guide & Troubleshooting Box */}
          <div className="mt-3 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 border border-indigo-500/35 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/30">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                  <span>iPhoneで声が一覧に追加されない場合の原因と解決策</span>
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-bold border border-amber-500/30">
                    重要
                  </span>
                </h4>
                <p className="text-[10px] text-slate-400">
                  Appleの仕様制限と、ブラウザで使える声について
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-[11px] bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-slate-300">
              <div className="space-y-1">
                <strong className="text-amber-300 font-bold block text-xs">
                  原因①：ダウンロードした声が「Siri」の場合
                </strong>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  Appleのセキュリティ・著作権の厳格な仕様により、<strong className="text-white">「Siri」の音声はSafariなどのWebブラウザ（Web API）には一切提供・公開されません</strong>（ブラウザの仕様上、Siriは絶対に出てこない仕組みになっています）。
                </p>
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-800">
                <strong className="text-emerald-400 font-bold block text-xs">
                  解決策①：Siriではなく「Otoya（男性）」または「Kyoko（拡張）」を選ぶ
                </strong>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  Webブラウザに提供が許可されているのは、男性声の<strong className="text-white">「Otoya（おとや）」</strong>と、女性高品質声の<strong className="text-white">「Kyoko（拡張）」</strong>です。
                </p>
                <ol className="text-[10px] text-slate-400 space-y-1 list-decimal list-inside pt-1">
                  <li>iPhoneの「設定」➔「アクセシビリティ」➔「読み上げコンテンツ」➔「声」➔「日本語」を開く</li>
                  <li>Siriではなく、<strong className="text-emerald-300">「Otoya」</strong>または<strong className="text-emerald-300">「Kyoko（拡張）」</strong>の雲マーク☁️をタップしてダウンロード</li>
                  <li>ダウンロード後、<strong className="text-white">Safariアプリを一度上にスワイプして完全終了（タスクキル）して再起動</strong>するか、上の<strong className="text-white">「再スキャン」</strong>ボタンを押す</li>
                </ol>
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-800">
                <strong className="text-cyan-400 font-bold block text-xs">
                  解決策②：アプリ内の「男性声」「女性声」を使う（最も簡単！）
                </strong>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  iPhone本体の設定を行わなくても、すぐ上の<strong className="text-white">「👨 男性声」</strong>または<strong className="text-white">「👩 女性声」</strong>ボタンを押すだけで、アプリが声の高さや速度を自動調整し、力強い男性声や明るい女性声で今すぐトレーニングできます！
                </p>
              </div>
            </div>
          </div>

        {/* Phrase Style */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300 block">
            回数の読み上げスタイル
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'japanese_number' as PhraseStyle, title: 'いち、に、さん...', desc: 'キレの良い自然なカウント' },
              { id: 'japanese_count' as PhraseStyle, title: '1回、2回、3回...', desc: '「回」付きで丁寧に読み上げ' },
              { id: 'japanese_short' as PhraseStyle, title: '1、2、3 (短縮)', desc: 'テンポ重視の短い数字' },
              { id: 'english' as PhraseStyle, title: 'One, Two, Three...', desc: '英語カウント' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => update({ phraseStyle: opt.id })}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  settings.phraseStyle === opt.id
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold">{opt.title}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Smartphone Music & Voice Volume Balance Quick Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-indigo-950/50 border border-emerald-500/40 shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <Sliders className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                <span>Spotify・音楽再生時の音量バランス設定</span>
                <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/20 px-1.5 py-0.2 rounded border border-emerald-500/30 shrink-0">
                  {Math.round((settings.speechVolume ?? 1.2) * 100)}%
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate">
                スマホ音楽と音声ガイド・効果音・自動減音（ダッキング）の調整
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onOpenVolumeModal) onOpenVolumeModal();
              else setIsVolumeBalanceModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shrink-0 active:scale-95 transition-all shadow-md flex items-center gap-1"
          >
            <span>調整画面</span>
          </button>
        </div>

        {/* Voice Volume & Boost Slider & Quick Presets (20% - 200%) */}
        <div className="bg-slate-950/80 rounded-2xl p-4 border border-emerald-500/30 space-y-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <label className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>音声ガイドの音量調整・音量ブースト</span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    {Math.round((settings.speechVolume ?? 1.2) * 100)}%
                  </span>
                  {(settings.speechVolume ?? 1.2) >= 1.5 ? (
                    <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-bold border border-amber-500/30">
                      特大ブースト
                    </span>
                  ) : (settings.speechVolume ?? 1.2) >= 1.2 ? (
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold border border-emerald-500/30">
                      推奨
                    </span>
                  ) : null}
                </label>
                <p className="text-[10px] text-slate-400">
                  音楽（SpotifyやApple Music）を聴きながらのトレーニングでも、120%〜200%で声が埋もれずクリアに届きます
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => audioEngine.testVoiceVolume(settings.speechVolume ?? 1.2, settings)}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1 transition-all active:scale-95 shadow-sm"
              title="この音量で試聴テスト"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>試聴</span>
            </button>
          </div>

          {/* Quick preset buttons */}
          <div className="grid grid-cols-6 gap-1.5">
            {[
              { v: 0.5, label: '50%' },
              { v: 0.8, label: '80%' },
              { v: 1.0, label: '100%' },
              { v: 1.2, label: '120%推' },
              { v: 1.5, label: '150%大' },
              { v: 2.0, label: '200%特' },
            ].map((p) => (
              <button
                key={p.v}
                type="button"
                onClick={() => {
                  update({ speechVolume: p.v });
                  audioEngine.setMasterVoiceVolume(p.v);
                }}
                className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                  Math.abs((settings.speechVolume ?? 1.2) - p.v) < 0.03
                    ? 'bg-emerald-500 text-slate-950 shadow-sm font-black'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Slider */}
          <div className="space-y-1">
            <input
              type="range"
              min="0.20"
              max="2.00"
              step="0.05"
              value={settings.speechVolume ?? 1.2}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                update({ speechVolume: val });
                audioEngine.setMasterVoiceVolume(val);
              }}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>20% (小さめ)</span>
              <span>100% (標準)</span>
              <span className="text-emerald-400 font-bold">120% (音楽時推奨)</span>
              <span>200% (最大2倍ブースト)</span>
            </div>
          </div>
        </div>

        {/* Speed & Pitch Manual Fine-tuning */}
        <div className="grid grid-cols-2 gap-4 pt-1">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">話す速度</span>
              <span className="font-mono text-emerald-400 font-bold">
                {settings.speechRate}x
              </span>
            </div>
            <input
              type="range"
              min="0.70"
              max="1.50"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) => update({ speechRate: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>0.70x ゆっくり</span>
              <span>1.05x 標準(推奨)</span>
              <span>1.50x 速い</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">声の高さ</span>
              <span className="font-mono text-emerald-400 font-bold">
                {settings.speechPitch}x
              </span>
            </div>
            <input
              type="range"
              min="0.55"
              max="1.45"
              step="0.05"
              value={settings.speechPitch}
              onChange={(e) => update({ speechPitch: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>0.55x 低音ダンディ</span>
              <span>1.05x 標準</span>
              <span>1.45x 高音チア</span>
            </div>
          </div>
        </div>

        {/* Toggle Cues */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">残り時間・中間アナウンス</div>
              <div className="text-[10px] text-slate-400">
                「半分経過」「残り10秒」「3, 2, 1」を音声で案内
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.announceMilestones}
              onChange={(e) => update({ announceMilestones: e.target.checked })}
              className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">「あと2回」「ラスト1回」のアナウンス</div>
              <div className="text-[10px] text-slate-400">
                回数種目で目標間際に「あと2回！」「ラスト1回！」と声かけ
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.announceRemainingReps !== false}
              onChange={(e) => update({ announceRemainingReps: e.target.checked })}
              className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">左右・前後交代アナウンス</div>
              <div className="text-[10px] text-slate-400">
                「反対側に交代」「前後に交代」と音声で呼びかけ
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.announceSides}
              onChange={(e) => update({ announceSides: e.target.checked })}
              className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">休憩中の次の種目名読み上げ</div>
              <div className="text-[10px] text-slate-400">
                休憩開始時および休憩途中に「次の種目は〇〇です」と音声案内
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.announceNextExerciseInRest !== false}
              onChange={(e) => update({ announceNextExerciseInRest: e.target.checked })}
              className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Default Side Switch Duration Setting */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white flex items-center gap-1">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
                  <span>左右・前後交代の基本待機時間</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  体勢を入れ替えるためのカウントダウン秒数
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-amber-400">
                {settings.defaultSideSwitchSeconds || 5}秒
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {[3, 5, 8, 10].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => update({ defaultSideSwitchSeconds: sec })}
                  className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                    (settings.defaultSideSwitchSeconds || 5) === sec
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-slate-950/70 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {sec === 3 ? '3秒(短)' : sec === 5 ? '5秒(標準)' : sec === 8 ? '8秒' : '10秒(余裕)'}
                </button>
              ))}
            </div>
          </div>

          {/* Preparation Countdown Seconds Setting */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>種目開始前の準備・構え秒数</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  種目名が読み上げられてからスタートするまでのカウントダウン時間
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {settings.prepCountdownSeconds || 5}秒
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {[3, 5, 8, 10].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => update({ prepCountdownSeconds: sec })}
                  className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                    (settings.prepCountdownSeconds || 5) === sec
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-slate-950/70 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {sec === 3 ? '3秒(速)' : sec === 5 ? '5秒(標準)' : sec === 8 ? '8秒' : '10秒(ゆったり)'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-white">画面スリープ防止</div>
              <div className="text-[10px] text-slate-400">
                タイマー実行中に画面が暗くならないよう維持
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.keepScreenAwake}
              onChange={(e) => update({ keepScreenAwake: e.target.checked })}
              className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleTestVoice()}
            disabled={isPlayingTest}
            className="w-full h-11 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs flex items-center justify-center border border-slate-700 active:scale-98 transition-transform"
          >
            <Play className="w-4 h-4 mr-1.5 fill-current text-emerald-400" />
            音声ガイダンスの試聴
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.unlockAudio();
              audioEngine.playWorkoutCompleteSound(settings.soundVolume);
            }}
            className="w-full h-11 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-500/30 active:scale-98 transition-transform"
          >
            <Sparkles className="w-4 h-4 mr-1.5 text-amber-400" />
            達成完了音（ファンファーレ）の試聴
          </button>
        </div>
      </div>

      {/* 3. Background Music (Spotify/Apple Music/BGM) Guaranteed Constant Volume Card */}
      <div className="bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-950 rounded-3xl border border-indigo-500/40 p-5 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>音楽の完全一定音量・ガイダンス設定</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    完全一定音量（ダッキングゼロ）
                  </span>
                </h3>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed pt-1">
              FITVOICE起動中はどんな時も音楽が完全一定音量で流れるよう設計されています。SpotifyやApple Music等の外部音楽も音量が一切下がりません。
            </p>
          </div>
        </div>

        <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-4 text-xs">
          {/* Audio Guidance Mode Selection */}
          <div className="space-y-2.5">
            <div className="font-bold text-white text-xs flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>案内方式の選択（完全一定音量対応）</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {/* Option A: Web Audio Voice Guidance (Default & Recommended - 100% Constant Music Volume, Zero Ducking) */}
              <button
                type="button"
                onClick={() => update({ guidanceAudioMode: 'webaudio_voice', bgmConstantVolume: true, musicDuckingEnabled: false })}
                className={`p-3.5 rounded-2xl text-left border transition-all active:scale-[0.98] ${
                  settings.guidanceAudioMode === 'webaudio_voice' || !settings.guidanceAudioMode
                    ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>統一スタジオボイス（1種類・音楽音量変動ゼロ・推奨）</span>
                  </span>
                  {(settings.guidanceAudioMode === 'webaudio_voice' || !settings.guidanceAudioMode) && (
                    <span className="text-[9px] bg-emerald-500/30 text-emerald-300 font-bold px-2 py-0.5 rounded-md">
                      推奨・統一音声
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed pl-6">
                  種目名（全20種および自作種目）、セット数、秒数・回数、カウント（3・2・1）、左右交代、休憩案内まで<strong>すべて同一の音声1種類</strong>で再生します。端末の合成音声（TTS）を一切使わないため、iPhone（iOS）でも声が変わらず、SpotifyやApple Musicの音量も絶対に下がりません。
                </p>
              </button>

              {/* Option B: Chime Only Mode */}
              <button
                type="button"
                onClick={() => update({ guidanceAudioMode: 'chime_only', bgmConstantVolume: true, musicDuckingEnabled: false })}
                className={`p-3.5 rounded-2xl text-left border transition-all active:scale-[0.98] ${
                  settings.guidanceAudioMode === 'chime_only'
                    ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-sm ring-1 ring-cyan-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Music className="w-4 h-4 text-cyan-400" />
                    <span>電子チャイム音のみ（声なし・音量変動ゼロ）</span>
                  </span>
                  {settings.guidanceAudioMode === 'chime_only' && (
                    <span className="text-[9px] bg-cyan-500/30 text-cyan-300 font-bold px-2 py-0.5 rounded-md">
                      選択中
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pl-6">
                  心地よい音階チャイム音のみでテンポよく案内。音楽音量は100%一定を維持します。
                </p>
              </button>

              {/* Option C: Device TTS Speech Synthesis */}
              <button
                type="button"
                onClick={() => update({ guidanceAudioMode: 'tts_speech' })}
                className={`p-3.5 rounded-2xl text-left border transition-all active:scale-[0.98] ${
                  settings.guidanceAudioMode === 'tts_speech'
                    ? 'bg-amber-500/20 border-amber-500 text-white shadow-sm ring-1 ring-amber-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-amber-400" />
                    <span>端末合成音声読み上げ（TTS音声）</span>
                  </span>
                  {settings.guidanceAudioMode === 'tts_speech' && (
                    <span className="text-[9px] bg-amber-500/30 text-amber-300 font-bold px-2 py-0.5 rounded-md">
                      選択中
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pl-6">
                  お使いのスマートフォンの合成音声（標準・男性・女性）で読み上げます。※iOSやAndroidのシステム仕様により、外部音楽の音量が一時的に下がることがあります。
                </p>
              </button>
            </div>
          </div>

          {/* Constant Volume Confirmation Box */}
          <div className="pt-2 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">どんな時も音楽を完全一定音量にする</div>
                <div className="text-[10px] text-slate-400">
                  カウント時や音声案内時も含め、音楽の音量低下・ダッキングを100%防止
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.bgmConstantVolume !== false && !settings.musicDuckingEnabled}
                onChange={(e) => update({ bgmConstantVolume: e.target.checked, musicDuckingEnabled: !e.target.checked })}
                className="w-5 h-5 rounded accent-emerald-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Live Audio Test Button */}
        <button
          type="button"
          onClick={handleTestDucking}
          disabled={isPlayingDuckingTest}
          className="w-full h-12 rounded-xl bg-indigo-950/80 hover:bg-indigo-900/80 text-indigo-200 font-bold text-xs flex items-center justify-center border border-indigo-500/40 active:scale-98 transition-transform disabled:opacity-50 shadow-md"
        >
          <Headphones className="w-4 h-4 mr-2 text-indigo-400" />
          <span>
            {isPlayingDuckingTest
              ? '🎧 完全一定音量での音楽再生テスト実行中...'
              : '🎧 音楽が100%完全一定音量で鳴り続けるかの確認テスト'}
          </span>
        </button>

        {duckingTestResult && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] leading-relaxed flex items-start gap-2">
            <span className="text-emerald-400 font-bold text-xs shrink-0">✓</span>
            <span>{duckingTestResult}</span>
          </div>
        )}
      </div>

        </div>
      </details>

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
