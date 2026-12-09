import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Trophy,
  ArrowRightLeft,
  Timer,
  Hash,
  Layers,
  Gauge,
  Clock,
  Smartphone,
  Music,
  Sliders,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CustomRoutine, RoutineExerciseItem, VoiceSettings, SideType, BgmMode } from '../../types';
import { StorageService } from '../../utils/storage';
import { MusicVolumeBalanceModal } from '../common/MusicVolumeBalanceModal';
import {
  audioEngine,
  resolveRoutineVoiceSettings,
  getRoutineVoiceInfo,
  getCharacterPhrase,
  getCountdownPhrase,
} from '../../utils/audioEngine';

interface RoutinePlayerModalProps {
  routine: CustomRoutine | null;
  voiceSettings: VoiceSettings;
  isOpen: boolean;
  onClose: () => void;
  onOpenSmartphoneVoiceGuide?: () => void;
  onUpdateVoiceSettings?: (settings: VoiceSettings) => void;
}

type PlayerPhase = 'prep' | 'active' | 'side_switch' | 'rest' | 'finished';

export const RoutinePlayerModal: React.FC<RoutinePlayerModalProps> = ({
  routine,
  voiceSettings,
  isOpen,
  onClose,
  onOpenSmartphoneVoiceGuide,
  onUpdateVoiceSettings,
}) => {
  // Resolve effective voice settings for this specific routine
  const effectiveVoiceSettings = useMemo<VoiceSettings>(() => {
    return resolveRoutineVoiceSettings(voiceSettings, routine?.voice);
  }, [voiceSettings, routine]);

  const voiceInfo = useMemo(() => {
    return getRoutineVoiceInfo(routine?.voice, voiceSettings);
  }, [routine, voiceSettings]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [currentSide, setCurrentSide] = useState<'single' | 'first' | 'second'>('single');
  const [phase, setPhase] = useState<PlayerPhase>('prep');

  // Voice Volume Adjustment & Booster Modal
  const [showVoiceVolumeModal, setShowVoiceVolumeModal] = useState(false);
  const [showFullVolumeBalanceModal, setShowFullVolumeBalanceModal] = useState(false);
  const [currentVoiceVolume, setCurrentVoiceVolume] = useState<number>(effectiveVoiceSettings.speechVolume ?? 1.2);

  useEffect(() => {
    if (effectiveVoiceSettings.speechVolume !== undefined) {
      setCurrentVoiceVolume(effectiveVoiceSettings.speechVolume);
    }
  }, [effectiveVoiceSettings.speechVolume]);

  const handleVolumeChange = (newVol: number) => {
    const clamped = Math.max(0.2, Math.min(2.0, Math.round(newVol * 100) / 100));
    setCurrentVoiceVolume(clamped);
    audioEngine.setMasterVoiceVolume(clamped);
    const updated = {
      ...voiceSettings,
      speechVolume: clamped,
    };
    if (onUpdateVoiceSettings) {
      onUpdateVoiceSettings(updated);
    }
    StorageService.saveVoiceSettings(updated);
  };

  // Timers and Reps
  const [remainingSeconds, setRemainingSeconds] = useState(3);
  const [currentReps, setCurrentReps] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liveRepPace, setLiveRepPace] = useState(3.0);

  // Background Music (BGM) & Media Session
  const [liveBgmMode, setLiveBgmMode] = useState<BgmMode>(voiceSettings.bgmMode || 'off');

  const timerRef = useRef<number | null>(null);
  const announcedRefs = useRef<Set<string>>(new Set());
  const isCompletingRef = useRef<boolean>(false);
  const skipNextRef = useRef<() => void>(() => {});
  const skipPrevRef = useRef<() => void>(() => {});
  const isAnnouncingPrepRef = useRef<boolean>(false);
  const hasAnnouncedInRestRef = useRef<boolean>(false);
  const transitionSpeechTimerRef = useRef<number | null>(null);

  const clearTransitionTimer = () => {
    if (transitionSpeechTimerRef.current !== null) {
      window.clearTimeout(transitionSpeechTimerRef.current);
      transitionSpeechTimerRef.current = null;
    }
  };

  const handleToggleBgm = (mode: BgmMode) => {
    setLiveBgmMode(mode);
    audioEngine.configureAudioSession();
    if (mode === 'off') {
      audioEngine.stopBgm();
    } else {
      audioEngine.startBgm(mode, voiceSettings.bgmVolume ?? 0.25);
      const shouldKeepConstant = effectiveVoiceSettings.bgmConstantVolume === true && effectiveVoiceSettings.musicDuckingEnabled === false;
      audioEngine.setConstantVolumeMode(shouldKeepConstant);
      audioEngine.startBackgroundAudioSession(routine?.name || 'FITVOICE', currentItem?.name);
      audioEngine.setMediaSessionActionHandlers({
        onPlay: () => setIsPaused(false),
        onPause: () => setIsPaused(true),
        onNext: () => skipNextRef.current(),
        onPrev: () => skipPrevRef.current(),
      });
    }
  };

  // Reset when routine or modal opens
  // 外部音楽を下げるモード：実行中だけ下げ続け、一時停止・終了・閉じたら元に戻す
  useEffect(() => {
    audioEngine.setWorkoutActive(isOpen && !isPaused && phase !== 'finished');
    return () => audioEngine.setWorkoutActive(false);
  }, [isOpen, isPaused, phase]);

  useEffect(() => {
    if (!isOpen || !routine || routine.items.length === 0) return;

    const sessionMode = effectiveVoiceSettings.iosAudioSessionMode || 'ambient';
    audioEngine.setAudioSessionMode(sessionMode);
    audioEngine.unlockAudio(sessionMode);

    if (effectiveVoiceSettings.keepScreenAwake) {
      audioEngine.enableWakeLock();
    }

    // Dynamic constant volume vs smooth ducking configuration
    const shouldKeepConstant = effectiveVoiceSettings.bgmConstantVolume === true && effectiveVoiceSettings.musicDuckingEnabled === false;
    audioEngine.setConstantVolumeMode(shouldKeepConstant);

    // Only start built-in BGM and mediaSession when NOT using external music (off)
    if (liveBgmMode !== 'off') {
      audioEngine.startBackgroundAudioSession(routine.name, routine.items[0]?.name);
      audioEngine.startBgm(liveBgmMode, voiceSettings.bgmVolume ?? 0.25);
      audioEngine.setMediaSessionActionHandlers({
        onPlay: () => setIsPaused(false),
        onPause: () => setIsPaused(true),
        onNext: () => skipNextRef.current(),
        onPrev: () => skipPrevRef.current(),
      });
    } else {
      // External music (Spotify etc.) mode: ensure built-in BGM is off so Spotify flows smoothly
      if (audioEngine.isBgmPlaying()) {
        audioEngine.stopBgm();
      }
    }

    isCompletingRef.current = false;
    hasAnnouncedInRestRef.current = false;
    clearTransitionTimer();
    setCurrentIndex(0);
    setCurrentSet(1);
    startItem(0, 1, routine.items[0]);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      clearTransitionTimer();
      audioEngine.releaseWakeLock();
      audioEngine.stopSpeaking();
      if (liveBgmMode !== 'off') {
        audioEngine.stopBackgroundAudioSession();
      }
    };
  }, [isOpen, routine]);

  const currentItem: RoutineExerciseItem | undefined = routine?.items[currentIndex];

  const nextExercise =
    currentItem && currentSet < (currentItem.sets || 1)
      ? currentItem
      : routine && currentIndex + 1 < routine.items.length
      ? routine.items[currentIndex + 1]
      : null;

  const getSideNotice = (sideType: SideType) => {
    if (sideType === 'left_right') return '左右';
    if (sideType === 'front_back') return '前後';
    return '';
  };

  const startItem = (itemIdx: number, setNum: number, item: RoutineExerciseItem) => {
    audioEngine.unlockAudio(effectiveVoiceSettings.iosAudioSessionMode || 'ambient');
    clearTransitionTimer();
    if (timerRef.current) clearInterval(timerRef.current);

    setCurrentIndex(itemIdx);
    setCurrentSet(setNum);
    setLiveRepPace(item.secondsPerRep || 3.0);
    const initialSide = item.sideType !== 'none' ? 'first' : 'single';
    setCurrentSide(initialSide);
    setPhase('prep');

    const totalSets = item.sets || 1;
    const setNotice = totalSets > 1 ? `第${setNum}セット` : '';
    const detail =
      item.type === 'time'
        ? `${item.durationSeconds}秒`
        : `${item.targetReps}回`;

    // If already announced during rest, keep prep prompt concise so countdown begins cleanly
    const isAlreadyAnnounced = hasAnnouncedInRestRef.current;
    hasAnnouncedInRestRef.current = false;

    const prepPhrase = isAlreadyAnnounced
      ? `「${item.name}」、構えて`
      : getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'prep', {
          itemName: item.name,
          setNotice,
          detail,
        });

    const prepConfigSec = effectiveVoiceSettings.prepCountdownSeconds ?? 5;

    const shouldKeepConstant = effectiveVoiceSettings.bgmConstantVolume === true && effectiveVoiceSettings.musicDuckingEnabled === false;
    audioEngine.setConstantVolumeMode(shouldKeepConstant);

    if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
      setRemainingSeconds(prepConfigSec);
      setCurrentReps(0);
      setIsPaused(false);
      announcedRefs.current.clear();
      isAnnouncingPrepRef.current = false;
    } else {
      // In all voice modes (including zero-ducking Web Audio mode), announce the exercise name (種目読み上げ)
      const speechSec = audioEngine.estimateSpeechDurationSeconds(prepPhrase, effectiveVoiceSettings);
      const effectivePrepSec = Math.max(prepConfigSec, Math.ceil(speechSec) + 2);

      setRemainingSeconds(effectivePrepSec);
      setCurrentReps(0);
      setIsPaused(false);
      announcedRefs.current.clear();

      isAnnouncingPrepRef.current = true;
      const safetyTimer = setTimeout(() => {
        isAnnouncingPrepRef.current = false;
      }, (Math.ceil(speechSec) + 3) * 1000);

      audioEngine.speak(prepPhrase, effectiveVoiceSettings, true, () => {
        clearTimeout(safetyTimer);
        isAnnouncingPrepRef.current = false;
      });
    }
  };

  // Main Timer / Pacer Loop
  useEffect(() => {
    if (!isOpen || !currentItem || isPaused || phase === 'finished') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      // 1. Preparation Phase (3, 2, 1)
      if (phase === 'prep') {
        setRemainingSeconds((prev) => {
          // If exercise guidance is still speaking, hold countdown at 4s so voice finishes cleanly
          if (prev <= 4 && isAnnouncingPrepRef.current) {
            return 4;
          }

          if (prev <= 1) {
            if (effectiveVoiceSettings.soundEffects !== false) {
              audioEngine.playCountdownTone(true, effectiveVoiceSettings.soundVolume, 0);
            }
            if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only' || effectiveVoiceSettings.guidanceAudioMode === 'music_priority') {
              // Chime/tone only
            } else {
              const startCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'start');
              audioEngine.speak(startCall, effectiveVoiceSettings, true);
            }

            // Move to active phase
            setPhase('active');
            if (currentItem.type === 'time') {
              return currentItem.durationSeconds;
            } else {
              setCurrentReps(0);
              return 0;
            }
          }

          const nextCount = prev - 1;
          if (nextCount <= 3 && nextCount >= 1) {
            if (effectiveVoiceSettings.soundEffects !== false) {
              audioEngine.playCountdownTone(false, effectiveVoiceSettings.soundVolume, nextCount);
            }
            if (effectiveVoiceSettings.enabled && effectiveVoiceSettings.announceMilestones) {
              if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
                // Beep tone only
              } else {
                const countCall = getCountdownPhrase(effectiveVoiceSettings.voiceCharacter, nextCount);
                audioEngine.speak(countCall, effectiveVoiceSettings, true);
              }
            }
          }
          return nextCount;
        });
      }

      // 2. Active Time Keep Phase
      else if (phase === 'active' && currentItem.type === 'time') {
        setRemainingSeconds((prev) => {
          const next = prev - 1;

          // Halfway vs 10s remaining: never play both together or within 4 seconds of each other or 3-2-1 countdown
          const dur = currentItem.durationSeconds;
          const half = Math.floor(dur / 2);
          const shouldAnnounce10Sec = dur >= 20 && next === 10 && !announcedRefs.current.has('10sec');
          const shouldAnnounceHalf =
            !shouldAnnounce10Sec &&
            ((dur >= 12 && dur <= 19) || dur >= 28) &&
            next === half &&
            !announcedRefs.current.has('half');

          if (shouldAnnounceHalf) {
            announcedRefs.current.add('half');
            if (effectiveVoiceSettings.enabled && effectiveVoiceSettings.announceMilestones) {
              if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
                audioEngine.playTone(880, 100, 'triangle', effectiveVoiceSettings.soundVolume * 0.4);
                setTimeout(() => {
                  audioEngine.playTone(1046.5, 140, 'sine', effectiveVoiceSettings.soundVolume * 0.45);
                }, 90);
              } else {
                const halfCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'half');
                audioEngine.speak(halfCall, effectiveVoiceSettings, false);
              }
            }
          } else if (shouldAnnounce10Sec) {
            announcedRefs.current.add('10sec');
            if (effectiveVoiceSettings.enabled && effectiveVoiceSettings.announceMilestones) {
              if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
                audioEngine.playTone(659.25, 120, 'triangle', effectiveVoiceSettings.soundVolume * 0.4);
              } else {
                const tenCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'tenSec');
                audioEngine.speak(tenCall, effectiveVoiceSettings, false);
              }
            }
          }

          // 3, 2, 1 countdown
          if (next <= 3 && next >= 1) {
            if (effectiveVoiceSettings.soundEffects !== false) {
              audioEngine.playCountdownTone(false, effectiveVoiceSettings.soundVolume, next);
            }
            if (effectiveVoiceSettings.enabled && effectiveVoiceSettings.announceMilestones) {
              if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
                // Beep tone only
              } else {
                const countCall = getCountdownPhrase(effectiveVoiceSettings.voiceCharacter, next);
                audioEngine.speak(countCall, effectiveVoiceSettings, true);
              }
            }
          }

          // Side 1 completed -> Check if there is side 2
          if (next <= 0) {
            if (effectiveVoiceSettings.soundEffects !== false) {
              audioEngine.playCompleteChime(effectiveVoiceSettings.soundVolume);
            }

            if (currentItem.sideType !== 'none' && currentSide === 'first') {
              setCurrentSide('second');
              setPhase('side_switch');
              announcedRefs.current.clear();

              const chimeDelayMs = effectiveVoiceSettings.soundEffects !== false ? 480 : 0;
              if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
                clearTransitionTimer();
                transitionSpeechTimerRef.current = window.setTimeout(() => {
                  audioEngine.playTone(783.99, 140, 'triangle', effectiveVoiceSettings.soundVolume * 0.45);
                  setTimeout(() => {
                    audioEngine.playTone(1046.5, 180, 'sine', effectiveVoiceSettings.soundVolume * 0.5);
                  }, 110);
                }, chimeDelayMs);
              } else {
                const sideWord = currentItem.sideType === 'front_back' ? '前後に交代' : '反対側へ交代';
                const sideCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'sideSwitch', { sideWord });
                clearTransitionTimer();
                transitionSpeechTimerRef.current = window.setTimeout(() => {
                  audioEngine.speak(sideCall, effectiveVoiceSettings, true);
                }, chimeDelayMs);
              }

              const switchSec =
                currentItem.sideSwitchSeconds ??
                effectiveVoiceSettings.defaultSideSwitchSeconds ??
                5;
              return switchSec;
            } else {
              // Current set complete
              handleSetComplete(currentItem);
              return 0;
            }
          }

          return next;
        });
      }

      // 3. Side Switch countdown (左右 or 前後)
      else if (phase === 'side_switch') {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            audioEngine.playCountdownTone(true, effectiveVoiceSettings.soundVolume, 0);
            if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
              // Beep tone only
            } else {
              const call = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'start');
              audioEngine.speak(call, effectiveVoiceSettings, true);
            }
            setPhase('active');
            if (currentItem.type === 'time') {
              return currentItem.durationSeconds;
            } else {
              setCurrentReps(0);
              return 0;
            }
          }
          const nextCount = prev - 1;
          if (nextCount <= 3 && nextCount >= 1) {
            audioEngine.playCountdownTone(false, effectiveVoiceSettings.soundVolume, nextCount);
            if (effectiveVoiceSettings.enabled && effectiveVoiceSettings.guidanceAudioMode !== 'chime_only') {
              const countPhrase = getCountdownPhrase(effectiveVoiceSettings.voiceCharacter, nextCount);
              audioEngine.speak(countPhrase, effectiveVoiceSettings, true);
            }
          }
          return nextCount;
        });
      }

      // 4. Rest interval between sets or items
      else if (phase === 'rest') {
        setRemainingSeconds((prev) => {
          const next = prev - 1;
          const totalSets = currentItem.sets || 1;
          const hasMoreSets = currentSet < totalSets;
          const nextItem =
            hasMoreSets
              ? currentItem
              : routine && currentIndex + 1 < routine.items.length
              ? routine.items[currentIndex + 1]
              : null;
          const fullDuration = hasMoreSets
            ? currentItem.restSeconds
            : (currentItem.intervalToNextSeconds ?? currentItem.restSeconds ?? 5);

          // Mid-rest announcement only on long intervals (20s+) and never overlapping an active speech cue
          if (
            fullDuration >= 20 &&
            next === Math.floor(fullDuration / 2) &&
            !announcedRefs.current.has('rest_half')
          ) {
            announcedRefs.current.add('rest_half');
            if (nextItem && effectiveVoiceSettings.announceNextExerciseInRest !== false && !audioEngine.isSpeaking()) {
              const label =
                hasMoreSets
                  ? `次は第${currentSet + 1}セット`
                  : `次は「${nextItem.name}」`;
              audioEngine.speak(label, effectiveVoiceSettings, false);
            }
          }

          // Only play countdown tones in rest if preparation countdown is disabled (0)
          const prepSec = effectiveVoiceSettings.prepCountdownSeconds ?? 5;
          if (prepSec === 0 && next <= 3 && next >= 1) {
            audioEngine.playCountdownTone(false, effectiveVoiceSettings.soundVolume, next);
          }

          if (next <= 0) {
            // Check if there are more sets for this item
            if (currentSet < totalSets) {
              startItem(currentIndex, currentSet + 1, currentItem);
            } else {
              // Advance to next item
              const nextIdx = currentIndex + 1;
              if (routine && nextIdx < routine.items.length) {
                startItem(nextIdx, 1, routine.items[nextIdx]);
              } else {
                handleRoutineComplete();
              }
            }
            return 0;
          }

          return next;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, currentItem, phase, currentSide, isPaused, currentSet, currentIndex, routine, effectiveVoiceSettings]);

  // Handle Reps pacing in active mode
  useEffect(() => {
    if (!isOpen || !currentItem || currentItem.type !== 'reps' || phase !== 'active' || isPaused) {
      return;
    }

    const paceMs = (liveRepPace || currentItem.secondsPerRep || 3.0) * 1000;
    const repTimer = window.setInterval(() => {
      setCurrentReps((prev) => {
        const next = prev + 1;
        const isFinalRep = next >= currentItem.targetReps;

        if (!isFinalRep) {
          audioEngine.speakRepCount(next, currentItem.targetReps, effectiveVoiceSettings);
        } else {
          if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
            audioEngine.playRepTone(effectiveVoiceSettings.soundVolume);
          } else {
            const finalCount = audioEngine.getRepPhonetic(next, effectiveVoiceSettings.phraseStyle);
            audioEngine.speak(finalCount, effectiveVoiceSettings, true);
          }
        }

        if (next >= currentItem.targetReps) {
          clearInterval(repTimer);
          if (effectiveVoiceSettings.soundEffects !== false) {
            audioEngine.playCompleteChime(effectiveVoiceSettings.soundVolume);
          }

          // Check if there is side 2
          if (currentItem.sideType !== 'none' && currentSide === 'first') {
            setCurrentSide('second');
            setPhase('side_switch');
            announcedRefs.current.clear();
            if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
              audioEngine.playSideSwitchChime(effectiveVoiceSettings.soundVolume);
            } else {
              const sideWord = currentItem.sideType === 'front_back' ? '前後に交代' : '反対側へ交代';
              const sideCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'sideSwitch', { sideWord });
              // Wait 850ms so final rep count voice and completion chime finish cleanly before side switch announcement
              clearTransitionTimer();
              transitionSpeechTimerRef.current = window.setTimeout(() => {
                audioEngine.speak(sideCall, effectiveVoiceSettings, true);
              }, 850);
            }
            const switchSec =
              currentItem.sideSwitchSeconds ??
              effectiveVoiceSettings.defaultSideSwitchSeconds ??
              5;
            setRemainingSeconds(switchSec);
          } else {
            // Wait 850ms so final rep count voice and completion chime finish cleanly before rest/complete
            clearTransitionTimer();
            transitionSpeechTimerRef.current = window.setTimeout(() => {
              handleSetComplete(currentItem);
            }, 850);
          }
        }
        return next;
      });
    }, paceMs);

    return () => clearInterval(repTimer);
  }, [isOpen, currentItem, phase, currentSide, isPaused, currentSet, liveRepPace, effectiveVoiceSettings]);

  // Handle set completion (either go to next set or next item or finish)
  const handleSetComplete = (item: RoutineExerciseItem) => {
    const totalSets = item.sets || 1;
    const hasMoreSets = currentSet < totalSets;
    const nextIdx = currentIndex + 1;
    const hasMoreItems = routine && nextIdx < routine.items.length;

    // IF THIS IS THE VERY LAST EXERCISE OF THE ENTIRE ROUTINE:
    if (!hasMoreSets && !hasMoreItems) {
      if (isCompletingRef.current) return;
      isCompletingRef.current = true;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      handleRoutineComplete();
      return;
    }

    const intervalSec = hasMoreSets
      ? item.restSeconds
      : (item.intervalToNextSeconds ?? item.restSeconds ?? 5);

    if (intervalSec > 0) {
      setPhase('rest');
      setRemainingSeconds(intervalSec);
      announcedRefs.current.clear();
      audioEngine.configureAudioSession();

      // Let completion chime (played on time/rep finish) ring cleanly for 480ms before speaking rest notice
      const restVoiceDelayMs = effectiveVoiceSettings.soundEffects !== false ? 480 : 0;

      if (hasMoreSets) {
        hasAnnouncedInRestRef.current = true;
        if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
          if (effectiveVoiceSettings.soundEffects !== false) {
            clearTransitionTimer();
            transitionSpeechTimerRef.current = window.setTimeout(() => {
              audioEngine.playTone(523.25, 180, 'triangle', effectiveVoiceSettings.soundVolume * 0.45);
            }, restVoiceDelayMs);
          }
        } else {
          const targetNotice = `第${currentSet + 1}セット準備`;
          const restCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'rest', {
            targetNotice,
          });
          clearTransitionTimer();
          transitionSpeechTimerRef.current = window.setTimeout(() => {
            audioEngine.speak(restCall, effectiveVoiceSettings, true);
          }, restVoiceDelayMs);
        }
      } else if (hasMoreItems && routine) {
        hasAnnouncedInRestRef.current = true;
        if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
          if (effectiveVoiceSettings.soundEffects !== false) {
            clearTransitionTimer();
            transitionSpeechTimerRef.current = window.setTimeout(() => {
              audioEngine.playTone(523.25, 180, 'triangle', effectiveVoiceSettings.soundVolume * 0.45);
            }, restVoiceDelayMs);
          }
        } else {
          const nextItem = routine.items[nextIdx];
          const nextSets = nextItem.sets || 1;
          const nextSetNotice = nextSets > 1 ? '第1セット' : '';
          const nextDetail = nextItem.type === 'time' ? `${nextItem.durationSeconds}秒` : `${nextItem.targetReps}回`;
          const targetNotice = `次は「${nextItem.name}」${nextSetNotice ? `、${nextSetNotice}` : ''}、${nextDetail}`;
          const restCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'rest', {
            targetNotice,
          });
          clearTransitionTimer();
          transitionSpeechTimerRef.current = window.setTimeout(() => {
            audioEngine.speak(restCall, effectiveVoiceSettings, true);
          }, restVoiceDelayMs);
        }
      }
    } else {
      if (hasMoreSets) {
        startItem(currentIndex, currentSet + 1, item);
      } else if (hasMoreItems && routine) {
        startItem(nextIdx, 1, routine.items[nextIdx]);
      } else {
        handleRoutineComplete();
      }
    }
  };

  const handleRoutineComplete = () => {
    clearTransitionTimer();
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase('finished');
    audioEngine.stopSpeaking();

    // 1. Play triumphant workout completion fanfare to elevate sense of accomplishment
    if (effectiveVoiceSettings.soundEffects !== false) {
      audioEngine.playWorkoutCompleteSound(effectiveVoiceSettings.soundVolume);
    }

    // 2. Confetti explosion
    confetti({
      particleCount: 110,
      spread: 75,
      origin: { y: 0.6 },
    });

    // 3. Voice announcement after fanfare chord settles cleanly
    if (!effectiveVoiceSettings.enabled || effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
      // Fanfare only
    } else {
      const routineName = routine?.name || 'メニュー';
      transitionSpeechTimerRef.current = window.setTimeout(() => {
        const completeCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'completed', { routineName });
        audioEngine.speak(completeCall, effectiveVoiceSettings, true);
      }, 1050);
    }
  };

  if (!isOpen || !routine || !currentItem) return null;

  // Manual tap increment for reps mode
  const handleManualRepTap = () => {
    if (currentItem.type !== 'reps' || phase !== 'active') return;
    const next = currentReps + 1;
    setCurrentReps(next);

    if (next < currentItem.targetReps) {
      audioEngine.speakRepCount(next, currentItem.targetReps, effectiveVoiceSettings);
      return;
    }

    if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only') {
      audioEngine.playRepTone(effectiveVoiceSettings.soundVolume);
    } else {
      const finalCount = audioEngine.getRepPhonetic(next, effectiveVoiceSettings.phraseStyle);
      audioEngine.speak(finalCount, effectiveVoiceSettings, true);
    }

    if (effectiveVoiceSettings.soundEffects !== false) {
      audioEngine.playCompleteChime(effectiveVoiceSettings.soundVolume);
    }

    if (currentItem.sideType !== 'none' && currentSide === 'first') {
      setCurrentSide('second');
      setPhase('side_switch');
      announcedRefs.current.clear();
      if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only' || effectiveVoiceSettings.guidanceAudioMode === 'music_priority') {
        clearTransitionTimer();
        transitionSpeechTimerRef.current = window.setTimeout(() => {
          audioEngine.playSideSwitchChime(effectiveVoiceSettings.soundVolume);
        }, 480);
      } else {
        const sideWord = currentItem.sideType === 'front_back' ? '前後に交代' : '反対側へ交代';
        const sideCall = getCharacterPhrase(effectiveVoiceSettings.voiceCharacter, 'sideSwitch', { sideWord });
        clearTransitionTimer();
        transitionSpeechTimerRef.current = window.setTimeout(() => {
          audioEngine.speak(sideCall, effectiveVoiceSettings, true);
        }, 850);
      }
      const switchSec =
        currentItem.sideSwitchSeconds ??
        effectiveVoiceSettings.defaultSideSwitchSeconds ??
        5;
      setRemainingSeconds(switchSec);
    } else {
      clearTransitionTimer();
      transitionSpeechTimerRef.current = window.setTimeout(() => {
        handleSetComplete(currentItem);
      }, 850);
    }
  };

  const togglePause = () => {
    audioEngine.unlockAudio(effectiveVoiceSettings.iosAudioSessionMode || 'ambient');
    const willPause = !isPaused;
    setIsPaused(willPause);
    if (effectiveVoiceSettings.guidanceAudioMode === 'chime_only' || effectiveVoiceSettings.guidanceAudioMode === 'music_priority') {
      audioEngine.playTone(willPause ? 440 : 587.33, 100, 'triangle', effectiveVoiceSettings.soundVolume * 0.4);
    } else {
      audioEngine.speak(willPause ? '一時停止' : '再開', effectiveVoiceSettings);
    }
  };

  const skipNext = () => {
    const totalSets = currentItem.sets || 1;
    if (currentSet < totalSets) {
      startItem(currentIndex, currentSet + 1, currentItem);
    } else {
      const nextIdx = currentIndex + 1;
      if (nextIdx < routine.items.length) {
        startItem(nextIdx, 1, routine.items[nextIdx]);
      } else {
        handleRoutineComplete();
      }
    }
  };

  const skipPrev = () => {
    if (currentSet > 1) {
      startItem(currentIndex, currentSet - 1, currentItem);
    } else if (currentIndex > 0) {
      const prevItem = routine.items[currentIndex - 1];
      startItem(currentIndex - 1, prevItem.sets || 1, prevItem);
    } else {
      startItem(0, 1, routine.items[0]);
    }
  };

    skipNextRef.current = skipNext;
    skipPrevRef.current = skipPrev;

    const addTime = (delta: number) => {
      setRemainingSeconds((prev) => Math.max(1, prev + delta));
      audioEngine.vibrate(30);
    };

    // Progress metrics
    const totalItems = routine.items.length;
    const totalSets = currentItem.sets || 1;
    const progressRatio = totalItems > 0 ? ((currentIndex + (phase === 'finished' ? 1 : 0)) / totalItems) * 100 : 0;

    // Label for direction
    const getSideBadgeLabel = () => {
      if (currentItem.sideType === 'front_back') {
        return currentSide === 'first' ? '【 前側 】' : '【 後側 】';
      }
      if (currentItem.sideType === 'left_right') {
        return currentSide === 'first' ? '【 右側 】' : '【 左側 】';
      }
      return null;
    };

    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between px-4 sm:px-5 select-none"
        style={{
          paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
          paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
        }}
      >
        {/* Top Header Bar */}
        <div className="w-full max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
              {currentIndex + 1}/{totalItems}
            </div>
            <div>
              <div className="text-xs font-bold text-white truncate max-w-[180px]">
                {routine.name}
              </div>
              <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5 flex-wrap">
                <span>{currentIndex + 1}種目目</span>
                {totalSets > 1 && <span>· セット {currentSet}/{totalSets}</span>}
                <span className="text-slate-500">·</span>
                <span className="text-slate-300 font-sans flex items-center gap-1">
                  <Volume2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate max-w-[110px]">{voiceInfo.name}</span>
                  <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${
                    voiceInfo.isCustom ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {voiceInfo.badge}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Voice Volume Quick Button (20% - 200%) */}
            <button
              type="button"
              onClick={() => setShowVoiceVolumeModal((v) => !v)}
              className={`p-2 rounded-xl border transition-all active:scale-95 flex items-center gap-1.5 text-xs ${
                showVoiceVolumeModal
                  ? 'bg-emerald-500/25 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/40 shadow-sm'
                  : currentVoiceVolume >= 1.2
                  ? 'bg-slate-900 hover:bg-slate-800 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
              }`}
              title="音声ガイドの音量・音量ブースト (20%〜200%)"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono text-[10px] font-bold">
                {Math.round(currentVoiceVolume * 100)}%
              </span>
              {currentVoiceVolume >= 1.2 && (
                <span className="text-[8px] bg-emerald-500/20 text-emerald-300 px-1 py-0.2 rounded font-bold">
                  {currentVoiceVolume >= 1.5 ? '大' : '推'}
                </span>
              )}
            </button>

            {/* Live BGM Mode 1-Tap Toggle (ON / OFF) */}
            <button
              type="button"
              onClick={() => {
                const nextMode = liveBgmMode === 'off' ? 'rhythmic' : 'off';
                handleToggleBgm(nextMode);
              }}
              className={`p-2 rounded-xl border transition-all active:scale-95 flex items-center gap-1.5 text-xs ${
                liveBgmMode !== 'off'
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title={liveBgmMode !== 'off' ? '内蔵BGMをオフにする (Spotify等優先)' : '内蔵BGMをオンにする'}
            >
              {liveBgmMode !== 'off' ? (
                <>
                  <Music className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px] font-bold">BGM ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-[10px] font-bold">BGM OFF</span>
                </>
              )}
            </button>

            {onOpenSmartphoneVoiceGuide && (
              <button
                type="button"
                onClick={onOpenSmartphoneVoiceGuide}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 text-xs"
                title="スマホ音声ガイダンス・テスト"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline text-[10px] font-bold">音声ガイド</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900"
              aria-label="終了"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

      {/* Voice Volume & Booster Drawer / Overlay in Player */}
      {showVoiceVolumeModal && (
        <div className="w-full max-w-md mx-auto my-2 p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-emerald-500/40 shadow-2xl space-y-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>音声ガイドの音量調整</span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    {Math.round(currentVoiceVolume * 100)}%
                  </span>
                  {currentVoiceVolume >= 1.5 ? (
                    <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-bold border border-amber-500/30">
                      特大ブースト
                    </span>
                  ) : currentVoiceVolume >= 1.2 ? (
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold border border-emerald-500/30">
                      音楽に最適(推奨)
                    </span>
                  ) : null}
                </div>
                <div className="text-[10px] text-slate-400">
                  音楽（Spotify等）を流していても声がはっきり通るよう調整できます
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowVoiceVolumeModal(false)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick preset chips */}
          <div className="space-y-1">
            <div className="text-[10px] text-slate-400 font-semibold">ワンタップ音量プリセット:</div>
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
                  onClick={() => handleVolumeChange(chip.v)}
                  className={`py-1.5 rounded-xl text-[10px] font-bold transition-all active:scale-95 ${
                    Math.abs(currentVoiceVolume - chip.v) < 0.03
                      ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                      : 'bg-slate-950/70 hover:bg-slate-800 text-slate-300 border border-slate-800'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fine adjust Slider & Buttons */}
          <div className="space-y-1 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleVolumeChange(currentVoiceVolume - 0.1)}
                className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold active:scale-95"
                title="10%下げる"
              >
                -10%
              </button>
              <input
                type="range"
                min="0.20"
                max="2.00"
                step="0.05"
                value={currentVoiceVolume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="flex-1 accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <button
                type="button"
                onClick={() => handleVolumeChange(currentVoiceVolume + 0.1)}
                className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:bg-slate-800 text-emerald-300 text-xs font-bold active:scale-95"
                title="10%上げる"
              >
                +10%
              </button>
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-mono px-1">
              <span>20% (小)</span>
              <span>100% (標準)</span>
              <span className="text-emerald-400 font-bold">120% (音楽時推奨)</span>
              <span>200% (特大)</span>
            </div>
          </div>

          {/* Live Test Button */}
          <button
            type="button"
            onClick={() => {
              audioEngine.unlockAudio(effectiveVoiceSettings.iosAudioSessionMode || 'ambient');
              audioEngine.testVoiceVolume(currentVoiceVolume, effectiveVoiceSettings);
            }}
            className="w-full h-9 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-98 shadow-sm"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>🔊 試聴テスト（音楽を流しながら音量を確認）</span>
          </button>

          {/* Compact iOS Music Coexistence / Silent-Bypass Toggle */}
          <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => {
                const updated = {
                  ...voiceSettings,
                  iosAudioSessionMode: 'duck' as const,
                  audioSessionPreferenceExplicit: true,
                };
                onUpdateVoiceSettings?.(updated);
                StorageService.saveVoiceSettings(updated);
                audioEngine.unlockAudio('duck');
              }}
              className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border transition-all ${
                voiceSettings.iosAudioSessionMode === 'duck'
                  ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                  : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              🔉 音楽を下げる
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.unlockAudio('ambient');
                const updated = {
                  ...voiceSettings,
                  iosAudioSessionMode: 'ambient' as const,
                  audioSessionPreferenceExplicit: true,
                };
                onUpdateVoiceSettings?.(updated);
                StorageService.saveVoiceSettings(updated);
              }}
              className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border transition-all ${
                (voiceSettings.iosAudioSessionMode || 'ambient') === 'ambient'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              🎵 音楽同時再生 (標準)
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.unlockAudio('playback');
                const updated = {
                  ...voiceSettings,
                  iosAudioSessionMode: 'playback' as const,
                  audioSessionPreferenceExplicit: true,
                };
                onUpdateVoiceSettings?.(updated);
                StorageService.saveVoiceSettings(updated);
              }}
              className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border transition-all ${
                voiceSettings.iosAudioSessionMode === 'playback'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              📱 消音貫通 (単独)
            </button>
          </div>

          {/* Link to Full Music Volume Balance Modal */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
            <span className="text-[10px] text-slate-400">Spotify・効果音・BGMの個別調整</span>
            <button
              type="button"
              onClick={() => {
                setShowVoiceVolumeModal(false);
                setShowFullVolumeBalanceModal(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-850 text-cyan-300 font-bold text-[10px] border border-slate-800 flex items-center gap-1 active:scale-95 transition-all"
            >
              <Sliders className="w-3 h-3 text-cyan-400" />
              <span>詳細音量バランス設定...</span>
            </button>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="w-full max-w-md mx-auto h-1.5 bg-slate-900 rounded-full overflow-hidden my-2">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progressRatio}%` }}
        />
      </div>

      {/* Center Main Stage */}
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col items-center justify-center text-center my-auto">
        {phase === 'finished' ? (
          <div className="space-y-4 py-8 animate-fade-in">
            <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500/30 to-amber-400/20 text-emerald-400 mx-auto flex items-center justify-center shadow-xl shadow-emerald-500/25 border border-emerald-500/30">
              <Trophy className="w-10 h-10 text-amber-300 drop-shadow-md animate-bounce" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-bold tracking-widest text-emerald-400 uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                WORKOUT COMPLETE
              </span>
              <h2 className="text-2xl font-black text-white pt-1">ワークアウト完了！</h2>
            </div>
            <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
              素晴らしい集中力でした！全ての種目をやり遂げ、体がしっかりと整いました。
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2 max-w-xs mx-auto w-full">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playWorkoutCompleteSound(voiceSettings.soundVolume);
                  confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
                }}
                className="w-full sm:w-auto flex-1 h-11 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-750 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md"
                title="達成完了ファンファーレをもう一度再生"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>完了音を再生</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto flex-1 h-11 px-6 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-95 transition-transform flex items-center justify-center"
              >
                閉じる
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Status Phase Kicker */}
            <div className="mb-2 flex items-center justify-center gap-2">
              {phase === 'prep' && (
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full animate-pulse">
                  構えてください (3秒)
                </span>
              )}
              {phase === 'active' && (
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                  {currentItem.type === 'time' ? 'キープ中 (HOLD)' : '動作中 (REPS)'}
                </span>
              )}
              {phase === 'side_switch' && (
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full animate-pulse flex items-center gap-1 mx-auto w-fit">
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>
                    {currentItem.sideType === 'front_back' ? '前後交代！' : '反対側へ交代！'}
                  </span>
                </span>
              )}
              {phase === 'rest' && (
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                  {currentSet < totalSets ? `第${currentSet}セット完了 休憩` : '次の種目までの間隔'}
                </span>
              )}

              {/* Set indicator tag */}
              {totalSets > 1 && phase !== 'rest' && (
                <span className="text-xs font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full font-mono">
                  Set {currentSet}/{totalSets}
                </span>
              )}
            </div>

            {/* Exercise Name / Interval Display */}
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight px-4">
              {phase === 'rest'
                ? currentSet < totalSets
                  ? `${currentItem.name} (第${currentSet + 1}セットへ)`
                  : '次の種目までの間隔'
                : currentItem.name}
            </h2>

            {/* Next set preview card during set-to-set rest */}
            {phase === 'rest' && currentSet < totalSets && (
              <div className="mt-2.5 px-3.5 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 max-w-sm mx-auto shadow-sm">
                <div className="flex items-center gap-2 min-w-0 text-left">
                  <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-emerald-400 font-semibold truncate">
                      次のセット:
                    </div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{currentItem.name}</span>
                      <span className="font-mono text-emerald-300 text-[11px] shrink-0">
                        (第{currentSet + 1}セット / 全{totalSets}セット)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Side Indicator Badge (左右 or 前後) */}
            {currentItem.sideType !== 'none' && phase !== 'rest' && (
              <div className="mt-1 text-xs font-bold text-amber-300 flex items-center justify-center gap-1">
                <span>{getSideBadgeLabel()}</span>
              </div>
            )}

            {currentItem.notes && phase === 'active' && (
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                {currentItem.notes}
              </p>
            )}

            {/* Big Digit Visuals */}
            <div
              onClick={currentItem.type === 'reps' && phase === 'active' ? handleManualRepTap : undefined}
              className={`my-5 w-60 h-60 sm:w-64 sm:h-64 rounded-3xl flex flex-col items-center justify-center border transition-all ${
                currentItem.type === 'reps' && phase === 'active'
                  ? 'cursor-pointer bg-slate-900/90 hover:bg-slate-850 active:scale-98 border-emerald-500/40'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              {currentItem.type === 'time' || phase === 'prep' || phase === 'side_switch' || phase === 'rest' ? (
                <>
                  <div className="font-mono text-7xl font-black text-white tracking-tight tabular-nums">
                    {remainingSeconds}
                    <span className="text-2xl font-sans text-slate-400 font-medium ml-1">秒</span>
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-1">
                    {phase === 'prep'
                      ? '開始まで'
                      : phase === 'side_switch'
                      ? currentItem.sideType === 'front_back' ? '前後の交代時間' : '左右の交代時間'
                      : phase === 'rest'
                      ? currentSet < totalSets ? 'セット間休憩 残り' : '次の種目までの間隔'
                      : 'キープ残り時間'}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-mono text-7xl font-black text-white tracking-tight tabular-nums">
                    {currentReps}
                    <span className="text-2xl font-sans text-slate-400 font-medium ml-1">
                      / {currentItem.targetReps}
                    </span>
                  </div>
                  <div className="text-xs text-emerald-400 font-medium mt-2 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>画面タップで+1＆音声読み上げ</span>
                  </div>
                </>
              )}
            </div>

            {/* Fine adjust for time */}
            {phase === 'active' && currentItem.type === 'time' && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => addTime(-5)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-800 active:scale-95"
                >
                  -5秒
                </button>
                <button
                  onClick={() => addTime(10)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-800 active:scale-95"
                >
                  +10秒
                </button>
              </div>
            )}

            {/* Live speed / pace adjust for reps */}
            {phase === 'active' && currentItem.type === 'reps' && (
              <div className="flex flex-col items-center gap-1.5 my-1">
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                  <span>読み上げスピード: 1回あたり</span>
                  <span className="font-mono font-bold text-cyan-300 text-xs">{liveRepPace}秒</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setLiveRepPace((p) => Math.max(1.0, Math.round((p - 0.5) * 10) / 10))}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[11px] font-bold text-slate-300 active:scale-95"
                    title="0.5秒速く"
                  >
                    -0.5s
                  </button>
                  {[1.5, 2.0, 3.0, 4.0].map((p) => (
                    <button
                      key={p}
                      onClick={() => setLiveRepPace(p)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        liveRepPace === p
                          ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                          : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {p}s
                    </button>
                  ))}
                  <button
                    onClick={() => setLiveRepPace((p) => Math.min(8.0, Math.round((p + 0.5) * 10) / 10))}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[11px] font-bold text-slate-300 active:scale-95"
                    title="0.5秒ゆっくり"
                  >
                    +0.5s
                  </button>
                </div>
              </div>
            )}

            {/* Fine adjust for side switch */}
            {phase === 'side_switch' && (
              <div className="flex items-center justify-center gap-2 mt-2">
                <button
                  onClick={() => setRemainingSeconds((s) => Math.max(1, s - 2))}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-800 active:scale-95"
                >
                  -2秒 (早める)
                </button>
                <button
                  onClick={() => setRemainingSeconds((s) => s + 3)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-amber-300 text-xs font-semibold hover:bg-slate-800 active:scale-95"
                >
                  +3秒 (延長)
                </button>
              </div>
            )}

            {/* Fine adjust for preparation / posture time */}
            {phase === 'prep' && (
              <div className="flex flex-col items-center gap-1.5 my-1">
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>構え・準備時間:</span>
                  <span className="font-mono font-bold text-emerald-300 text-xs">{remainingSeconds}秒</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setRemainingSeconds((s) => Math.max(1, s - 2))}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[11px] font-bold text-slate-300 active:scale-95"
                    title="2秒早める"
                  >
                    -2s
                  </button>
                  {[3, 5, 8, 10].map((s) => (
                    <button
                      key={s}
                      onClick={() => setRemainingSeconds(s)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        remainingSeconds === s
                          ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                          : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {s}秒
                    </button>
                  ))}
                  <button
                    onClick={() => setRemainingSeconds((s) => s + 3)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[11px] font-bold text-emerald-400 active:scale-95"
                    title="3秒延長する"
                  >
                    +3s
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Control Bar */}
      {phase !== 'finished' && (
        <div className="w-full max-w-md mx-auto space-y-3">
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={skipPrev}
              disabled={currentIndex === 0 && currentSet === 1}
              className="h-12 rounded-2xl bg-slate-900 hover:bg-slate-850 disabled:opacity-30 border border-slate-800 text-slate-300 flex items-center justify-center active:scale-95 transition-transform"
              title="前のセット・種目へ"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              onClick={togglePause}
              className={`col-span-2 h-12 rounded-2xl font-bold text-sm flex items-center justify-center transition-transform active:scale-95 ${
                isPaused
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20'
              }`}
            >
              {isPaused ? (
                <>
                  <Play className="w-4 h-4 mr-1.5 fill-current" /> 再開
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 mr-1.5 fill-current" /> 一時停止
                </>
              )}
            </button>

            <button
              onClick={skipNext}
              className="h-12 rounded-2xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 flex items-center justify-center active:scale-95 transition-transform"
              title="次のセット・種目へスキップ"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Full Music & Voice Volume Balance Modal */}
      <MusicVolumeBalanceModal
        isOpen={showFullVolumeBalanceModal}
        onClose={() => setShowFullVolumeBalanceModal(false)}
        voiceSettings={effectiveVoiceSettings}
        onUpdateVoiceSettings={(updated) => {
          if (onUpdateVoiceSettings) {
            onUpdateVoiceSettings(updated);
          }
          if (updated.speechVolume !== undefined) {
            setCurrentVoiceVolume(updated.speechVolume);
          }
        }}
      />
    </div>
  );
};
