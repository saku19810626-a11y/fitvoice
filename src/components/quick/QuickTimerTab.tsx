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
  Clock,
  Layers,
  Gauge,
  Smartphone,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { VoiceSettings, SideType } from '../../types';
import { audioEngine, getCharacterPhrase, getCountdownPhrase } from '../../utils/audioEngine';
import { TimePickerModal } from '../common/TimePickerModal';
import { RepsPickerModal } from '../common/RepsPickerModal';

interface QuickTimerTabProps {
  voiceSettings: VoiceSettings;
  onOpenSmartphoneVoiceGuide?: () => void;
}

export const QuickTimerTab: React.FC<QuickTimerTabProps> = ({
  voiceSettings,
  onOpenSmartphoneVoiceGuide,
}) => {
  const [subMode, setSubMode] = useState<'time' | 'reps'>('time');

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
      if (voiceSettings.keepScreenAwake) audioEngine.enableWakeLock();
      audioEngine.configureAudioSession();
      audioEngine.setConstantVolumeMode(true);
      if (voiceSettings.bgmMode && voiceSettings.bgmMode !== 'off') {
        audioEngine.startBackgroundAudioSession('FITVOICE クイックタイマー', 'クイックトレーニング');
        audioEngine.startBgm(voiceSettings.bgmMode, voiceSettings.bgmVolume ?? 0.25);
      } else if (audioEngine.isBgmPlaying()) {
        audioEngine.stopBgm();
      }
    } else {
      audioEngine.releaseWakeLock();
      if (voiceSettings.bgmMode && voiceSettings.bgmMode !== 'off') {
        audioEngine.stopBackgroundAudioSession();
      }
    }

    return () => {
      audioEngine.releaseWakeLock();
      if (voiceSettings.bgmMode && voiceSettings.bgmMode !== 'off') {
        audioEngine.stopBackgroundAudioSession();
      }
    };
  }, [isTimerRunning, isAutoPacing, voiceSettings.keepScreenAwake, voiceSettings.bgmMode, voiceSettings.bgmVolume]);

  // ==========================================
  // Time Mode Logic
  // ==========================================
  const startTimer = () => {
    // If resuming from pause:
    if (timerPhase !== 'idle' && !isTimerRunning) {
      setIsTimerRunning(true);
      audioEngine.speak('再開', voiceSettings);
      return;
    }

    // Fresh start:
    setIsTimerRunning(true);
    announcedRefs.current.clear();

    if (prepSeconds > 0) {
      setTimerPhase('prep');
      setRemainingSeconds(prepSeconds);
      const setNotice = setsCount > 1 ? `第${currentSet}セット` : '';
      const prepCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'prep', {
        itemName: 'キープタイマー',
        setNotice,
        detail: `${targetSeconds}秒`,
      });
      audioEngine.speak(prepCall, voiceSettings, true);
    } else {
      setTimerPhase('active');
      setRemainingSeconds(targetSeconds);
      const startCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'start');
      audioEngine.speak(startCall, voiceSettings, true);
    }
  };

  const skipPrep = () => {
    if (timerPhase !== 'prep') return;
    audioEngine.playCountdownTone(true, voiceSettings.soundVolume);
    const startCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'start');
    audioEngine.speak(startCall, voiceSettings, true);
    setTimerPhase('active');
    setRemainingSeconds(targetSeconds);
    announcedRefs.current.clear();
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
    audioEngine.speak('一時停止', voiceSettings);
  };

  const resetTimer = (newSec?: number) => {
    setIsTimerRunning(false);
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
          const next = prev - 1;
          if (next <= 3 && next >= 1) {
            audioEngine.playCountdownTone(false, voiceSettings.soundVolume);
            if (voiceSettings.announceMilestones) {
              const countCall = getCountdownPhrase(voiceSettings.voiceCharacter, next);
              audioEngine.speak(countCall, voiceSettings, true);
            }
          }
          if (next <= 0) {
            audioEngine.playCountdownTone(true, voiceSettings.soundVolume);
            const startCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'start');
            audioEngine.speak(startCall, voiceSettings, true);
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
          if (next <= 3 && next >= 1) {
            audioEngine.playCountdownTone(false, voiceSettings.soundVolume);
          }
          if (next <= 0) {
            setIsResting(false);
            const nextSetNum = currentSet + 1;
            setCurrentSet(nextSetNum);
            setCurrentSide('first');
            announcedRefs.current.clear();

            if (prepSeconds > 0) {
              setTimerPhase('prep');
              const setNotice = `第${nextSetNum}セット`;
              const prepCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'prep', {
                itemName: 'キープタイマー',
                setNotice,
                detail: `${targetSeconds}秒`,
              });
              audioEngine.speak(prepCall, voiceSettings, true);
              return prepSeconds;
            } else {
              audioEngine.speak(`第 ${nextSetNum} セット、スタート！`, voiceSettings);
              return targetSeconds;
            }
          }
          return next;
        }

        // Halfway
        if (next === Math.floor(targetSeconds / 2) && !announcedRefs.current.has('half')) {
          announcedRefs.current.add('half');
          if (voiceSettings.announceMilestones) {
            const halfCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'half');
            audioEngine.speak(halfCall, voiceSettings, false);
          }
        }

        // 10s left
        if (next === 10 && !announcedRefs.current.has('10s') && targetSeconds > 18) {
          announcedRefs.current.add('10s');
          if (voiceSettings.announceMilestones) {
            const tenCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'tenSec');
            audioEngine.speak(tenCall, voiceSettings, false);
          }
        }

        // 3, 2, 1
        if (next <= 3 && next >= 1) {
          audioEngine.playCountdownTone(false, voiceSettings.soundVolume);
          if (voiceSettings.announceMilestones) {
            const countCall = getCountdownPhrase(voiceSettings.voiceCharacter, next);
            audioEngine.speak(countCall, voiceSettings, true);
          }
        }

        // Finish current side or set
        if (next <= 0) {
          audioEngine.playCompleteChime(voiceSettings.soundVolume);

          // Handle 2nd side if sideType is active
          if (sideType !== 'none' && currentSide === 'first') {
            const sideWord = sideType === 'front_back' ? '前後に交代' : '反対側へ交代';
            const switchCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'sideSwitch', { sideWord });
            audioEngine.speak(switchCall, voiceSettings);
            setCurrentSide('second');
            announcedRefs.current.clear();

            setTimeout(() => {
              const startCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'start');
              audioEngine.speak(startCall, voiceSettings);
            }, sideSwitchSeconds * 1000);

            return targetSeconds;
          }

          // Both sides done for this set
          if (currentSet < setsCount) {
            // Rest before next set
            setIsResting(true);
            announcedRefs.current.clear();
            const targetNotice = `次は第 ${currentSet + 1} セット`;
            const restCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'rest', {
              targetNotice,
              intervalSec: restSeconds,
            });
            audioEngine.speak(restCall, voiceSettings);
            return restSeconds;
          } else {
            // All sets done
            setIsTimerRunning(false);
            setTimerPhase('idle');
            const completeCall = getCharacterPhrase(voiceSettings.voiceCharacter, 'completed', { routineName: 'クイックタイマー' });
            audioEngine.speak(completeCall, voiceSettings);
            return 0;
          }
        }

        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, timerPhase, isResting, targetSeconds, prepSeconds, sideType, currentSide, currentSet, setsCount, restSeconds, voiceSettings, sideSwitchSeconds]);

  // ==========================================
  // Reps Mode Logic
  // ==========================================
  const handleRepTap = () => {
    if (isAutoPacing) return;
    const next = currentReps + 1;
    setCurrentReps(next);
    audioEngine.speakRepCount(next, targetReps, voiceSettings);

    if (next >= targetReps && targetReps > 0) {
      audioEngine.playCompleteChime(voiceSettings.soundVolume);
    }
  };

  const toggleAutoPacer = () => {
    if (!isAutoPacing) {
      setIsAutoPacing(true);
      audioEngine.speak('自動ペースを開始します', voiceSettings);
    } else {
      setIsAutoPacing(false);
      audioEngine.speak('一時停止', voiceSettings);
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
        audioEngine.speakRepCount(next, targetReps, voiceSettings);
        if (next >= targetReps && targetReps > 0) {
          setIsAutoPacing(false);
          audioEngine.playCompleteChime(voiceSettings.soundVolume);
        }
        return next;
      });
    }, intervalMs);

    return () => {
      if (pacerRef.current) clearInterval(pacerRef.current);
    };
  }, [isAutoPacing, paceSeconds, targetReps, voiceSettings]);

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
    </div>
  );
};
