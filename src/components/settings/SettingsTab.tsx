import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { VoiceSettings, PhraseStyle, CustomRoutine, BgmMode } from '../../types';
import {
  audioEngine,
  VOICE_CHARACTER_PRESETS,
  VoiceCharacterPreset,
  BUILTIN_PHONETIC_DICTIONARY,
} from '../../utils/audioEngine';
import { StorageService } from '../../utils/storage';
import { CloudSyncService } from '../../utils/firebaseSync';

interface SettingsTabProps {
  settings: VoiceSettings;
  onUpdateSettings: (settings: VoiceSettings) => void;
  onResetData: () => void;
  onOpenSharePhone?: () => void;
  onOpenSmartphoneVoiceGuide?: () => void;
  syncKey?: string;
  onUpdateSyncKey?: (newKey: string) => void;
  routines?: CustomRoutine[];
  onRoutinesSynced?: (routines: CustomRoutine[]) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onUpdateSettings,
  onResetData,
  onOpenSharePhone,
  onOpenSmartphoneVoiceGuide,
  syncKey = 'fit-main',
  onUpdateSyncKey,
  routines = [],
  onRoutinesSynced,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string>(settings.voiceCharacter || 'natural');
  const [isSyncingUpload, setIsSyncingUpload] = useState(false);
  const [isSyncingDownload, setIsSyncingDownload] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [voiceScanMsg, setVoiceScanMsg] = useState<string | null>(null);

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

  const handleSetMaleTone = () => {
    const maleVoice = audioEngine.findMaleJapaneseVoice();
    const patch: Partial<VoiceSettings> = {
      speechPitch: 0.62,
      speechRate: 0.80,
      voiceCharacter: 'strict',
      voiceURI: maleVoice ? maleVoice.voiceURI : '',
    };
    update(patch);
    setActivePresetId('strict');
    audioEngine.speak('男性コーチの低音ボイスに設定しました。１、２、３、スタート！', {
      ...settings,
      ...patch,
      enabled: true,
    });
  };

