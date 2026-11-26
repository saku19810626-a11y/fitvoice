import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Sliders,
  Music,
  Check,
  Smartphone,
  Sparkles,
  Play,
  Square,
  Headphones,
  Info,
  Gauge,
  CheckCircle2,
} from 'lucide-react';
import { VoiceSettings, BgmMode } from '../../types';
import { audioEngine } from '../../utils/audioEngine';
import { StorageService } from '../../utils/storage';

interface MusicVolumeBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (settings: VoiceSettings) => void;
}

export const MusicVolumeBalanceModal: React.FC<MusicVolumeBalanceModalProps> = ({
  isOpen,
  onClose,
  voiceSettings,
  onUpdateVoiceSettings,
}) => {
  const [localSettings, setLocalSettings] = useState<VoiceSettings>(voiceSettings);
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [isPlayingBgmTest, setIsPlayingBgmTest] = useState(false);

  useEffect(() => {
    setLocalSettings(voiceSettings);
  }, [voiceSettings]);

  if (!isOpen) return null;

  const currentVoiceVol = localSettings.speechVolume ?? 1.2;
  const currentSoundVol = localSettings.soundVolume ?? 0.8;
  const currentBgmVol = localSettings.bgmVolume ?? 0.25;
  const isConstantVol = localSettings.bgmConstantVolume !== false && !localSettings.musicDuckingEnabled;
  const duckRatio = localSettings.duckingAmount ?? 0.28;

  const updateSetting = (patch: Partial<VoiceSettings>) => {
    const updated = { ...localSettings, ...patch };
    setLocalSettings(updated);
    onUpdateVoiceSettings(updated);
    StorageService.saveVoiceSettings(updated);
  };

  const handleVoiceVolumeChange = (vol: number) => {
    const safe = Math.max(0.2, Math.min(2.0, Math.round(vol * 100) / 100));
    updateSetting({ speechVolume: safe });
    audioEngine.setMasterVoiceVolume(safe);
  };

  const handleSoundVolumeChange = (vol: number) => {
    const safe = Math.max(0.0, Math.min(1.0, Math.round(vol * 100) / 100));
    updateSetting({ soundVolume: safe, soundEffects: safe > 0.05 });
    audioEngine.setMasterSfxVolume(safe);
  };

  const handleBgmVolumeChange = (vol: number) => {
    const safe = Math.max(0.05, Math.min(0.6, Math.round(vol * 100) / 100));
    updateSetting({ bgmVolume: safe });
    audioEngine.setBgmVolume(safe);
  };

  const handleTestVoice = () => {
    setIsPlayingTest(true);
    audioEngine.unlockAudio(localSettings.iosAudioSessionMode || 'ambient');
    audioEngine.testVoiceVolume(currentVoiceVol, { ...localSettings, enabled: true });
    setTimeout(() => setIsPlayingTest(false), 4500);
  };

  const handleTestChime = () => {
    audioEngine.unlockAudio(localSettings.iosAudioSessionMode || 'ambient');
    audioEngine.playCountdownTone(true, currentSoundVol, 0);
  };

  const handleToggleBgmTest = () => {
    if (isPlayingBgmTest) {
      audioEngine.stopBgm();
      setIsPlayingBgmTest(false);
    } else {
      audioEngine.unlockAudio(localSettings.iosAudioSessionMode || 'ambient');
      audioEngine.startBgm(localSettings.bgmMode || 'rhythmic', currentBgmVol);
      setIsPlayingBgmTest(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Sliders className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>音楽 ＆ 音声ガイド音量バランス調整</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  {Math.round(currentVoiceVol * 100)}%
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">
                SpotifyやApple Music等の音楽再生に合わせた音量設定
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 active:scale-95 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Smartphone How-to-adjust guide card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-cyan-950/40 border border-emerald-500/30 text-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>📱 スマートフォンでの音量調整のコツ</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              スマートフォンの<strong className="text-white">本体側面ボタン</strong>で全体の音量を設定し、この画面で<strong className="text-emerald-300">「音楽」と「音声ガイド」のバランス</strong>を調整します。
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] text-slate-300 font-medium">
              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                <div className="text-cyan-400 font-bold mb-0.5">① スマホ本体ボタン</div>
                <div>Spotify / Apple Musicがお好みの音量になるよう調整</div>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                <div className="text-emerald-400 font-bold mb-0.5">② アプリ音声音量</div>
                <div>音楽にかき消されないよう120%〜150%（推奨）に設定</div>
              </div>
            </div>
          </div>

          {/* Section 1: Voice Guidance Volume & Booster (20% - 200%) */}
          <div className="bg-slate-950/80 rounded-2xl p-4 border border-emerald-500/30 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>音声ガイド音量</span>
                    <span className="text-[11px] font-mono font-black text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-500/40">
                      {Math.round(currentVoiceVol * 100)}%
                    </span>
                    {currentVoiceVol >= 1.5 ? (
                      <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-bold border border-amber-500/30">
                        特大ブースト
                      </span>
                    ) : currentVoiceVol >= 1.2 ? (
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold border border-emerald-500/30">
                        音楽時推奨
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    種目名・カウント・アナウンスの音量（最大200%ブースト）
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleTestVoice}
                disabled={isPlayingTest}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                title="現在の音量で試聴"
              >
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isPlayingTest ? '試聴中...' : '試聴'}</span>
              </button>
            </div>

            {/* Quick preset chips */}
            <div className="space-y-1">
              <div className="text-[10px] text-slate-400 font-semibold">ワンタップ音量プリセット:</div>
              <div className="grid grid-cols-6 gap-1.5">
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
                    onClick={() => handleVoiceVolumeChange(chip.v)}
                    className={`py-1.5 rounded-xl text-[11px] font-bold transition-all active:scale-95 ${
                      Math.abs(currentVoiceVol - chip.v) < 0.03
                        ? 'bg-emerald-500 text-slate-950 shadow-md font-black ring-2 ring-emerald-400'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fine adjust Slider & Buttons */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleVoiceVolumeChange(currentVoiceVol - 0.1)}
                  className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold active:scale-95"
                  title="10%下げる"
                >
                  -10%
                </button>
                <input
                  type="range"
                  min="0.20"
                  max="2.00"
                  step="0.05"
                  value={currentVoiceVol}
                  onChange={(e) => handleVoiceVolumeChange(parseFloat(e.target.value))}
                  className="flex-1 accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => handleVoiceVolumeChange(currentVoiceVol + 0.1)}
                  className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-emerald-300 text-xs font-bold active:scale-95"
                  title="10%上げる"
                >
                  +10%
                </button>
              </div>
              <div className="flex justify-between text-[9px] text-slate-500 font-mono px-1">
                <span>20% (控えめ)</span>
                <span>100% (標準)</span>
                <span className="text-emerald-400 font-bold">120%〜150% (音楽時推奨)</span>
                <span>200% (特大)</span>
              </div>
            </div>
          </div>

          {/* Section 2: Sound Effect / Chime Volume (0% - 100%) */}
          <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>効果音・カウント電子音の音量</span>
                    <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2 py-0.5 rounded-md border border-cyan-500/30">
                      {Math.round(currentSoundVol * 100)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    ピピッという合図やセット完了チャイムの大きさ
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleTestChime}
                className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-1 transition-all active:scale-95"
                title="効果音を試聴"
              >
                <Music className="w-3.5 h-3.5" />
                <span>鳴らす</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[
                { v: 0.0, label: 'OFF' },
                { v: 0.3, label: '30%' },
                { v: 0.5, label: '50%' },
                { v: 0.8, label: '80%推' },
                { v: 1.0, label: '100%' },
              ].map((chip) => (
                <button
                  key={chip.v}
                  type="button"
                  onClick={() => handleSoundVolumeChange(chip.v)}
                  className={`py-1.5 rounded-xl text-[11px] font-bold transition-all active:scale-95 ${
                    Math.abs(currentSoundVol - chip.v) < 0.05
                      ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <input
              type="range"
              min="0.00"
              max="1.00"
              step="0.05"
              value={currentSoundVol}
              onChange={(e) => handleSoundVolumeChange(parseFloat(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Section 3: Music Playback Mode (Zero-Ducking Constant Volume vs Ducking) */}
          <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  Spotify・音楽再生時の動作設定
                </div>
                <div className="text-[10px] text-slate-400">
                  外部音楽を流している時の音量変動コントロール
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {/* Option A: Constant Volume (Recommended) */}
              <button
                type="button"
                onClick={() =>
                  updateSetting({
                    bgmConstantVolume: true,
                    musicDuckingEnabled: false,
                  })
                }
                className={`w-full p-3 rounded-2xl text-left border transition-all active:scale-[0.98] ${
                  isConstantVol
                    ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/40'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-750 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>完全一定音量で維持（ダッキング防止・推奨）</span>
                  </span>
                  {isConstantVol && (
                    <span className="text-[9px] bg-emerald-500/30 text-emerald-300 font-bold px-2 py-0.5 rounded-md">
                      選択中
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed pl-6">
                  カウント時や音声ガイド時も含め、音楽の音量が一切下がりません。音楽が途切れず一定のリズムで流れ続けます。
                </p>
              </button>

              {/* Option B: Voice Ducking */}
              <button
                type="button"
                onClick={() =>
                  updateSetting({
                    bgmConstantVolume: false,
                    musicDuckingEnabled: true,
                  })
                }
                className={`w-full p-3 rounded-2xl text-left border transition-all active:scale-[0.98] ${
                  !isConstantVol
                    ? 'bg-indigo-500/15 border-indigo-500 text-white shadow-sm ring-1 ring-indigo-500/40'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-750 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>音声発声時に音楽を一時的に下げる（ダッキング）</span>
                  </span>
                  {!isConstantVol && (
                    <span className="text-[9px] bg-indigo-500/30 text-indigo-300 font-bold px-2 py-0.5 rounded-md">
                      選択中
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pl-6">
                  アナウンスが流れる瞬間だけ音楽の音量を自動で小さくし、声を聞き取りやすくします。
                </p>
              </button>
            </div>

            {/* If ducking enabled, slider for duck ratio */}
            {!isConstantVol && (
              <div className="p-3 bg-slate-900/90 rounded-xl border border-indigo-500/30 space-y-2 mt-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">発声時の音楽減音レベル</span>
                  <span className="font-mono text-indigo-300 font-bold">
                    {Math.round(duckRatio * 100)}% (通常時の{Math.round(duckRatio * 100)}%に低減)
                  </span>
                </div>
                <input
                  type="range"
                  min="0.15"
                  max="0.50"
                  step="0.05"
                  value={duckRatio}
                  onChange={(e) => updateSetting({ duckingAmount: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>15% (かなり小さく)</span>
                  <span>28% (標準)</span>
                  <span>50% (少し下げる)</span>
                </div>
              </div>
            )}

            {/* iOS Music Coexistence vs Silent-Bypass Mode */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-bold text-white flex items-center justify-between">
                <span>iPhone・スマホ出力チャンネル</span>
                <span className="text-[10px] text-emerald-400 font-normal">Bluetoothなしでも音楽同時OK</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateSetting({ iosAudioSessionMode: 'ambient', audioSessionPreferenceExplicit: true });
                    audioEngine.unlockAudio('ambient');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all active:scale-[0.98] ${
                    (localSettings.iosAudioSessionMode || 'ambient') === 'ambient'
                      ? 'bg-emerald-500/20 border-emerald-500 text-white ring-1 ring-emerald-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-bold text-white">音楽同時再生（標準）</div>
                  <div className="text-[9px] text-slate-300 mt-0.5">Spotify等を止めない（消音OFFで本体鳴る）</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateSetting({ iosAudioSessionMode: 'playback', audioSessionPreferenceExplicit: true });
                    audioEngine.unlockAudio('playback');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all active:scale-[0.98] ${
                    localSettings.iosAudioSessionMode === 'playback'
                      ? 'bg-amber-500/20 border-amber-500 text-white ring-1 ring-amber-500/40'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-bold text-white">消音貫通（アプリ単独）</div>
                  <div className="text-[9px] text-slate-300 mt-0.5">消音でも本体鳴る（外部音楽は停止）</div>
                </button>
              </div>
            </div>
          </div>

          {/* Section 4: Built-in Workout BGM Volume (Internal BGM) */}
          <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>内蔵ワークアウトBGM</span>
                    <span className="text-[11px] font-mono font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-md border border-purple-500/30">
                      {Math.round(currentBgmVol * 100)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    アプリ内蔵BGM（Spotify等を使用しない方向け）
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleBgmTest}
                className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1 transition-all active:scale-95 ${
                  isPlayingBgmTest
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                    : 'bg-purple-500/20 border-purple-500/40 text-purple-300 hover:bg-purple-500/30'
                }`}
              >
                {isPlayingBgmTest ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>停止</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>再生</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[
                { m: 'off', label: 'OFF' },
                { m: 'lofi', label: 'ローファイ' },
                { m: 'rhythmic', label: 'リズム' },
                { m: 'electronic', label: 'EDM' },
                { m: 'ambient', label: '穏やか' },
              ].map((item) => (
                <button
                  key={item.m}
                  type="button"
                  onClick={() => {
                    updateSetting({ bgmMode: item.m as BgmMode });
                    if (item.m === 'off') {
                      audioEngine.stopBgm();
                      setIsPlayingBgmTest(false);
                    } else if (isPlayingBgmTest) {
                      audioEngine.startBgm(item.m as BgmMode, currentBgmVol);
                    }
                  }}
                  className={`py-1.5 rounded-xl text-[10px] font-bold transition-all active:scale-95 ${
                    (localSettings.bgmMode || 'off') === item.m
                      ? 'bg-purple-500 text-white shadow-md font-black'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {(localSettings.bgmMode && localSettings.bgmMode !== 'off') && (
              <div className="space-y-1 pt-1">
                <input
                  type="range"
                  min="0.05"
                  max="0.50"
                  step="0.05"
                  value={currentBgmVol}
                  onChange={(e) => handleBgmVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>5% (極小)</span>
                  <span>25% (標準)</span>
                  <span>50% (大きめ)</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer with Live Audible Test Button */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/95 flex flex-col sm:flex-row items-center gap-2">
          <button
            type="button"
            onClick={handleTestVoice}
            disabled={isPlayingTest}
            className="w-full sm:flex-1 h-11 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 active:scale-98 transition-transform shadow-lg shadow-emerald-500/20"
          >
            <Volume2 className="w-4 h-4" />
            <span>🔊 音楽を流しながら試聴テスト</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 h-11 rounded-2xl bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs flex items-center justify-center active:scale-98 transition-colors"
          >
            設定完了
          </button>
        </div>
      </div>
    </div>
  );
};
