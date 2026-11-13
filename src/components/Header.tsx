import React from 'react';
import { Volume2, VolumeX, Sparkles, Smartphone, WifiOff, Download, Sliders } from 'lucide-react';
import { VoiceSettings } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HeaderProps {
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (settings: VoiceSettings) => void;
  onOpenQuickTimer: () => void;
  onOpenSharePhone: () => void;
  onOpenSmartphoneVoiceGuide?: () => void;
  onOpenVolumeModal?: () => void;
  isCloudConnected?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  voiceSettings,
  onUpdateVoiceSettings,
  onOpenQuickTimer,
  onOpenSharePhone,
  onOpenSmartphoneVoiceGuide,
  onOpenVolumeModal,
  isCloudConnected = true,
}) => {
  const { isOffline, isInstallable, install } = usePWAInstall();

  const toggleVoice = () => {
    const nextEnabled = !voiceSettings.enabled;
    const updated = { ...voiceSettings, enabled: nextEnabled };
    onUpdateVoiceSettings(updated);
    if (nextEnabled) {
      audioEngine.unlockAudio();
      audioEngine.playTone(880, 100, 'triangle', 0.4);
      audioEngine.speak('音声ガイドをオンにしました', updated);
    } else {
      audioEngine.stopSpeaking();
      audioEngine.stopAllVoiceClips();
      audioEngine.playTone(440, 70, 'triangle', 0.25);
    }
  };

  return (
    <header
      className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-4 pb-2.5 flex items-center justify-between transition-all"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 14px)',
      }}
    >
      {/* Zone 1: Brand title & FV Emblem */}
      <div className="flex items-center gap-2">
        {/* FV Athletic Monogram Logo */}
        <div className="relative flex items-center justify-center group cursor-pointer select-none shrink-0">
          {/* Subtle Ambient Backlight Glow */}
          <div className="absolute -inset-0.5 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl blur-[3px] opacity-35 group-hover:opacity-70 transition duration-300" />

          {/* Logo Badge Container */}
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 border border-emerald-400/50 flex items-center justify-center shadow-md shadow-emerald-950/60 overflow-hidden">
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 sm:w-7 sm:h-7 transform group-hover:scale-105 transition-transform duration-200"
              aria-label="FITVOICE FV Logo"
            >
              <defs>
                <filter id="fvShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="#000000" floodOpacity="0.7" />
                </filter>
              </defs>
              <g filter="url(#fvShadow)" transform="skewX(-7) translate(2, 0)">
                <path d="M7 7.5V28.5" stroke="#ffffff" strokeWidth="4.0" strokeLinecap="round" />
                <path d="M7 8H15.5" stroke="#ffffff" strokeWidth="4.0" strokeLinecap="round" />
                <path d="M7 16.5H13.5" stroke="#ffffff" strokeWidth="4.0" strokeLinecap="round" />
                <path d="M20 7.5L25 28.5L30 7.5" stroke="#ffffff" strokeWidth="4.0" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="16" cy="16.5" r="1.3" fill="#34d399" />
              </g>
            </svg>
          </div>
        </div>

        {/* Brand Text Typography */}
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] sm:text-[15px] font-black tracking-tight text-white leading-none">
              FIT<span className="text-emerald-400">VOICE</span>
            </span>
            <span className="text-[9px] font-mono font-bold text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/25 px-1 py-0.2 rounded leading-tight">
              v3.6
            </span>
          </div>
          <span className="hidden sm:inline text-[9px] text-slate-400 font-medium leading-none mt-1">
            トレーニングタイマー
          </span>
        </div>
      </div>

      {/* Zone 2: Actions */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Offline connectivity indicator */}
        {isOffline && (
          <span
            className="text-[10px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-1.5 py-1 rounded-lg flex items-center gap-1 animate-pulse"
            title="インターネット未接続ですが、タイマー・音声・全機能がオフラインで動作中です"
          >
            <WifiOff className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">オフライン</span>
          </span>
        )}

        {/* Quick Timer Button */}
        <button
          onClick={onOpenQuickTimer}
          className="text-xs font-semibold px-2 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap active:scale-95 border border-slate-700/80"
          title="単発タイマー・回数読み上げ"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] sm:text-xs">今すぐ計測</span>
        </button>

        {/* Voice Guide Button */}
        {onOpenSmartphoneVoiceGuide && (
          <button
            onClick={onOpenSmartphoneVoiceGuide}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors flex items-center gap-1 text-xs active:scale-95"
            title="スマホでの音声ガイダンス・テスト"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline text-[11px]">音声ガイド</span>
          </button>
        )}

        {/* Share to Phone Modal Button */}
        <button
          onClick={onOpenSharePhone}
          className="p-1.5 sm:px-2 sm:py-1.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-750 transition-colors flex items-center gap-1 text-xs active:scale-95"
          title="スマホアプリ化・共有"
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden md:inline text-[11px]">スマホ</span>
        </button>

        {/* Music & Voice Volume Balance Modal Button (Spotify/Apple Music 対応) */}
        {onOpenVolumeModal && (
          <button
            onClick={onOpenVolumeModal}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700/80 transition-colors flex items-center gap-1 text-xs active:scale-95"
            title="スマートフォン音楽・音声ガイドの音量バランス調整 (Spotify/Apple Music対応)"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-[10px] sm:text-[11px] font-bold text-emerald-300">
              {Math.round((voiceSettings.speechVolume ?? 1.2) * 100)}%
            </span>
            <span className="hidden lg:inline text-[10px] text-slate-300 font-medium">音量</span>
          </button>
        )}

        {/* Voice On/Off Toggle Button */}
        <button
          onClick={toggleVoice}
          className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl transition-colors min-h-[34px] min-w-[34px] sm:min-h-[38px] flex items-center justify-center gap-1 active:scale-95 ${
            voiceSettings.enabled
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
              : 'bg-slate-850 text-slate-400 border border-slate-750 hover:bg-slate-800'
          }`}
          title={voiceSettings.enabled ? `音声読み上げ ON (音量${Math.round((voiceSettings.speechVolume ?? 1.2) * 100)}%)` : '音声読み上げ OFF'}
          aria-label="音声切り替え"
        >
          {voiceSettings.enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
      </div>
    </header>
  );
};
