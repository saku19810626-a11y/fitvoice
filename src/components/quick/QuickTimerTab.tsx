import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Minus,
  Timer,
  Hash,
  ArrowRightLeft,
  Volume2,
  VolumeX,
  Sliders,
  Check,
  Clock,
  Layers,
  Gauge,
  Smartphone,
  Sparkles,
  ChevronRight,
  Music,
} from 'lucide-react';
import { VoiceSettings, SideType } from '../../types';
import {
  audioEngine,
  getCharacterPhrase,
  getCountdownPhrase,
} from '../../utils/audioEngine';
import { StorageService } from '../../utils/storage';
import { TimePickerModal } from '../common/TimePickerModal';
import { RepsPickerModal } from '../common/RepsPickerModal';
import { QuickTimerVoiceModal } from './QuickTimerVoiceModal';
import { MusicVolumeBalanceModal } from '../common/MusicVolumeBalanceModal';

interface QuickTimerTabProps {
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings?: (settings: VoiceSettings) => void;
  onOpenSmartphoneVoiceGuide?: () => void;
}

export const QuickTimerTab: React.FC<QuickTimerTabProps> = ({
  voiceSettings,
  onUpdateVoiceSettings,
  onOpenSmartphoneVoiceGuide,
}) => {
  const [subMode, setSubMode] = useState<'time' | 'reps'>('time');
  const [localVoiceSettings, setLocalVoiceSettings] = useState<VoiceSettings>(voiceSettings);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isVolumeBalanceModalOpen, setIsVolumeBalanceModalOpen] = useState(false);

  useEffect(() => {
    setLocalVoiceSettings(voiceSettings);
  }, [voiceSettings]);

  const updateVoiceSettings = (patch: Partial<VoiceSettings>) => {
    const updated = { ...localVoiceSettings, ...patch };
    setLocalVoiceSettings(updated);
    if (onUpdateVoiceSettings) {
      onUpdateVoiceSettings(updated);
    }
    StorageService.saveVoiceSettings(updated);
  };

  // --- Time Mode State ---
  const [targetSeconds, setTargetSeconds] = useState(30);
  const [remainingSeconds, setRemainingSeconds] = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerPhase, setTimerPhase] = useState<'idle' | 'prep' | 'active'>('idle');
  const [prepSeconds, setPrepSeconds] = useState(voiceSettings.prepCountdownSeconds ?? 5);
  const [setsCount, setSetsCount] = useState(1);
  const [currentSet, setCurrentSet] = useState(1);
  const [sideType, setSideType] = useState<SideType>('none');
  const [sideSwitchSeconds, setSideSwitchSeconds] = useState(voiceSettings.defaultSideSwitchSeconds || 5);
  const [currentSide, setCurrentSide] = useState<'first' | 'second'>('first');
  const [isResting, setIsResting] = useState(false);
  const [restSeconds, setRestSeconds] = useState(10);

  const timerRef = useRef<number | null>(null);
  const announcedRefs = useRef<Set<string>>(new Set());
  const isAnnouncingPrepRef = useRef<boolean>(false);

  // Picker modals
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [pickerField, setPickerField] = useState<'target' | 'rest'>('target');
  const [repsPickerOpen, setRepsPickerOpen] = useState(false);

  // --- Reps Mode State ---
  const [targetReps, setTargetReps] = useState(10);
  const [currentReps, setCurrentReps] = useState(0);
  const [isAutoPacing, setIsAutoPacing] = useState(false);
  const [paceSeconds, setPaceSeconds] = useState(3.0);
  const pacerRef = useRef<number | null>(null);

  // Keep screen awake & keep audio session alive in background
  useEffect(() => {
    if (isTimerRunning || isAutoPacing) {
      if (localVoiceSettings.keepScreenAwake) audioEngine.enableWakeLock();
      audioEngine.configureAudioSession(localVoiceSettings.iosAudioSessionMode || 'playback');
      audioEngine.ensureAmbientCarrier();
      audioEngine.setConstantVolumeMode(true);
      if (localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off') {
        audioEngine.startBackgroundAudioSession('FITVOICE クイックタイマー', 'クイックトレーニング');
        audioEngine.startBgm(localVoiceSettings.bgmMode, localVoiceSettings.bgmVolume ?? 0.25);
      } else if (audioEngine.isBgmPlaying()) {
        audioEngine.stopBgm();
      }
    } else {
      audioEngine.releaseWakeLock();
      if (localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off') {
        audioEngine.stopBackgroundAudioSession();
      }
    }

    return () => {
      audioEngine.releaseWakeLock();
      if (localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off') {
        audioEngine.stopBackgroundAudioSession();
      }
    };
  }, [isTimerRunning, isAutoPacing, localVoiceSettings.keepScreenAwake, localVoiceSettings.bgmMode, localVoiceSettings.bgmVolume]);

  // ==========================================
  // Time Mode Logic
  // ==========================================
  const startTimer = () => {
    audioEngine.unlockAudio(localVoiceSettings.iosAudioSessionMode || 'playback');
    // If resuming from pause:
    if (timerPhase !== 'idle' && !isTimerRunning) {
      setIsTimerRunning(true);
      if (localVoiceSettings.guidanceAudioMode !== 'music_priority') {
        audioEngine.speak('再開', localVoiceSettings);
      } else {
        audioEngine.playTone(587.33, 100, 'triangle', localVoiceSettings.soundVolume * 0.4);
      }
      return;
    }

    // Fresh start:
    setIsTimerRunning(true);
    announcedRefs.current.clear();
    if (localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off') {
      audioEngine.startBgm(localVoiceSettings.bgmMode, localVoiceSettings.bgmVolume ?? 0.25);
    }

    if (prepSeconds > 0) {
      setTimerPhase('prep');
      if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
        setRemainingSeconds(prepSeconds);
        isAnnouncingPrepRef.current = false;
      } else {
        const setNotice = setsCount > 1 ? `第${currentSet}セット` : '';
        const prepCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'prep', {
          itemName: 'キープタイマー',
          setNotice,
          detail: `${targetSeconds}秒`,
        });
        const speechSec = audioEngine.estimateSpeechDurationSeconds(prepCall, localVoiceSettings);
        const minPrepSec = Math.ceil(speechSec) + 2;
        const effectivePrep = Math.max(prepSeconds, minPrepSec);
        setRemainingSeconds(effectivePrep);

        isAnnouncingPrepRef.current = true;
        const safetyTimer = setTimeout(() => {
          isAnnouncingPrepRef.current = false;
        }, (Math.ceil(speechSec) + 3) * 1000);

        audioEngine.speak(prepCall, localVoiceSettings, true, () => {
          clearTimeout(safetyTimer);
          isAnnouncingPrepRef.current = false;
        });
      }
    } else {
      setTimerPhase('active');
      setRemainingSeconds(targetSeconds);
      if (localVoiceSettings.soundEffects !== false) {
        audioEngine.playCountdownTone(true, localVoiceSettings.soundVolume, 0);
      }
      if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
        // Tone only
      } else {
        const startCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'start');
        audioEngine.speak(startCall, localVoiceSettings, true);
      }
    }
  };

  const skipPrep = () => {
    if (timerPhase !== 'prep') return;
    audioEngine.playCountdownTone(true, localVoiceSettings.soundVolume, 0);
    if (localVoiceSettings.guidanceAudioMode === 'chime_only') {
      // tone only
    } else {
      const startCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'start');
      audioEngine.speak(startCall, localVoiceSettings, true);
    }
    setTimerPhase('active');
    setRemainingSeconds(targetSeconds);
    announcedRefs.current.clear();
  };

  const pauseTimer = () => {
    audioEngine.unlockAudio(localVoiceSettings.iosAudioSessionMode || 'playback');
    setIsTimerRunning(false);
    audioEngine.stopBgm();
    if (localVoiceSettings.guidanceAudioMode === 'chime_only') {
      audioEngine.playTone(440, 100, 'triangle', localVoiceSettings.soundVolume * 0.4);
    } else {
      audioEngine.speak('一時停止', localVoiceSettings);
    }
  };

  const resetTimer = (newSec?: number) => {
    setIsTimerRunning(false);
    audioEngine.stopBgm();
    setTimerPhase('idle');
    setIsResting(false);
    const s = newSec !== undefined ? newSec : targetSeconds;
    setTargetSeconds(s);
    setRemainingSeconds(s);
    setCurrentSet(1);
    setCurrentSide('first');
    announcedRefs.current.clear();
  };

  useEffect(() => {
    if (!isTimerRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      // 1. Preparation Phase (開始前の構え・カウントダウン)
      if (timerPhase === 'prep') {
        setRemainingSeconds((prev) => {
          // If prep announcement is still speaking, hold at 4 seconds so voice finishes cleanly
          if (prev <= 4 && isAnnouncingPrepRef.current) {
            return 4;
          }

          const next = prev - 1;
          if (next <= 3 && next >= 1) {
            if (localVoiceSettings.soundEffects !== false) {
              audioEngine.playCountdownTone(false, localVoiceSettings.soundVolume, next);
            }
            if (localVoiceSettings.enabled && localVoiceSettings.announceMilestones) {
              if (localVoiceSettings.guidanceAudioMode === 'chime_only') {
                // Beep tone only
              } else {
                const countCall = getCountdownPhrase(localVoiceSettings.voiceCharacter, next);
                audioEngine.speak(countCall, localVoiceSettings, true);
              }
            }
          }
          if (next <= 0) {
            if (localVoiceSettings.soundEffects !== false) {
              audioEngine.playCountdownTone(true, localVoiceSettings.soundVolume, 0);
            }
            if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
              // Tone only
            } else {
              const startCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'start');
              audioEngine.speak(startCall, localVoiceSettings, true);
            }
            setTimerPhase('active');
            announcedRefs.current.clear();
            return targetSeconds;
          }
          return next;
        });
        return;
      }

      // 2. Active Keep Phase
      setRemainingSeconds((prev) => {
        const next = prev - 1;

        // If resting between sets
        if (isResting) {
          // Only play end-of-rest countdown tones if prep countdown is disabled (0)
          if (prepSeconds === 0 && next <= 3 && next >= 1) {
            if (localVoiceSettings.soundEffects !== false) {
              audioEngine.playCountdownTone(false, localVoiceSettings.soundVolume, next);
            }
          }
          if (next <= 0) {
            setIsResting(false);
            const nextSetNum = currentSet + 1;
            setCurrentSet(nextSetNum);
            setCurrentSide('first');
            announcedRefs.current.clear();

            if (prepSeconds > 0) {
              setTimerPhase('prep');
              if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
                isAnnouncingPrepRef.current = false;
                return prepSeconds;
              } else {
                const setNotice = `第${nextSetNum}セット`;
                const prepCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'prep', {
                  itemName: 'キープタイマー',
                  setNotice,
                  detail: `${targetSeconds}秒`,
                });
                const speechSec = audioEngine.estimateSpeechDurationSeconds(prepCall, localVoiceSettings);
                const minPrepSec = Math.ceil(speechSec) + 2;
                const effectivePrep = Math.max(prepSeconds, minPrepSec);

                isAnnouncingPrepRef.current = true;
                const safetyTimer = setTimeout(() => {
                  isAnnouncingPrepRef.current = false;
                }, (Math.ceil(speechSec) + 3) * 1000);

                audioEngine.speak(prepCall, localVoiceSettings, true, () => {
                  clearTimeout(safetyTimer);
                  isAnnouncingPrepRef.current = false;
                });
                return effectivePrep;
              }
            } else {
              if (localVoiceSettings.soundEffects !== false) {
                audioEngine.playCountdownTone(true, localVoiceSettings.soundVolume, 0);
              }
              if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
                // Tone only
              } else {
                audioEngine.speak(`第 ${nextSetNum} セット、スタート！`, localVoiceSettings);
              }
              return targetSeconds;
            }
          }
          return next;
        }

        // Halfway vs 10s remaining: never play both together or within 4 seconds of each other or 3-2-1 countdown
        const half = Math.floor(targetSeconds / 2);
        const shouldAnnounce10Sec = targetSeconds >= 20 && next === 10 && !announcedRefs.current.has('10s');
        const shouldAnnounceHalf =
          !shouldAnnounce10Sec &&
          ((targetSeconds >= 12 && targetSeconds <= 19) || targetSeconds >= 28) &&
          next === half &&
          !announcedRefs.current.has('half');

        if (shouldAnnounceHalf) {
          announcedRefs.current.add('half');
          if (localVoiceSettings.enabled && localVoiceSettings.announceMilestones) {
            if (localVoiceSettings.guidanceAudioMode === 'chime_only') {
              audioEngine.playTone(880, 100, 'triangle', localVoiceSettings.soundVolume * 0.4);
              setTimeout(() => {
                audioEngine.playTone(1046.5, 140, 'sine', localVoiceSettings.soundVolume * 0.45);
              }, 90);
            } else {
              const halfCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'half');
              audioEngine.speak(halfCall, localVoiceSettings, false);
            }
          }
        } else if (shouldAnnounce10Sec) {
          announcedRefs.current.add('10s');
          if (localVoiceSettings.enabled && localVoiceSettings.announceMilestones) {
            if (localVoiceSettings.guidanceAudioMode === 'chime_only') {
              audioEngine.playTone(659.25, 120, 'triangle', localVoiceSettings.soundVolume * 0.4);
            } else {
              const tenCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'tenSec');
              audioEngine.speak(tenCall, localVoiceSettings, false);
            }
          }
        }

        // 3, 2, 1
        if (next <= 3 && next >= 1) {
          if (localVoiceSettings.soundEffects !== false) {
            audioEngine.playCountdownTone(false, localVoiceSettings.soundVolume, next);
          }
          if (localVoiceSettings.enabled && localVoiceSettings.announceMilestones) {
            if (localVoiceSettings.guidanceAudioMode === 'chime_only') {
              // Beep tone only
            } else {
              const countCall = getCountdownPhrase(localVoiceSettings.voiceCharacter, next);
              audioEngine.speak(countCall, localVoiceSettings, true);
            }
          }
        }

        // Finish current side or set
        if (next <= 0) {
          if (localVoiceSettings.soundEffects !== false) {
            audioEngine.playCompleteChime(localVoiceSettings.soundVolume);
          }

          const chimeDelayMs = localVoiceSettings.soundEffects !== false ? 480 : 0;

          // Handle 2nd side if sideType is active
          if (sideType !== 'none' && currentSide === 'first') {
            if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
              window.setTimeout(() => {
                audioEngine.playTone(783.99, 140, 'triangle', localVoiceSettings.soundVolume * 0.45);
                setTimeout(() => {
                  audioEngine.playTone(1046.5, 180, 'sine', localVoiceSettings.soundVolume * 0.5);
                }, 110);
              }, chimeDelayMs);
            } else {
              const sideWord = sideType === 'front_back' ? '前後に交代' : '反対側へ交代';
              const switchCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'sideSwitch', { sideWord });
              window.setTimeout(() => {
                audioEngine.speak(switchCall, localVoiceSettings);
              }, chimeDelayMs);
            }
            setCurrentSide('second');
            announcedRefs.current.clear();

            setTimeout(() => {
              if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
                if (localVoiceSettings.soundEffects !== false) {
                  audioEngine.playCountdownTone(true, localVoiceSettings.soundVolume, 0);
                }
              } else {
                const startCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'start');
                audioEngine.speak(startCall, localVoiceSettings);
              }
            }, sideSwitchSeconds * 1000);

            return targetSeconds;
          }

          // Both sides done for this set
          if (currentSet < setsCount) {
            // Rest before next set
            setIsResting(true);
            announcedRefs.current.clear();
            if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
              if (localVoiceSettings.soundEffects !== false) {
                window.setTimeout(() => {
                  audioEngine.playTone(523.25, 180, 'triangle', localVoiceSettings.soundVolume * 0.45);
                }, chimeDelayMs);
              }
            } else {
              const targetNotice = `次は第${currentSet + 1}セット`;
              const restCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'rest', {
                targetNotice,
              });
              window.setTimeout(() => {
                audioEngine.speak(restCall, localVoiceSettings);
              }, chimeDelayMs);
            }
            return restSeconds;
          } else {
            // All sets done
            setIsTimerRunning(false);
            setTimerPhase('idle');
            if (!localVoiceSettings.enabled || localVoiceSettings.guidanceAudioMode === 'chime_only') {
              // Tone only
            } else {
              const completeCall = getCharacterPhrase(localVoiceSettings.voiceCharacter, 'completed', { routineName: 'クイックタイマー' });
              window.setTimeout(() => {
                audioEngine.speak(completeCall, localVoiceSettings);
              }, chimeDelayMs);
            }
            return 0;
          }
        }

        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, timerPhase, isResting, targetSeconds, prepSeconds, sideType, currentSide, currentSet, setsCount, restSeconds, localVoiceSettings, sideSwitchSeconds]);

  // ==========================================
  // Reps Mode Logic
  // ==========================================
  const handleRepTap = () => {
    if (isAutoPacing) return;
    const next = currentReps + 1;
    setCurrentReps(next);
    audioEngine.speakRepCount(next, targetReps, localVoiceSettings);

    if (next >= targetReps && targetReps > 0) {
      audioEngine.playCompleteChime(localVoiceSettings.soundVolume);
    }
  };

  const toggleAutoPacer = () => {
    if (!isAutoPacing) {
      setIsAutoPacing(true);
      if (localVoiceSettings.guidanceAudioMode !== 'music_priority') {
        audioEngine.speak('自動ペースを開始します', localVoiceSettings);
      } else {
        audioEngine.playTone(587.33, 100, 'triangle', localVoiceSettings.soundVolume * 0.4);
      }
    } else {
      setIsAutoPacing(false);
      if (localVoiceSettings.guidanceAudioMode !== 'music_priority') {
        audioEngine.speak('一時停止', localVoiceSettings);
      } else {
        audioEngine.playTone(440, 100, 'triangle', localVoiceSettings.soundVolume * 0.4);
      }
    }
  };

  useEffect(() => {
    if (!isAutoPacing) {
      if (pacerRef.current) clearInterval(pacerRef.current);
      return;
    }

    const intervalMs = paceSeconds * 1000;
    pacerRef.current = window.setInterval(() => {
      setCurrentReps((prev) => {
        const next = prev + 1;
        audioEngine.speakRepCount(next, targetReps, localVoiceSettings);
        if (next >= targetReps && targetReps > 0) {
          setIsAutoPacing(false);
          audioEngine.playCompleteChime(localVoiceSettings.soundVolume);
        }
        return next;
      });
    }, intervalMs);

    return () => {
      if (pacerRef.current) clearInterval(pacerRef.current);
    };
  }, [isAutoPacing, paceSeconds, targetReps, localVoiceSettings]);

  const formatSecondsText = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m > 0) return `${m}分${s > 0 ? `${s}秒` : ''}`;
    return `${s}秒`;
  };

  return (
    <div className="space-y-4 max-w-lg mx-auto pb-24">
      {onOpenSmartphoneVoiceGuide && (
        <button
          type="button"
          onClick={onOpenSmartphoneVoiceGuide}
          className="w-full py-2 px-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-between text-xs text-slate-200 transition-all active:scale-[0.99]"
        >
          <div className="flex items-center gap-2">
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-white text-[11px]">スマホ音声ガイダンス</span>
            <span className="text-[10px] text-emerald-400">画面を見ずに声でトレ</span>
          </div>
          <span className="text-[10px] text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-lg border border-emerald-500/30">
            テスト・確認
          </span>
        </button>
      )}

      {/* Segmented Mode Switcher */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-2xl border border-slate-800">
        <button
          onClick={() => {
            setIsAutoPacing(false);
            setSubMode('time');
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 ${
            subMode === 'time'
              ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Timer className="w-3.5 h-3.5" />
          <span>時間キープタイマー</span>
        </button>

        <button
          onClick={() => {
            setIsTimerRunning(false);
            setSubMode('reps');
          }}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 ${
            subMode === 'reps'
              ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          <span>回数読み上げカウンター</span>
        </button>
      </div>

      {/* Quick Timer Voice Settings Card (音声ON/OFF ＆ 声の選択) */}
      {(() => {
        const isVoiceOn = localVoiceSettings.enabled !== false;
        const isMale =
          (localVoiceSettings.speechPitch && localVoiceSettings.speechPitch <= 0.8) ||
          localVoiceSettings.voiceCharacter === 'strict' ||
          localVoiceSettings.voiceCharacter === 'energetic' ||
          (localVoiceSettings.voiceURI && localVoiceSettings.voiceURI.toLowerCase().includes('otoya'));

        const isFemale =
          !isMale &&
          ((localVoiceSettings.speechPitch && localVoiceSettings.speechPitch >= 1.08) ||
            (localVoiceSettings.voiceURI &&
              (localVoiceSettings.voiceURI.toLowerCase().includes('kyoko') ||
                localVoiceSettings.voiceURI.toLowerCase().includes('female'))));

        const isStandard = !isMale && !isFemale;

        const currentVoiceLabel = isMale
          ? '👨 男性声 (低音)'
          : isFemale
          ? '👩 女性声 (クリア)'
          : '🌟 標準音声';

        const handleSetTone = (tone: 'standard' | 'male' | 'female') => {
          if (tone === 'male') {
            const maleVoice = audioEngine.findMaleJapaneseVoice();
            const patch: Partial<VoiceSettings> = {
              speechPitch: 0.70,
              speechRate: 1.05,
              voiceCharacter: 'strict',
              voiceURI: maleVoice ? maleVoice.voiceURI : '',
              enabled: true,
            };
            updateVoiceSettings(patch);
            audioEngine.speak('男性の低音ボイスに設定しました', { ...localVoiceSettings, ...patch, enabled: true });
          } else if (tone === 'female') {
            const femaleVoice = audioEngine.findFemaleJapaneseVoice();
            const patch: Partial<VoiceSettings> = {
              speechPitch: 1.10,
              speechRate: 1.05,
              voiceCharacter: 'natural',
              voiceURI: femaleVoice ? femaleVoice.voiceURI : '',
              enabled: true,
            };
            updateVoiceSettings(patch);
            audioEngine.speak('女性のクリアボイスに設定しました', { ...localVoiceSettings, ...patch, enabled: true });
          } else {
            const patch: Partial<VoiceSettings> = {
              speechPitch: 1.0,
              speechRate: 1.05,
              voiceCharacter: 'natural',
              voiceURI: '',
              enabled: true,
            };
            updateVoiceSettings(patch);
            audioEngine.speak('標準音声に設定しました', { ...localVoiceSettings, ...patch, enabled: true });
          }
        };

        return (
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-3xl border border-slate-800 p-3.5 sm:p-4 space-y-3 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isVoiceOn;
                    updateVoiceSettings({ enabled: next });
                    if (next) {
                      audioEngine.speak('音声読み上げをオンにしました', { ...localVoiceSettings, enabled: true });
                    }
                  }}
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 transition-all border active:scale-95 ${
                    isVoiceOn
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm'
                      : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}
                  title={isVoiceOn ? '音声をオフにする' : '音声をオンにする'}
                >
                  {isVoiceOn ? (
                    <Volume2 className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-white">単発タイマー音声</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isVoiceOn;
                        updateVoiceSettings({ enabled: next });
                        if (next) {
                          audioEngine.speak('音声読み上げをオンにしました', { ...localVoiceSettings, enabled: true });
                        }
                      }}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                        isVoiceOn
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {isVoiceOn ? '読み上げ ON' : '消音 OFF'}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {isVoiceOn ? (
                      <>
                        声: <span className="text-cyan-300 font-bold">{currentVoiceLabel}</span>
                      </>
                    ) : (
                      '音声カウント・合図は消音です'
                    )}
                  </p>
                </div>
              </div>

              {/* Action buttons: ON/OFF toggle and Voice Change button */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isVoiceOn;
                    updateVoiceSettings({ enabled: next });
                    if (next) {
                      audioEngine.speak('音声読み上げをオンにしました', { ...localVoiceSettings, enabled: true });
                    }
                  }}
                  className={`h-8 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border active:scale-95 ${
                    isVoiceOn
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                      : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
                  }`}
                >
                  {isVoiceOn ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      <span>OFF</span>
                    </>
                  )}
                </button>

                {/* Smartphone Music & Voice Volume Balance Button */}
                <button
                  type="button"
                  onClick={() => setIsVolumeBalanceModalOpen(true)}
                  className="h-8 px-2 sm:px-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shadow-sm"
                  title="スマートフォン音楽・音声音量バランス調整 (Spotify/Apple Music対応)"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-mono text-[11px] text-emerald-300 font-bold">
                    {Math.round((localVoiceSettings.speechVolume ?? 1.2) * 100)}%
                  </span>
                  <span className="hidden sm:inline text-[11px]">音量</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="h-8 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shadow-sm"
                  title="音声を変更する"
                >
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  <span>声の変更</span>
                </button>
              </div>
            </div>

            {/* Quick 1-tap voice tones (displayed when voice is on) */}
            {isVoiceOn && (
              <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-semibold shrink-0">声の選択:</span>
                <button
                  type="button"
                  onClick={() => handleSetTone('standard')}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-bold shrink-0 transition-all border flex items-center gap-1 active:scale-95 ${
                    isStandard
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {isStandard && <Check className="w-3 h-3 stroke-[3]" />}
                  <span>🌟 標準</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetTone('male')}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-bold shrink-0 transition-all border flex items-center gap-1 active:scale-95 ${
                    isMale
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {isMale && <Check className="w-3 h-3 stroke-[3]" />}
                  <span>👨 男性声</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetTone('female')}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-bold shrink-0 transition-all border flex items-center gap-1 active:scale-95 ${
                    isFemale
                      ? 'bg-pink-500/20 text-pink-300 border-pink-500/40 shadow-sm'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {isFemale && <Check className="w-3 h-3 stroke-[3]" />}
                  <span>👩 女性声</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="h-7 px-2 rounded-lg text-[10px] font-bold text-slate-400 hover:text-cyan-300 bg-slate-950/60 border border-slate-800 hover:border-slate-750 flex items-center gap-0.5 ml-auto"
                >
                  <span>詳細...</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Quick Timer BGM Setting Row */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <Music className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="text-[11px] font-bold text-slate-300 shrink-0">内蔵BGM:</span>
                <span className="text-[10px] text-slate-400 truncate">
                  {localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off'
                    ? '一定音量で再生中'
                    : 'OFF (Spotify/外部音楽優先)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const isCurrentlyOn = localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off';
                  const nextMode = isCurrentlyOn ? 'off' : 'rhythmic';
                  updateVoiceSettings({ bgmMode: nextMode, bgmConstantVolume: true });
                  audioEngine.unlockAudio();
                  if (nextMode === 'off') {
                    audioEngine.stopBgm();
                  } else {
                    audioEngine.startBgm(nextMode, localVoiceSettings.bgmVolume ?? 0.25);
                  }
                }}
                className={`h-7 px-2.5 rounded-lg text-[10px] font-bold transition-all border flex items-center gap-1 active:scale-95 shrink-0 ${
                  localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off'
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 shadow-sm'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <Music className="w-3 h-3" />
                <span>{localVoiceSettings.bgmMode && localVoiceSettings.bgmMode !== 'off' ? 'BGM ON' : 'BGM OFF'}</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* ========================================================
          SUB-MODE 1: TIME KEEP
         ======================================================== */}
      {subMode === 'time' && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">キープ時間タイマー</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                ピッカーで秒数を設定。左右・前後交代＆複数セット対応
              </p>
            </div>
            {sideType !== 'none' && !isResting && (
              <span className="text-xs font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                {sideType === 'front_back'
                  ? currentSide === 'first' ? '前側' : '後側'
                  : currentSide === 'first' ? '右側' : '左側'}
              </span>
            )}
            {isResting && (
              <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg animate-pulse">
                セット間 休憩中
              </span>
            )}
          </div>

          {/* Big Time Display */}
          <div className="py-5 flex flex-col items-center justify-center text-center">
            {timerPhase === 'prep' && isTimerRunning && (
              <div className="mb-2">
                <span className="text-xs font-bold text-cyan-300 bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 rounded-xl animate-pulse inline-flex items-center gap-1.5 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  開始準備中（構えてください）
                </span>
              </div>
            )}
            <div
              className={`font-mono text-7xl font-extrabold tracking-tight tabular-nums transition-colors ${
                timerPhase === 'prep' && isTimerRunning ? 'text-cyan-400' : 'text-white'
              }`}
            >
              {remainingSeconds}
              <span className="text-2xl font-sans text-slate-400 font-medium ml-1">秒</span>
            </div>
            <div className="text-xs text-slate-400 mt-2 flex items-center gap-2">
              <span>
                {isTimerRunning
                  ? timerPhase === 'prep'
                    ? 'スタートまでの準備カウントダウン...'
                    : isResting
                    ? '休憩中...'
                    : 'キープ中...'
                  : '待機中'}
              </span>
              {setsCount > 1 && (
                <span className="text-emerald-400 font-mono font-bold">
                  (セット {currentSet}/{setsCount})
                </span>
              )}
            </div>

            {timerPhase === 'prep' && isTimerRunning && (
              <button
                type="button"
                onClick={skipPrep}
                className="mt-3 px-3.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition-all active:scale-95 flex items-center gap-1 shadow-sm"
              >
                <span>準備完了・スキップして開始</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Presets & Picker Trigger */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-400">キープ秒数</span>
              <button
                type="button"
                onClick={() => {
                  setPickerField('target');
                  setTimePickerOpen(true);
                }}
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>ピッカーで選択 ({formatSecondsText(targetSeconds)})</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[15, 20, 30, 45, 60].map((sec) => (
                <button
                  key={sec}
                  onClick={() => resetTimer(sec)}
                  className={`h-10 rounded-xl text-xs font-mono font-bold transition-all ${
                    targetSeconds === sec
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'bg-slate-800 hover:bg-slate-750 text-slate-300'
                  }`}
                >
                  {sec}秒
                </button>
              ))}
            </div>
          </div>

          {/* Start Preparation Time Selector (開始までの準備時間) */}
          <div className="flex flex-col gap-2 text-xs bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>開始までの準備時間（構えカウントダウン）</span>
              </span>
              <span className="font-mono font-bold text-cyan-400">
                {prepSeconds === 0 ? 'なし (0秒)' : `${prepSeconds}秒`}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPrepSeconds((s) => Math.max(0, s - 1))}
                className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-800 active:scale-95"
                title="1秒短くする"
              >
                -1s
              </button>
              {[0, 3, 5, 8, 10].map((sec) => (
                <button
                  type="button"
                  key={sec}
                  onClick={() => setPrepSeconds(sec)}
                  className={`flex-1 h-8 rounded-xl text-xs font-bold transition-all ${
                    prepSeconds === sec
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {sec === 0 ? 'なし(0s)' : sec === 5 ? '5秒(標)' : `${sec}秒`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPrepSeconds((s) => Math.min(30, s + 1))}
                className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-800 active:scale-95"
                title="1秒長くする"
              >
                +1s
              </button>
            </div>
          </div>

          {/* Sets and Direction Controls */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Sets Selector */}
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-slate-400 block font-semibold">セット回数</span>
              <div className="flex items-center justify-between bg-slate-900 border border-slate-750 rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(1, setsCount - 1);
                    setSetsCount(next);
                    if (currentSet > next) setCurrentSet(next);
                  }}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 font-bold"
                >
                  -
                </button>
                <span className="font-mono font-bold text-xs text-white">
                  {setsCount} セット
                </span>
                <button
                  type="button"
                  onClick={() => setSetsCount((c) => Math.min(10, c + 1))}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Rest Time Selector (if sets > 1) */}
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-slate-400 block font-semibold">セット間の休憩</span>
              <button
                type="button"
                onClick={() => {
                  setPickerField('rest');
                  setTimePickerOpen(true);
                }}
                className="w-full h-8 px-2 rounded-xl bg-slate-900 border border-slate-750 flex items-center justify-between text-xs"
              >
                <span className="font-mono font-bold text-white">
                  {restSeconds}秒
                </span>
                <span className="text-[10px] text-slate-400">ピッカー</span>
              </button>
            </div>
          </div>

          {/* Direction Switch Selector: なし / 左右 / 前後 */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 block font-semibold">
              交代モード（左右または前後）
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950/80 rounded-2xl border border-slate-800">
              {[
                { id: 'none' as SideType, label: 'なし (単一)' },
                { id: 'left_right' as SideType, label: '左右 (右→左)' },
                { id: 'front_back' as SideType, label: '前後 (前→後)' },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setSideType(opt.id)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl transition-colors truncate ${
                    sideType === opt.id
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Side Switch Duration Selector */}
          {sideType !== 'none' && (
            <div className="flex flex-col gap-2 text-xs bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-semibold flex items-center gap-1">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
                  <span>交代の待機・準備時間</span>
                </span>
                <span className="font-mono font-bold text-amber-400">
                  {sideSwitchSeconds}秒
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSideSwitchSeconds((s) => Math.max(1, s - 1))}
                  className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-800 active:scale-95"
                  title="1秒短くする"
                >
                  -1s
                </button>
                {[3, 5, 8, 10].map((sec) => (
                  <button
                    type="button"
                    key={sec}
                    onClick={() => setSideSwitchSeconds(sec)}
                    className={`flex-1 h-8 rounded-xl text-xs font-bold transition-all ${
                      sideSwitchSeconds === sec
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {sec === 3 ? '3秒(短)' : sec === 5 ? '5秒(標)' : sec === 8 ? '8秒' : '10秒(長)'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSideSwitchSeconds((s) => Math.min(30, s + 1))}
                  className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-800 active:scale-95"
                  title="1秒長くする"
                >
                  +1s
                </button>
              </div>
            </div>
          )}

          {/* Primary Controls */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <button
              onClick={() => resetTimer()}
              className="h-13 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs flex items-center justify-center active:scale-95 transition-transform"
            >
              <RotateCcw className="w-4 h-4 mr-1 text-slate-400" />
              リセット
            </button>

            <button
              onClick={() => (isTimerRunning ? pauseTimer() : startTimer())}
              className={`col-span-2 h-13 rounded-2xl font-bold text-sm flex items-center justify-center transition-transform active:scale-95 ${
                isTimerRunning
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
              }`}
            >
              {isTimerRunning ? (
                <>
                  <Pause className="w-4 h-4 mr-1.5 fill-current" /> 一時停止
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-1.5 fill-current" /> スタート
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-MODE 2: REPS COUNT
         ======================================================== */}
      {subMode === 'reps' && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">回数読み上げカウンター</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                ピッカーで目標回数を指定。1回ずつ音声で「いち、に…」とカウント
              </p>
            </div>
          </div>

          {/* Target Reps with Picker button */}
          <div className="flex items-center justify-between text-xs bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-300 font-semibold">目標回数</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRepsPickerOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-750 hover:border-cyan-500/50 flex items-center gap-1.5"
              >
                <span className="font-mono font-bold text-sm text-cyan-400">
                  {targetReps} 回
                </span>
                <span className="text-[10px] text-slate-400">ピッカーで選択</span>
              </button>
            </div>
          </div>

          {/* Reps Auto Pacing Speed Setting */}
          <div className="flex flex-col gap-2 text-xs bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span>自動読み上げスピード (ペース)</span>
              </span>
              <span className="font-mono font-bold text-cyan-400">
                1回あたり {paceSeconds}秒
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPaceSeconds((p) => Math.max(1.0, Math.round((p - 0.5) * 10) / 10))}
                className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-800 active:scale-95"
                title="0.5秒速くする"
              >
                -0.5s
              </button>
              {[1.5, 2.0, 3.0, 4.0].map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPaceSeconds(p)}
                  className={`flex-1 h-8 rounded-xl text-xs font-bold transition-all ${
                    paceSeconds === p
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {p === 1.5 ? '1.5s(速)' : p === 2.0 ? '2秒' : p === 3.0 ? '3秒(標)' : '4秒(遅)'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPaceSeconds((p) => Math.min(8.0, Math.round((p + 0.5) * 10) / 10))}
                className="h-8 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-slate-800 active:scale-95"
                title="0.5秒ゆっくりにする"
              >
                +0.5s
              </button>
            </div>
          </div>

          {/* Big Tap Canvas */}
          <div
            onClick={handleRepTap}
            className="w-full min-h-[200px] rounded-3xl bg-slate-850 hover:bg-slate-800 border border-slate-750 flex flex-col items-center justify-center cursor-pointer select-none active:scale-[0.99] transition-transform"
          >
            <div className="font-mono text-7xl font-black text-white tracking-tight tabular-nums flex items-baseline">
              {currentReps}
              <span className="text-2xl font-sans text-slate-400 font-medium ml-1">
                / {targetReps}
              </span>
            </div>
            <div className="text-xs text-emerald-400 font-medium mt-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>画面タップで「+1」＆音声読み上げ</span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => {
                setCurrentReps(0);
                setIsAutoPacing(false);
              }}
              className="h-12 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs flex items-center justify-center active:scale-95 transition-transform"
            >
              <RotateCcw className="w-4 h-4 mr-1 text-slate-400" />
              0にリセット
            </button>

            <button
              onClick={toggleAutoPacer}
              className={`col-span-2 h-12 rounded-2xl font-bold text-xs flex items-center justify-center transition-transform active:scale-95 ${
                isAutoPacing
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              }`}
            >
              {isAutoPacing ? (
                <>
                  <Pause className="w-4 h-4 mr-1.5 fill-current" /> 自動ペース停止
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-1.5 fill-current" /> 自動ペース開始 ({paceSeconds}秒毎)
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Time Picker Modal */}
      <TimePickerModal
        isOpen={timePickerOpen}
        valueSeconds={pickerField === 'target' ? targetSeconds : restSeconds}
        title="トレーニング"
        minSeconds={pickerField === 'target' ? 5 : 0}
        onClose={() => setTimePickerOpen(false)}
        onSelect={(sec) => {
          if (pickerField === 'target') {
            resetTimer(sec);
          } else {
            setRestSeconds(sec);
          }
        }}
      />

      {/* Reps Picker Modal */}
      <RepsPickerModal
        isOpen={repsPickerOpen}
        valueReps={targetReps}
        title="トレーニング"
        onClose={() => setRepsPickerOpen(false)}
        onSelect={(reps) => setTargetReps(reps)}
      />

      {/* Quick Timer Voice Settings Modal (音声変更 & 音声ON/OFF) */}
      <QuickTimerVoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        settings={localVoiceSettings}
        onUpdateSettings={updateVoiceSettings}
      />

      {/* Smartphone Music & Voice Volume Balance Modal (Spotify/Apple Music 対応) */}
      <MusicVolumeBalanceModal
        isOpen={isVolumeBalanceModalOpen}
        onClose={() => setIsVolumeBalanceModalOpen(false)}
        voiceSettings={localVoiceSettings}
        onUpdateVoiceSettings={updateVoiceSettings}
      />
    </div>
  );
};