  const handleSetFemaleTone = () => {
    const femaleVoice = audioEngine.findFemaleJapaneseVoice();
    const patch: Partial<VoiceSettings> = {
      speechPitch: 1.05,
      speechRate: 0.85,
      voiceCharacter: 'natural',
      voiceURI: femaleVoice ? femaleVoice.voiceURI : '',
    };
    update(patch);
    setActivePresetId('natural');
    audioEngine.speak('女性トレーナーのクリアボイスに設定しました。１、２、３、スタート！', {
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

  const update = (patch: Partial<VoiceSettings>) => {
    const updated = { ...settings, ...patch };
    onUpdateSettings(updated);
    StorageService.saveVoiceSettings(updated);
  };

  const handleTestDucking = () => {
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
    setIsPlayingTest(true);
    const target = customSettings || settings;
    const sample =
      customSample ||
      '次は股関節ストレッチ、30秒です。スタート！ 半分経過。残り10秒。お疲れ様でした！次はサイドプランクです';
    audioEngine.speak(sample, target);
    setTimeout(() => setIsPlayingTest(false), 3500);
  };

  const handleApplyPreset = (preset: VoiceCharacterPreset) => {
    setActivePresetId(preset.id);
    const bestVoice = audioEngine.findBestVoiceForCharacter(preset.id);
    const nextSettings: VoiceSettings = {
      ...settings,
      voiceCharacter: preset.id,
      voiceURI: bestVoice ? bestVoice.voiceURI : '',
      speechRate: preset.speechRate,
      speechPitch: preset.speechPitch,
    };
    update({
      voiceCharacter: preset.id,
      voiceURI: bestVoice ? bestVoice.voiceURI : '',
      speechRate: preset.speechRate,
      speechPitch: preset.speechPitch,
    });
    handleTestVoice(nextSettings, preset.samplePhrase);
  };

  const handleConfirmReset = () => {
    onResetData();
    setShowResetConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-28">
      {/* 1. Important Fix for "翌日開かない" Issue: iPhone Home Screen PWA Guide */}
      <div className="bg-gradient-to-br from-amber-950/70 via-slate-900 to-slate-950 rounded-3xl border border-amber-500/40 p-5 space-y-3 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>翌日以降も0秒で確実に起動させる方法（iPhone）</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Google KeepやChromeから開くと、夜間にサーバーが休止した際「Please wait while your application starts...」の待機画面で止まることがあります。
            </p>
          </div>
        </div>

        <div className="bg-slate-950/80 rounded-2xl p-3.5 border border-slate-800 text-[11px] space-y-2">
          <div className="font-bold text-white flex items-center gap-1.5 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>解決策: iPhoneの「ホーム画面に追加」を1回行うだけ！</span>
          </div>
          <ol className="space-y-1.5 list-decimal list-inside text-slate-300 leading-relaxed">
            <li>
              iPhone標準の<strong className="text-white">「Safari」</strong>でアプリURLを開く
            </li>
            <li>
              画面下部の中央にある<strong className="text-white">「共有（四角に上矢印）」</strong>アイコンをタップ
            </li>
            <li>
              メニュー内の<strong className="text-emerald-400 font-bold">「ホーム画面に追加」</strong>をタップ
            </li>
            <li>
              右上の<strong className="text-white">「追加」</strong>をタップすると、iPhoneにアプリアイコンが作成されます
            </li>
          </ol>
          <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>ホーム画面のアイコンから起動すると、iPhone本体のキャッシュから即時起動（0.1秒）し、翌日以降も待機画面が出ずに確実に動きます。</span>
          </div>
        </div>
      </div>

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
              audioEngine.playCountdownTone(true, settings.soundVolume);
              audioEngine.speak(
                'スマホでの音声ガイダンスが有効です。画面を見ずに声のカウントと指示に合わせてトレーニングできます。',
                { ...settings, enabled: true }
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

          <button
            onClick={() => update({ enabled: !settings.enabled })}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              settings.enabled
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {settings.enabled ? '音声 ON' : '音声 OFF'}
          </button>
        </div>

        {/* Voice Character / Personality Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>音声キャラクター（声質・トーン）</span>
            </label>
            <span className="text-[10px] text-slate-400">タップで適用＆試聴</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {VOICE_CHARACTER_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`p-3 rounded-2xl text-left border transition-all relative overflow-hidden group ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-500/60 shadow-sm shadow-emerald-500/10'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{preset.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded-md font-semibold ${
                        isSelected
                          ? 'bg-emerald-400 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {preset.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {preset.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                    <span>速度 {preset.speechRate}x</span>
                    <span>高さ {preset.speechPitch}x</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Voice Selector from Device */}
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

          {/* Quick Voice Tone Toggles (Male Coach / Female Trainer) */}
          <div className="pt-1 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-300 block">
              1タップで声色を切り替え（iPhone本体の設定不要）
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSetMaleTone}
                className="py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left transition-all active:scale-[0.98] group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1">
                    <span>👨 男性コーチ風</span>
                  </span>
                  <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-1.5 py-0.2 rounded font-mono">
                    低音・力強い
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  引き締まった低音ピッチで集中力を高めます
                </p>
              </button>

              <button
                type="button"
                onClick={handleSetFemaleTone}
                className="py-2.5 px-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left transition-all active:scale-[0.98] group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1">
                    <span>👩 女性トレーナー風</span>
                  </span>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
                    高音・クリア
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  明るく聞き取りやすい標準トーンです
                </p>
              </button>
            </div>
          </div>

          {japaneseVoices.length > 0 && (
            <p className="text-[10px] text-slate-400">
              ※ お使いのブラウザ・端末から {japaneseVoices.length} 種類の日本語音声を検出しました
            </p>
          )}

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
                  解決策②：アプリ内の「男性コーチ風」「キャラクター」を使う（最も簡単！）
                </strong>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  iPhoneの設定を行わなくても、すぐ上の<strong className="text-white">「👨 男性コーチ風」</strong>ボタンを押したり、上の<strong className="text-white">「音声キャラクター（熱血アスリート・ストイック等）」</strong>を選ぶだけで、アプリが声の高さや速度を自動調整し、同じiPhoneでも力強い男性声や元気な声で今すぐトレーニングできます！
                </p>
              </div>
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
              min="0.65"
              max="1.20"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) => update({ speechRate: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>0.65x 落ち着いた</span>
              <span>0.85x 標準</span>
              <span>1.20x 速い</span>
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

      {/* 3. Background Music & Steady Volume Settings Card */}
      <div className="bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-950 rounded-3xl border border-indigo-500/40 p-5 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>バックグラウンド音楽再生 ＆ 音量設定</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    一定音量維持
                  </span>
                </h3>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed pt-1">
              種目間や読み上げ間隔によって音楽が大きくなったり小さくなったりするのを防ぎ、FITVOICE起動中はずっと一定の音量で快適に流れます。
            </p>
          </div>
        </div>

        <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3.5 text-xs">
          {/* Constant Volume vs Dynamic Ducking Selection */}
          <div className="space-y-2 pb-3 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <div className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>音楽音量の再生モード</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {settings.bgmConstantVolume !== false ? '一定音量（推奨）' : '音量自動減衰'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  update({ bgmConstantVolume: true });
                  audioEngine.setConstantVolumeMode(true);
                }}
                className={`p-3 rounded-2xl text-left transition-all border ${
                  settings.bgmConstantVolume !== false
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>一定音量モード（推奨）</span>
                  </span>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold">
                    変動なし
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  種目間やカウント時も音量が急に変化せず、一定の音量でスムーズに音楽が流れ続けます。
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  update({ bgmConstantVolume: false, musicDuckingEnabled: true });
                  audioEngine.setConstantVolumeMode(false);
                }}
                className={`p-3 rounded-2xl text-left transition-all border ${
                  settings.bgmConstantVolume === false
                    ? 'bg-indigo-500/15 border-indigo-500/50 text-white shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    <span>自動ダッキングモード</span>
                  </span>
                  <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.2 rounded font-bold">
                    一時減衰
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  ガイダンス読み上げの瞬間だけ音楽を自動的に小さくし、終了後に戻します。
                </p>
              </button>
            </div>
          </div>

          {/* External Music Simultaneous Playback */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Radio className="w-4 h-4 text-indigo-400" />
                <span>外部音楽（Spotify / Apple Music等）との同時再生</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                音楽アプリやロック画面（スリープ）に切り替えてもタイマーと音声を維持
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.musicDuckingEnabled !== false}
              onChange={(e) => update({ musicDuckingEnabled: e.target.checked })}
              className="w-5 h-5 rounded accent-indigo-500 cursor-pointer shrink-0"
            />
          </div>

          {/* Built-in Workout BGM Selector */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5 text-xs">
                  <Music className="w-4 h-4 text-emerald-400" />
                  <span>内蔵ワークアウトBGM</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  音楽アプリを起動しなくても、アプリ内で一定音量のワークアウトBGMを再生可能
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {settings.bgmMode === 'lofi'
                  ? 'Lo-Fi'
                  : settings.bgmMode === 'rhythmic'
                  ? 'リズミカル'
                  : settings.bgmMode === 'electronic'
                  ? 'エレクトロ'
                  : settings.bgmMode === 'ambient'
                  ? 'アンビエント'
                  : 'オフ'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {[
                { id: 'off', label: 'オフ (Spotify等)' },
                { id: 'lofi', label: '☕ Lo-Fi' },
                { id: 'rhythmic', label: '⚡ リズム' },
                { id: 'electronic', label: '🚀 電子' },
                { id: 'ambient', label: '🌿 環境音' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => update({ bgmMode: m.id as BgmMode })}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                    (settings.bgmMode || 'off') === m.id
                      ? 'bg-indigo-500 text-slate-950 border-indigo-400 shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* BGM Volume Slider (if not off) */}
            {settings.bgmMode && settings.bgmMode !== 'off' && (
              <div className="space-y-1 pt-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>内蔵BGM音量（一定維持）</span>
                  <span className="font-mono font-bold text-indigo-300">
                    {Math.round((settings.bgmVolume ?? 0.25) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={settings.bgmVolume ?? 0.25}
                  onChange={(e) => update({ bgmVolume: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* Live Music Playback Preview Button */}
        <button
          type="button"
          onClick={handleTestDucking}
          disabled={isPlayingDuckingTest}
          className="w-full h-11 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-500/30 active:scale-98 transition-transform disabled:opacity-50"
        >
          <Headphones className="w-4 h-4 mr-1.5 text-indigo-400" />
          <span>
            {isPlayingDuckingTest
              ? '一定音量での音楽再生テスト実行中...'
              : '🎧 バックグラウンド音楽再生の試聴テスト'}
          </span>
        </button>

        {duckingTestResult && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] leading-relaxed flex items-start gap-2">
            <span className="text-emerald-400 font-bold text-xs shrink-0">✓</span>
            <span>{duckingTestResult}</span>
          </div>
        )}
      </div>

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
                  同期中
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                同期コード: <span className="font-mono text-white font-bold">{syncKey || 'fit-sync'}</span>
                <span className="ml-1.5 text-slate-500">({routines.length}件のメニュー)</span>
              </p>
            </div>
          </div>
          {onOpenSharePhone && (
            <button
              type="button"
              onClick={onOpenSharePhone}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 shrink-0"
            >
              <span>QRコード連携</span>
            </button>
          )}
        </div>

        {/* Action buttons for manual force sync */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={async () => {
              setIsSyncingUpload(true);
              setSyncFeedback(null);
              try {
                const ok = await CloudSyncService.uploadAllRoutines(syncKey, routines);
                if (ok) {
                  setSyncFeedback(`PCの最新メニュー ${routines.length}件をクラウドへ送信しました！`);
                  setTimeout(() => setSyncFeedback(null), 3500);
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
                const latest = await CloudSyncService.fetchLatestFromCloud(syncKey);
                if (latest && latest.length > 0) {
                  if (onRoutinesSynced) {
                    onRoutinesSynced(latest);
                  }
                  setSyncFeedback(`クラウドから最新 ${latest.length}件を受信しました！`);
                } else {
                  setSyncFeedback('クラウドに保存されたメニューがありません。');
                }
                setTimeout(() => setSyncFeedback(null), 3500);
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
          <div className="text-[11px] text-center font-medium text-emerald-300 bg-emerald-500/15 py-1.5 px-2 rounded-lg border border-emerald-500/20">
            {syncFeedback}
          </div>
        )}

        <div className="text-[11px] text-slate-400 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800">
          PCで追加・修正したメニューは、このコードで繋がったスマホのアプリ起動時や操作時に自動的にリアルタイム反映されます。
        </div>
      </div>

      {/* Reset Data */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-3">
        <h3 className="text-sm font-bold text-white">初期データへのリセット</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          メニュー内容をサンプルの初期状態（体幹強化・おやすみストレッチ）に戻します。
        </p>

        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1.5 font-semibold py-1 active:scale-95 transition-transform"
        >
          <RotateCcw className="w-4 h-4" />
          <span>初期サンプルメニューに戻す</span>
        </button>
      </div>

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
    </div>
  );
};
