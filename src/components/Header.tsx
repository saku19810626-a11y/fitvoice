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
      className="sticky top-0 z-30 bg-slate-950 border-b border-slate-800/80 px-3 sm:px-4 pb-2.5 flex items-center justify-between transition-all"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 10px)',
        paddingBottom: '10px',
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

      {/* Zone 2: Actions（押しやすい大きさのボタンだけに整理） */}
      <div className="flex items-center gap-2">
        {/* Offline connectivity indicator */}
        {isOffline && (
          <span className="text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-1.5 rounded-lg flex items-center gap-1">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>オフライン</span>
          </span>
        )}

        {/* Share to Phone Modal Button */}
        <button
          onClick={onOpenSharePhone}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          aria-label="スマホで開く"
        >
          <Smartphone className="w-5 h-5 text-emerald-400" />
        </button>

        {/* Voice On/Off Toggle Button */}
        <button
          onClick={toggleVoice}
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
            voiceSettings.enabled
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/25'
              : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
          }`}
          aria-label={voiceSettings.enabled ? '音声ガイド ON' : '音声ガイド OFF'}
        >
          {voiceSettings.enabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};
