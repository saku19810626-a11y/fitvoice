import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  Sparkles,
  Sliders,
  Check,
  RotateCcw,
  Smartphone,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { CustomRoutine, RoutineVoiceOverride, VoiceSettings, PhraseStyle } from '../../types';
import {
  audioEngine,
  getVoicePreset,
  resolveRoutineVoiceSettings,
} from '../../utils/audioEngine';

interface RoutineVoiceSelectModalProps {
  routine: CustomRoutine | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveVoice: (routineId: string, voiceOverride: RoutineVoiceOverride) => void;
  voiceSettings: VoiceSettings;
}

export const RoutineVoiceSelectModal: React.FC<RoutineVoiceSelectModalProps> = ({
  routine,
  isOpen,
  onClose,
  onSaveVoice,
  voiceSettings,
}) => {
  const [useCustomVoice, setUseCustomVoice] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState('natural');
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [speechRate, setSpeechRate] = useState(1.15);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [phraseStyle, setPhraseStyle] = useState<PhraseStyle>('japanese_number');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  useEffect(() => {
    if (isOpen && routine) {
      if (routine.voice && routine.voice.useCustomVoice) {
        setUseCustomVoice(true);
        setSelectedCharacter(routine.voice.voiceCharacter || 'natural');
        setSelectedVoiceURI(routine.voice.voiceURI || '');
        setSpeechRate(routine.voice.speechRate ?? 1.15);
        setSpeechPitch(routine.voice.speechPitch ?? 1.0);
        setPhraseStyle(routine.voice.phraseStyle || 'japanese_number');
      } else {
        setUseCustomVoice(false);
        setSelectedCharacter(voiceSettings.voiceCharacter || 'natural');
        setSelectedVoiceURI(voiceSettings.voiceURI || '');
        setSpeechRate(voiceSettings.speechRate ?? 1.15);
        setSpeechPitch(voiceSettings.speechPitch ?? 1.0);
        setPhraseStyle(voiceSettings.phraseStyle || 'japanese_number');
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setAvailableVoices(window.speechSynthesis.getVoices());
      }
    }
  }, [isOpen, routine, voiceSettings]);

  if (!isOpen || !routine) return null;

  const isMaleSelected =
    (speechPitch && speechPitch <= 0.8) ||
    selectedCharacter === 'strict' ||
    selectedCharacter === 'energetic' ||
    (selectedVoiceURI && selectedVoiceURI.toLowerCase().includes('otoya'));

  const isFemaleSelected =
    !isMaleSelected &&
    ((speechPitch && speechPitch >= 1.08) ||
      (selectedVoiceURI &&
        (selectedVoiceURI.toLowerCase().includes('kyoko') ||
          selectedVoiceURI.toLowerCase().includes('female'))));

  const isStandardSelected = !isMaleSelected && !isFemaleSelected;

  const handleSelectStandard = () => {
    setSelectedCharacter('natural');
    setSelectedVoiceURI('');
    setSpeechPitch(1.0);
    setSpeechRate(1.05);
    setUseCustomVoice(true);
    handlePlayTest('natural', 1.05, 1.0);
  };

  const handleSelectMale = () => {
    const maleVoice = audioEngine.findMaleJapaneseVoice(availableVoices);
    setSelectedCharacter('strict');
    setSelectedVoiceURI(maleVoice ? maleVoice.voiceURI : '');
    setSpeechPitch(0.70);
    setSpeechRate(1.05);
    setUseCustomVoice(true);
    handlePlayTest('strict', 1.05, 0.70);
  };

  const handleSelectFemale = () => {
    const femaleVoice = audioEngine.findFemaleJapaneseVoice(availableVoices);
    setSelectedCharacter('natural');
    setSelectedVoiceURI(femaleVoice ? femaleVoice.voiceURI : '');
    setSpeechPitch(1.10);
    setSpeechRate(1.05);
    setUseCustomVoice(true);
    handlePlayTest('natural', 1.05, 1.10);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = getVoicePreset(presetId);
    setSelectedCharacter(preset.id);
    setSpeechRate(preset.speechRate);
    setSpeechPitch(preset.speechPitch);
    setUseCustomVoice(true);

    // Test preview of the newly tapped preset
    handlePlayTest(preset.id, preset.speechRate, preset.speechPitch);
  };

  const handlePlayTest = (charId = selectedCharacter, rate = speechRate, pitch = speechPitch) => {
    audioEngine.unlockAudio();
    setIsPlayingTest(true);
    const testOverride: RoutineVoiceOverride = {
      useCustomVoice: true,
      voiceCharacter: charId,
      voiceURI: selectedVoiceURI,
      speechRate: rate,
      speechPitch: pitch,
      phraseStyle,
    };
    audioEngine.previewRoutineVoice(routine.name, testOverride, voiceSettings);
    setTimeout(() => setIsPlayingTest(false), 2800);
  };

  const handleSave = () => {
    const override: RoutineVoiceOverride = {
      useCustomVoice,
      voiceCharacter: selectedCharacter,
      voiceURI: selectedVoiceURI,
      speechRate,
      speechPitch,
      phraseStyle,
    };
    onSaveVoice(routine.id, override);
    audioEngine.vibrate(30);
    onClose();
  };

  const displayedVoices = showAllVoices
    ? availableVoices
    : availableVoices.filter((v) => v.lang.startsWith('ja') || v.lang.includes('JP'));

  const currentDefaultPreset = getVoicePreset(voiceSettings.voiceCharacter);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
      }}
    >
      <div className="w-full max-w-lg max-h-[92vh] flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Volume2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>トレーニング個別音声設定</span>
              </h2>
              <p className="text-[11px] text-emerald-400 font-medium truncate max-w-[240px]">
                {routine.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Mode Switch: Standard App Voice vs Custom Voice */}
          <div className="bg-slate-950/80 rounded-2xl p-3.5 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-slate-300 block">
              このメニューで再生する音声の種類
            </span>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUseCustomVoice(false)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  !useCustomVoice
                    ? 'bg-emerald-500/15 border-emerald-500/60 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white">アプリ標準音声</span>
                  {!useCustomVoice && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <p className="text-[10px] text-slate-400">
                  設定タブの共通音声を使用
                </p>
                <p className="text-[9px] text-emerald-400/90 font-mono mt-1">
                  現在: {currentDefaultPreset.name}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setUseCustomVoice(true)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  useCustomVoice
                    ? 'bg-emerald-500/15 border-emerald-500/60 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white">このメニュー専用</span>
                  {useCustomVoice && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <p className="text-[10px] text-slate-400">
                  専用トレーナー・声質を指定
                </p>
                <p className="text-[9px] text-cyan-400 font-mono mt-1">
                  個別カスタム保存
                </p>
              </button>
            </div>
          </div>

          {/* Voice Tone Selection (Simple 3 options) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>声の種類（トーン）</span>
              </label>
              <span className="text-[10px] text-slate-400">タップで即時試聴</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleSelectStandard}
                className={`p-3 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                  isStandardSelected
                    ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/40'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-base mb-1">🌟</div>
                <div className="text-xs font-bold text-white">標準音声</div>
                <div className="text-[10px] text-slate-400 mt-0.5">クリア・標準</div>
                {isStandardSelected && (
                  <div className="mt-1 flex justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={handleSelectMale}
                className={`p-3 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                  isMaleSelected
                    ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-sm ring-1 ring-cyan-500/40'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-base mb-1">👨</div>
                <div className="text-xs font-bold text-white">男性声</div>
                <div className="text-[10px] text-slate-400 mt-0.5">低音・力強い</div>
                {isMaleSelected && (
                  <div className="mt-1 flex justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={handleSelectFemale}
                className={`p-3 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                  isFemaleSelected
                    ? 'bg-pink-500/20 border-pink-500 text-white shadow-sm ring-1 ring-pink-500/40'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-base mb-1">👩</div>
                <div className="text-xs font-bold text-white">女性声</div>
                <div className="text-[10px] text-slate-400 mt-0.5">高音・明るい</div>
                {isFemaleSelected && (
                  <div className="mt-1 flex justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Test Voice CTA Banner */}
          <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/30 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-sm">
            <div className="min-w-0">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  選択中: {isMaleSelected ? '👨 男性声 (低音)' : isFemaleSelected ? '👩 女性声 (高音)' : '🌟 標準音声'}
                </span>
              </span>
              <p className="text-[10px] text-slate-400 truncate">
                {speechRate}x速度 / ピッチ{speechPitch}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handlePlayTest()}
              disabled={isPlayingTest}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 active:scale-95 transition-all shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isPlayingTest ? '再生中...' : '音声を試聴'}</span>
            </button>
          </div>

          {/* Advanced Fine Tuning Accordion (Speed, Pitch, Device TTS voice, Counting phrase style) */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/60">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-900/60 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                <span>詳細調整（速度・ピッチ・端末TTS音源）</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  showAdvanced ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showAdvanced && (
              <div className="p-4 border-t border-slate-800 space-y-4">
                {/* Speech Rate Slider */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">話す速度</span>
                    <span className="font-mono text-emerald-400 font-bold">{speechRate}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.5"
                    step="0.05"
                    value={speechRate}
                    onChange={(e) => {
                      setSpeechRate(parseFloat(e.target.value));
                      setUseCustomVoice(true);
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                    <span>ゆっくり (0.8x)</span>
                    <span>標準 (1.15x)</span>
                    <span>高速 (1.5x)</span>
                  </div>
                </div>

                {/* Speech Pitch Slider */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">声の高さ（ピッチ）</span>
                    <span className="font-mono text-cyan-400 font-bold">{speechPitch}</span>
                  </div>
                  <input
                    type="range"
                    min="0.7"
                    max="1.3"
                    step="0.05"
                    value={speechPitch}
                    onChange={(e) => {
                      setSpeechPitch(parseFloat(e.target.value));
                      setUseCustomVoice(true);
                    }}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                    <span>低音・落ち着き (0.7)</span>
                    <span>標準 (1.0)</span>
                    <span>高音・ハツラツ (1.3)</span>
                  </div>
                </div>

                {/* Device TTS Voice Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-slate-300">端末の音声エンジン (TTS音源)</label>
                    <label className="flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showAllVoices}
                        onChange={(e) => setShowAllVoices(e.target.checked)}
                        className="w-3 h-3 rounded accent-emerald-500"
                      />
                      <span>英語・他言語も表示</span>
                    </label>
                  </div>
                  <select
                    value={selectedVoiceURI}
                    onChange={(e) => {
                      setSelectedVoiceURI(e.target.value);
                      setUseCustomVoice(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-750 text-xs text-white focus:outline-none focus:border-emerald-500 truncate"
                  >
                    <option value="">端末標準音声 (自動)</option>
                    {displayedVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Counting Phrase Style */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 block">回数カウントの読み上げ形式</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPhraseStyle('japanese_number');
                        setUseCustomVoice(true);
                      }}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all text-left ${
                        phraseStyle === 'japanese_number'
                          ? 'bg-emerald-500/20 border-emerald-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      <span>数字読み</span>
                      <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                        いち、に、さん...
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPhraseStyle('japanese_count');
                        setUseCustomVoice(true);
                      }}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all text-left ${
                        phraseStyle === 'japanese_count'
                          ? 'bg-emerald-500/20 border-emerald-500 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      <span>回数読み</span>
                      <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                        いっかい、にかい...
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
          >
            キャンセル
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-transform flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>このトレーニングの音声を保存</span>
          </button>
        </div>
      </div>
    </div>
  );
};
