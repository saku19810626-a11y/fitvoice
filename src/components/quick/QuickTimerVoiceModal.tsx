import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Sliders,
  Check,
  Play,
  Gauge,
  Sparkles,
} from 'lucide-react';
import { VoiceSettings } from '../../types';
import { audioEngine } from '../../utils/audioEngine';

interface QuickTimerVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  onUpdateSettings: (newSettings: VoiceSettings) => void;
}

export const QuickTimerVoiceModal: React.FC<QuickTimerVoiceModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [showAllVoices, setShowAllVoices] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAvailableVoices(audioEngine.getAvailableVoices());
      const unsub = audioEngine.subscribeVoices((loaded) => {
        setAvailableVoices(loaded);
      });
      return unsub;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isEnabled = settings.enabled !== false;

  const isMaleSelected =
    (settings.speechPitch && settings.speechPitch <= 0.8) ||
    settings.voiceCharacter === 'strict' ||
    settings.voiceCharacter === 'energetic' ||
    (settings.voiceURI && settings.voiceURI.toLowerCase().includes('otoya'));

  const isFemaleSelected =
    !isMaleSelected &&
    ((settings.speechPitch && settings.speechPitch >= 1.08) ||
      (settings.voiceURI &&
        (settings.voiceURI.toLowerCase().includes('kyoko') ||
          settings.voiceURI.toLowerCase().includes('female'))));

  const isStandardSelected = !isMaleSelected && !isFemaleSelected;

  const handleToggleVoice = () => {
    const nextState = !isEnabled;
    const updated: VoiceSettings = { ...settings, enabled: nextState };
    onUpdateSettings(updated);

    if (nextState) {
      audioEngine.speak('音声読み上げをオンにしました', { ...updated, enabled: true });
    }
  };

  const handleSelectStandardTone = () => {
    const updated: VoiceSettings = {
      ...settings,
      voiceCharacter: 'natural',
      voiceURI: '',
      speechPitch: 1.0,
      speechRate: 1.05,
      enabled: true,
    };
    onUpdateSettings(updated);
    audioEngine.speak('標準音声に設定しました。１、２、３、スタート！', updated, true);
  };

  const handleSelectMaleTone = () => {
    const maleVoice = audioEngine.findMaleJapaneseVoice(availableVoices);
    const updated: VoiceSettings = {
      ...settings,
      voiceCharacter: 'strict',
      voiceURI: maleVoice ? maleVoice.voiceURI : '',
      speechPitch: 0.70,
      speechRate: 1.05,
      enabled: true,
    };
    onUpdateSettings(updated);
    audioEngine.speak('男性の低音ボイスに設定しました。１、２、３、スタート！', updated, true);
  };

  const handleSelectFemaleTone = () => {
    const femaleVoice = audioEngine.findFemaleJapaneseVoice(availableVoices);
    const updated: VoiceSettings = {
      ...settings,
      voiceCharacter: 'natural',
      voiceURI: femaleVoice ? femaleVoice.voiceURI : '',
      speechPitch: 1.10,
      speechRate: 1.05,
      enabled: true,
    };
    onUpdateSettings(updated);
    audioEngine.speak('女性のクリアボイスに設定しました。１、２、３、スタート！', updated, true);
  };

  const handleTestCurrentVoice = () => {
    setIsPlayingTest(true);
    audioEngine.playCountdownTone(true, settings.soundVolume);
    audioEngine.speak(
      '単発タイマーの音声テストです。３、２、１、スタート！半分経過、残り10秒。お疲れ様でした！',
      { ...settings, enabled: true },
      true,
      () => {
        setIsPlayingTest(false);
      }
    );
    setTimeout(() => setIsPlayingTest(false), 4500);
  };

  const japaneseVoices = availableVoices.filter(
    (v) => v.lang.startsWith('ja') || v.lang.includes('JP')
  );
  const displayedVoices = showAllVoices ? availableVoices : japaneseVoices;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>単発タイマー 音声設定</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                読み上げのON/OFFや声質・速度の調整
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* 1. Voice Master ON / OFF Toggle Banner */}
          <div
            onClick={handleToggleVoice}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
              isEnabled
                ? 'bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-900 border-emerald-500/40 shadow-lg shadow-emerald-950/20'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${
                  isEnabled
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {isEnabled ? (
                  <Volume2 className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    音声読み上げガイダンス
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {isEnabled ? 'ON (有効)' : 'OFF (消音)'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isEnabled
                    ? 'カウントダウン・開始・半分経過・回数を声で読み上げます'
                    : '声の読み上げを停止し、静かにタイマーを実行します'}
                </p>
              </div>
            </div>

            {/* Switch UI element */}
            <div
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                isEnabled ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
                  isEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </div>
          </div>

          {/* 2. Simple Voice Tone Selector (Standard, Male, Female) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>声の種類（トーン）</span>
              </label>
              <span className="text-[10px] text-slate-400">タップですぐ試聴</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleSelectStandardTone}
                className={`p-3 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                  isStandardSelected
                    ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-md ring-1 ring-emerald-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-base mb-1">🌟</div>
                <div className="text-xs font-bold text-white">標準音声</div>
                <div className="text-[10px] text-slate-400 mt-0.5">クリア・標準</div>
                {isStandardSelected && (
                  <div className="mt-1.5 flex justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={handleSelectMaleTone}
                className={`p-3 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                  isMaleSelected
                    ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-md ring-1 ring-cyan-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-base mb-1">👨</div>
                <div className="text-xs font-bold text-white">男性声</div>
                <div className="text-[10px] text-slate-400 mt-0.5">低音・力強い</div>
                {isMaleSelected && (
                  <div className="mt-1.5 flex justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={handleSelectFemaleTone}
                className={`p-3 rounded-2xl text-center border transition-all active:scale-[0.98] ${
                  isFemaleSelected
                    ? 'bg-pink-500/20 border-pink-500 text-white shadow-md ring-1 ring-pink-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-base mb-1">👩</div>
                <div className="text-xs font-bold text-white">女性声</div>
                <div className="text-[10px] text-slate-400 mt-0.5">高音・明るい</div>
                {isFemaleSelected && (
                  <div className="mt-1.5 flex justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* 3. Device Voice Engine Selector */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 block">
                端末の音声エンジン (詳細指定)
              </label>
              <label className="flex items-center gap-1.5 text-[10px] text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAllVoices}
                  onChange={(e) => setShowAllVoices(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-emerald-500"
                />
                <span>多言語・英語も表示</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={settings.voiceURI}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    voiceURI: e.target.value,
                  })
                }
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
                onClick={() =>
                  audioEngine.speak('音声のテストです。１、２、３、スタート！', {
                    ...settings,
                    enabled: true,
                  })
                }
                className="h-10 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform shrink-0 border border-slate-700"
                title="選択中の音声を試聴"
              >
                <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                <span>試聴</span>
              </button>
            </div>
          </div>

          {/* 4. Voice Guidance Volume & Boost (Spotify/Apple Music 対応) */}
          <div className="bg-slate-950/80 rounded-2xl border border-emerald-500/30 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">音声ガイド音量</span>
                <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-500/30">
                  {Math.round((settings.speechVolume ?? 1.2) * 100)}%
                </span>
                {(settings.speechVolume ?? 1.2) >= 1.2 && (
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold">
                    音楽時推奨
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1">
              {[
                { v: 0.5, label: '50%' },
                { v: 0.8, label: '80%' },
                { v: 1.0, label: '100%' },
                { v: 1.2, label: '120%推' },
                { v: 1.5, label: '150%大' },
                { v: 2.0, label: '200%特' },
              ].map((chip) => (
                <button
                  key={chip.v}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, speechVolume: chip.v });
                    audioEngine.setMasterVoiceVolume(chip.v);
                  }}
                  className={`py-1 rounded-xl text-[10px] font-bold transition-all ${
                    Math.abs((settings.speechVolume ?? 1.2) - chip.v) < 0.03
                      ? 'bg-emerald-500 text-slate-950 font-black'
                      : 'bg-slate-900 text-slate-300 border border-slate-800'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <input
              type="range"
              min="0.20"
              max="2.00"
              step="0.05"
              value={settings.speechVolume ?? 1.2}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateSettings({ ...settings, speechVolume: val });
                audioEngine.setMasterVoiceVolume(val);
              }}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono">
              <span>20% (小)</span>
              <span>100% (標準)</span>
              <span className="text-emerald-400 font-bold">120%〜150% (Spotify等音楽時推奨)</span>
              <span>200% (特大)</span>
            </div>
          </div>

          {/* 5. Speed & Pitch Adjustments */}
          <div className="bg-slate-950/60 rounded-2xl border border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>速度・ピッチの微調整</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Speech Rate Slider */}
              <div className="space-y-1 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <div className="flex justify-between">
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
                  value={settings.speechRate ?? 1.05}
                  onChange={(e) => onUpdateSettings({ ...settings, speechRate: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>0.70x ゆっくり</span>
                  <span>1.05x 標準(推奨)</span>
                  <span>1.50x 速い</span>
                </div>
              </div>

              {/* Speech Pitch Slider */}
              <div className="space-y-1 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">声の高さ (ピッチ)</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {settings.speechPitch ?? 1.0}x
                  </span>
                </div>
                <input
                  type="range"
                  min="0.50"
                  max="1.50"
                  step="0.05"
                  value={settings.speechPitch ?? 1.0}
                  onChange={(e) => onUpdateSettings({ ...settings, speechPitch: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>0.50x 低音</span>
                  <span>1.00x 標準</span>
                  <span>1.50x 高音</span>
                </div>
              </div>
            </div>

            {/* Sound effects toggle */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-300">カウントダウン開始音・完了チャイム (効果音)</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.soundEffects !== false}
                  onChange={(e) => onUpdateSettings({ ...settings, soundEffects: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
              </label>
            </div>
          </div>

          {/* 5. Built-in Workout BGM (Simple ON/OFF) */}
          <div className="bg-slate-950/60 rounded-2xl border border-slate-800 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>内蔵ワークアウトBGM</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const isCurrentlyOn = settings.bgmMode && settings.bgmMode !== 'off';
                  const nextMode = isCurrentlyOn ? 'off' : 'rhythmic';
                  onUpdateSettings({ ...settings, bgmMode: nextMode, bgmConstantVolume: true });
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all border ${
                  settings.bgmMode && settings.bgmMode !== 'off'
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                {settings.bgmMode && settings.bgmMode !== 'off' ? 'BGM ON' : 'BGM OFF'}
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
              {settings.bgmMode && settings.bgmMode !== 'off'
                ? '内蔵BGMを一定音量で自動再生します。カウント時や準備時間も音量は一定です。'
                : 'BGMオフ：SpotifyやApple Music等の外部音楽を停止させず、一定音量でそのまま流します。'}
            </div>

            {settings.bgmMode && settings.bgmMode !== 'off' && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>内蔵BGM音量（一定維持）</span>
                  <span className="font-mono text-indigo-300 font-bold">
                    {Math.round((settings.bgmVolume ?? 0.25) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.50"
                  step="0.05"
                  value={settings.bgmVolume ?? 0.25}
                  onChange={(e) => onUpdateSettings({ ...settings, bgmVolume: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/95 flex items-center gap-2">
          <button
            type="button"
            onClick={handleTestCurrentVoice}
            disabled={isPlayingTest}
            className="flex-1 h-11 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 active:scale-95 transition-all shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
            <span>{isPlayingTest ? '再生中...' : 'テスト試聴'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-11 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition-all shadow-md shadow-emerald-500/20"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>完了</span>
          </button>
        </div>
      </div>
    </div>
  );
};
