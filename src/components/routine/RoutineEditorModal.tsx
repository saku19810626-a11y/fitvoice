import React, { useState, useEffect, useRef } from 'react';
import { VOICE_OPTIONS } from '../../utils/voices';
import {
  X,
  Plus,
  Trash2,
  Clock,
  RotateCcw,
  MoveUp,
  MoveDown,
  ArrowRightLeft,
  Timer,
  Hash,
  Layers,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  Gauge,
  Volume2,
  Sliders,
  Check,
  CheckCircle2,
} from 'lucide-react';
import {
  CustomRoutine,
  RoutineExerciseItem,
  ItemType,
  SideType,
  RoutineVoiceOverride,
  VoiceSettings,
  PhraseStyle,
} from '../../types';
import { TimePickerModal } from '../common/TimePickerModal';
import { RepsPickerModal } from '../common/RepsPickerModal';
import {
  audioEngine,
  getVoicePreset,
} from '../../utils/audioEngine';

interface RoutineEditorModalProps {
  routine?: CustomRoutine | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (routine: CustomRoutine) => void;
  onDelete?: (id: string) => void;
  voiceSettings?: VoiceSettings;
}

// Quick suggested exercises for 1-tap addition
const QUICK_TEMPLATES: Array<{
  name: string;
  type: ItemType;
  durationSeconds: number;
  targetReps: number;
  sets: number;
  sideType: SideType;
  restSeconds: number;
  intervalToNextSeconds: number;
}> = [
  { name: 'フロントプランク', type: 'time', durationSeconds: 30, targetReps: 10, sets: 2, sideType: 'none', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: 'サイドプランク', type: 'time', durationSeconds: 30, targetReps: 10, sets: 1, sideType: 'left_right', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: '股関節・腸腰筋ストレッチ', type: 'time', durationSeconds: 30, targetReps: 10, sets: 1, sideType: 'front_back', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: 'キャット＆カウ', type: 'reps', durationSeconds: 30, targetReps: 10, sets: 2, sideType: 'none', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: 'バードドッグ', type: 'reps', durationSeconds: 30, targetReps: 10, sets: 1, sideType: 'left_right', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: '太もも裏ストレッチ', type: 'time', durationSeconds: 30, targetReps: 10, sets: 1, sideType: 'left_right', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: '体側・胸郭ひねり', type: 'time', durationSeconds: 30, targetReps: 10, sets: 1, sideType: 'left_right', restSeconds: 10, intervalToNextSeconds: 5 },
  { name: 'ドローイン呼吸キープ', type: 'time', durationSeconds: 30, targetReps: 10, sets: 2, sideType: 'none', restSeconds: 10, intervalToNextSeconds: 5 },
];

export const RoutineEditorModal: React.FC<RoutineEditorModalProps> = ({
  routine,
  isOpen,
  onClose,
  onSave,
  onDelete,
  voiceSettings,
}) => {
  const [name, setName] = useState('');
  const [voiceId, setVoiceId] = useState<string>('auto');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<RoutineExerciseItem[]>([]);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Routine Specific Voice Settings state
  const [useCustomVoice, setUseCustomVoice] = useState(false);
  const [voiceCharacter, setVoiceCharacter] = useState('natural');
  const [voiceURI, setVoiceURI] = useState('');
  const [speechRate, setSpeechRate] = useState(1.15);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [phraseStyle, setPhraseStyle] = useState<PhraseStyle>('japanese_number');
  const [showVoiceSection, setShowVoiceSection] = useState(false);
  const [showAdvancedVoice, setShowAdvancedVoice] = useState(false);
  const [showAllVoices, setShowAllVoices] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingVoiceTest, setIsPlayingVoiceTest] = useState(false);

  // Time Picker Modal states
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [timePickerTarget, setTimePickerTarget] = useState<{
    index: number;
    field: 'duration' | 'rest' | 'interval';
  } | null>(null);

  // Reps Picker Modal states
  const [repsPickerOpen, setRepsPickerOpen] = useState(false);
  const [repsPickerIndex, setRepsPickerIndex] = useState<number | null>(null);

  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  // Synchronize form state whenever isOpen or routine prop changes
  // 編集画面を開いている間は背面のページを完全に固定（iPhoneでスクロール時に画面がぶれるのを防ぐ）
  // ※ iPhoneのSafariは overflow:hidden だけでは背面が動くため、position:fixed で固定する
  useEffect(() => {
    if (!isOpen) return;
    const { body, documentElement: html } = document;
    const scrollY = window.scrollY;
    const prev = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
      htmlOverflow: html.style.overflow,
    };
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    html.style.overflow = 'hidden';
    return () => {
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.overflow = prev.overflow;
      html.style.overflow = prev.htmlOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setIsConfirmDeleteOpen(false);
      setShowTemplates(false);

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setAvailableVoices(window.speechSynthesis.getVoices());
      }

      if (routine) {
        setName(routine.name);
        setVoiceId(routine.voiceId || 'auto');
        setDescription(routine.description || '');
        setItems(
          (routine.items || []).map((it) => ({
            ...it,
            sets: it.sets || 1,
            sideType: it.sideType || 'none',
            sideSwitchSeconds: it.sideSwitchSeconds ?? 5,
            intervalToNextSeconds: it.intervalToNextSeconds ?? it.restSeconds ?? 5,
          }))
        );

        // Populate voice state from routine if custom, else inherit app settings
        if (routine.voice && routine.voice.useCustomVoice) {
          setUseCustomVoice(true);
          setVoiceCharacter(routine.voice.voiceCharacter || 'natural');
          setVoiceURI(routine.voice.voiceURI || '');
          setSpeechRate(routine.voice.speechRate ?? 1.15);
          setSpeechPitch(routine.voice.speechPitch ?? 1.0);
          setPhraseStyle(routine.voice.phraseStyle || 'japanese_number');
          setShowVoiceSection(true);
        } else {
          setUseCustomVoice(false);
          setVoiceCharacter(voiceSettings?.voiceCharacter || 'natural');
          setVoiceURI(voiceSettings?.voiceURI || '');
          setSpeechRate(voiceSettings?.speechRate ?? 1.15);
          setSpeechPitch(voiceSettings?.speechPitch ?? 1.0);
          setPhraseStyle(voiceSettings?.phraseStyle || 'japanese_number');
          setShowVoiceSection(false);
        }
      } else {
        setName('');
      setVoiceId('auto');
        setDescription('');
        setUseCustomVoice(false);
        setVoiceCharacter(voiceSettings?.voiceCharacter || 'natural');
        setVoiceURI(voiceSettings?.voiceURI || '');
        setSpeechRate(voiceSettings?.speechRate ?? 1.15);
        setSpeechPitch(voiceSettings?.speechPitch ?? 1.0);
        setPhraseStyle(voiceSettings?.phraseStyle || 'japanese_number');
        setShowVoiceSection(false);
        setItems([
          {
            id: `item-${Date.now()}-1`,
            name: '',
            type: 'time',
            durationSeconds: 20,
            targetReps: 10,
            secondsPerRep: 3,
            sets: 1,
            sideType: 'none',
            sideSwitchSeconds: 5,
            restSeconds: 10,
            intervalToNextSeconds: 5,
            notes: '',
          },
        ]);
      }
    }
  }, [isOpen, routine, voiceSettings]);

  if (!isOpen) return null;

  const addItem = (type: ItemType = 'time', customValues?: Partial<RoutineExerciseItem>) => {
    const newId = `item-${Date.now()}-${items.length + 1}`;
    const newItem: RoutineExerciseItem = {
      id: newId,
      name: customValues?.name ?? '', // 空欄状態で追加
      type,
      durationSeconds: customValues?.durationSeconds ?? 20,
      targetReps: customValues?.targetReps ?? 10,
      secondsPerRep: customValues?.secondsPerRep ?? 3,
      sets: customValues?.sets ?? 1,
      sideType: customValues?.sideType ?? 'none',
      sideSwitchSeconds: customValues?.sideSwitchSeconds ?? 5,
      restSeconds: customValues?.restSeconds ?? 10,
      intervalToNextSeconds: customValues?.intervalToNextSeconds ?? 5,
      notes: customValues?.notes ?? '',
    };

    setItems((prev) => [...prev, newItem]);
    audioEngine.vibrate(20);

    // Auto-scroll and auto-focus the input
    setTimeout(() => {
      bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const el = document.getElementById(`item-name-input-${newId}`) as HTMLInputElement | null;
      if (el) {
        el.focus();
      }
    }, 80);
  };

  const addFromTemplate = (template: typeof QUICK_TEMPLATES[0]) => {
    addItem(template.type, {
      name: template.name,
      durationSeconds: template.durationSeconds,
      targetReps: template.targetReps,
      sets: template.sets,
      sideType: template.sideType,
      restSeconds: template.restSeconds,
      intervalToNextSeconds: template.intervalToNextSeconds ?? 5,
    });
  };

  const updateItem = (index: number, patch: Partial<RoutineExerciseItem>) => {
    const updated = [...items];
    updated[index] = { ...updated[index], ...patch };
    setItems(updated);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
    audioEngine.vibrate(20);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setItems(updated);
    audioEngine.vibrate(20);
  };

  const openDurationPicker = (index: number) => {
    setTimePickerTarget({ index, field: 'duration' });
    setTimePickerOpen(true);
  };

  const openRestPicker = (index: number) => {
    setTimePickerTarget({ index, field: 'rest' });
    setTimePickerOpen(true);
  };

  const openIntervalPicker = (index: number) => {
    setTimePickerTarget({ index, field: 'interval' });
    setTimePickerOpen(true);
  };

  const openRepsPicker = (index: number) => {
    setRepsPickerIndex(index);
    setRepsPickerOpen(true);
  };

  const handleTimePickerSelect = (seconds: number) => {
    if (!timePickerTarget) return;
    if (timePickerTarget.field === 'duration') {
      updateItem(timePickerTarget.index, { durationSeconds: seconds });
    } else if (timePickerTarget.field === 'rest') {
      updateItem(timePickerTarget.index, { restSeconds: seconds });
    } else if (timePickerTarget.field === 'interval') {
      updateItem(timePickerTarget.index, { intervalToNextSeconds: seconds });
    }
  };

  const handleRepsPickerSelect = (reps: number) => {
    if (repsPickerIndex === null) return;
    updateItem(repsPickerIndex, { targetReps: reps });
  };

  const isMaleSelected =
    (speechPitch && speechPitch <= 0.8) ||
    voiceCharacter === 'strict' ||
    voiceCharacter === 'energetic' ||
    (voiceURI && voiceURI.toLowerCase().includes('otoya'));

  const isFemaleSelected =
    !isMaleSelected &&
    ((speechPitch && speechPitch >= 1.08) ||
      (voiceURI &&
        (voiceURI.toLowerCase().includes('kyoko') ||
          voiceURI.toLowerCase().includes('female'))));

  const isStandardSelected = !isMaleSelected && !isFemaleSelected;

  const handleSelectStandard = () => {
    setVoiceCharacter('natural');
    setVoiceURI('');
    setSpeechPitch(1.0);
    setSpeechRate(1.05);
    setUseCustomVoice(true);
    handleTestRoutineVoice('natural', 1.05, 1.0);
  };

  const handleSelectMale = () => {
    const maleVoice = audioEngine.findMaleJapaneseVoice(availableVoices);
    setVoiceCharacter('strict');
    setVoiceURI(maleVoice ? maleVoice.voiceURI : '');
    setSpeechPitch(0.70);
    setSpeechRate(1.05);
    setUseCustomVoice(true);
    handleTestRoutineVoice('strict', 1.05, 0.70);
  };

  const handleSelectFemale = () => {
    const femaleVoice = audioEngine.findFemaleJapaneseVoice(availableVoices);
    setVoiceCharacter('natural');
    setVoiceURI(femaleVoice ? femaleVoice.voiceURI : '');
    setSpeechPitch(1.10);
    setSpeechRate(1.05);
    setUseCustomVoice(true);
    handleTestRoutineVoice('natural', 1.05, 1.10);
  };

  const handleApplyVoicePreset = (presetId: string) => {
    const preset = getVoicePreset(presetId);
    setVoiceCharacter(preset.id);
    setSpeechRate(preset.speechRate);
    setSpeechPitch(preset.speechPitch);
    setUseCustomVoice(true);

    handleTestRoutineVoice(preset.id, preset.speechRate, preset.speechPitch);
  };

  const handleTestRoutineVoice = (
    charId = voiceCharacter,
    rate = speechRate,
    pitch = speechPitch
  ) => {
    audioEngine.unlockAudio();
    setIsPlayingVoiceTest(true);
    const testOverride: RoutineVoiceOverride = {
      useCustomVoice: true,
      voiceCharacter: charId,
      voiceURI,
      speechRate: rate,
      speechPitch: pitch,
      phraseStyle,
    };
    audioEngine.previewRoutineVoice(
      name || 'このメニュー',
      testOverride,
      voiceSettings
    );
    setTimeout(() => setIsPlayingVoiceTest(false), 2800);
  };

  const handleSaveSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    const cleanName = name.trim();
    if (!cleanName) {
      setValidationError('メニュー名を入力してください');
      const el = document.getElementById('routine-name-input');
      if (el) el.focus();
      return;
    }

    if (items.length === 0) {
      setValidationError('少なくとも1つの種目を追加してください');
      return;
    }

    // Auto-clean exercise names and strictly sanitize numeric fields (sets, duration, reps, rest, intervals)
    const cleanedItems: RoutineExerciseItem[] = items.map((it, idx) => ({
      ...it,
      id: it.id || `item-${Date.now()}-${idx + 1}`,
      name: it.name.trim() || `種目 ${idx + 1}`,
      notes: it.notes ? it.notes.trim() : '',
      sets: Math.max(1, parseInt(String(it.sets), 10) || 1),
      durationSeconds: Math.max(1, parseInt(String(it.durationSeconds), 10) || 20),
      targetReps: Math.max(1, parseInt(String(it.targetReps), 10) || 10),
      secondsPerRep: Math.max(0.5, parseFloat(String(it.secondsPerRep)) || 3),
      sideType: it.sideType || 'none',
      sideSwitchSeconds: Math.max(1, parseInt(String(it.sideSwitchSeconds ?? 5), 10)),
      restSeconds: Math.max(0, parseInt(String(it.restSeconds ?? 5), 10)),
      intervalToNextSeconds: Math.max(
        0,
        parseInt(String(it.intervalToNextSeconds ?? it.restSeconds ?? 5), 10)
      ),
    }));

    const voiceOverride: RoutineVoiceOverride = {
      useCustomVoice,
      voiceCharacter,
      voiceURI,
      speechRate,
      speechPitch,
      phraseStyle,
    };

    const now = Date.now();
    const savedRoutine: CustomRoutine = {
      id: routine?.id || `routine-${now}`,
      name: cleanName,
      description: description.trim() || undefined,
      voiceId: voiceId === 'auto' ? undefined : voiceId,
      createdAt: routine?.createdAt || now,
      updatedAt: now,
      items: cleanedItems,
      voice: voiceOverride,
    };

    onSave(savedRoutine);
    onClose();
  };

  const handleDeleteRoutineClick = () => {
    if (routine && onDelete) {
      onDelete(routine.id);
      onClose();
    }
  };

  const formatSecondsText = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m > 0) {
      return `${m}分${s > 0 ? `${s}秒` : ''}`;
    }
    return `${s}秒`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900 sm:bg-slate-950/80 sm:backdrop-blur-sm flex items-stretch overscroll-none sm:items-center justify-center p-0 sm:p-4"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="w-full max-w-lg h-full sm:h-auto sm:max-h-[95vh] flex flex-col bg-slate-900 sm:border border-slate-800 rounded-none sm:rounded-3xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900">
          <div>
            <h2 className="text-lg font-bold text-white">
              {routine ? 'メニューを編集' : 'メニュー新規作成'}
            </h2>
            <p className="text-[13px] text-slate-400">
              種目名、秒数・回数、セット数、交代を自由に設定
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================
            FIXED / STICKY ADD TOOLBAR (スクロール不要で常に即時追加可能)
           ======================================================== */}
        <div className="px-4 py-2.5 bg-slate-950/95 border-b border-slate-800 shrink-0 z-10 space-y-2">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-200">
                種目追加 ({items.length}件)
              </span>
            </div>

            {/* Quick Add Buttons: Fixed at the top! */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => addItem('time')}
                className="h-12 px-2 justify-center rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-sm font-bold flex items-center gap-1 active:scale-95 transition-all shadow-sm"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>時間で追加</span>
              </button>

              <button
                type="button"
                onClick={() => addItem('reps')}
                className="h-12 px-2 justify-center rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-sm font-bold flex items-center gap-1 active:scale-95 transition-all shadow-sm"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>回数で追加</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTemplates(!showTemplates)}
                className={`h-12 px-2 justify-center rounded-xl text-sm font-semibold flex items-center gap-1 border transition-all ${
                  showTemplates
                    ? 'bg-amber-500/25 border-amber-500/50 text-amber-300'
                    : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                }`}
                title="定番種目から選んで1タップ追加"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>定番</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showTemplates ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Quick Preset Templates Drawer (スクロールせず1タップで追加可能) */}
          {showTemplates && (
            <div className="pt-1 pb-1 animate-in fade-in duration-200">
              <div className="text-xs font-semibold text-slate-400 mb-1.5">
                タップして即座に種目を追加（初期値が自動設定されます）:
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {QUICK_TEMPLATES.map((tmpl) => (
                  <button
                    type="button"
                    key={tmpl.name}
                    onClick={() => addFromTemplate(tmpl)}
                    className="shrink-0 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-750 text-slate-200 text-xs font-medium flex items-center gap-1 active:scale-95 transition-transform"
                  >
                    <Plus className="w-3 h-3 text-emerald-400" />
                    <span>{tmpl.name}</span>
                    <span className="text-xs text-slate-400 font-mono">
                      ({tmpl.type === 'time' ? `${tmpl.durationSeconds}秒` : `${tmpl.targetReps}回`})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-5" style={{ WebkitOverflowScrolling: 'touch', transform: 'translateZ(0)', willChange: 'scroll-position' }}>
          {/* Routine Name & Description */}
          <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-850">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                メニュー名 * (自由に入力)
              </label>
              <input
                id="routine-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="例: 夜のおやすみストレッチ、体幹5分ルーティン"
                className={`w-full px-3 py-2.5 rounded-xl bg-slate-900 border text-sm text-white placeholder-slate-500 focus:outline-none font-bold ${
                  validationError ? 'border-red-500 focus:border-red-400' : 'border-slate-750 focus:border-emerald-500'
                }`}
              />
              {validationError && (
                <p className="text-xs text-red-400 font-bold mt-1.5 flex items-center gap-1">
                  <span>⚠</span> {validationError}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 block mb-2">声</label>
              <div className="grid grid-cols-2 gap-2">
                {[{ id: 'auto', name: 'おまかせ', desc: '音声設定で選んだ声' }, ...VOICE_OPTIONS].map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVoiceId(v.id)}
                    className={`text-left p-2.5 rounded-xl border-2 transition-all active:scale-[0.98] ${
                      voiceId === v.id ? 'bg-emerald-500/15 border-emerald-500' : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className={`text-sm font-bold ${voiceId === v.id ? 'text-emerald-300' : 'text-slate-200'}`}>
                      {voiceId === v.id ? '✓ ' : ''}
                      {v.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{v.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                メモ・説明 (任意)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="例: 股関節と腰回りを緩めて体幹を引き締める"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-750 text-base text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Routine Voice Guidance Settings Section */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <Volume2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>このメニューの音声ガイダンス</span>
                    <span
                      className={`text-[13px] px-1.5 py-0.2 rounded font-bold ${
                        useCustomVoice
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {useCustomVoice ? '個別設定' : '共通設定'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {useCustomVoice
                      ? `${getVoicePreset(voiceCharacter).name} (${speechRate}x)`
                      : `アプリ標準（${getVoicePreset(voiceSettings?.voiceCharacter).name}）を使用中`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleTestRoutineVoice()}
                  disabled={isPlayingVoiceTest}
                  className="px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-[13px] font-bold flex items-center gap-1 active:scale-95 transition-all"
                  title="音声を試聴"
                >
                  <Volume2 className="w-3 h-3 text-emerald-400" />
                  <span>{isPlayingVoiceTest ? '再生中...' : '試聴'}</span>
                </button>
              </div>
            </div>

            {/* Expandable Voice Configuration Drawer */}
            {false && (
              <div className="pt-2 border-t border-slate-800 space-y-3.5 animate-in fade-in">
                {/* Standard vs Custom Mode Switch */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUseCustomVoice(false)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      !useCustomVoice
                        ? 'bg-emerald-500/15 border-emerald-500/60 shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-white">アプリ標準</span>
                      {!useCustomVoice && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      設定画面の共通音声
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUseCustomVoice(true)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      useCustomVoice
                        ? 'bg-emerald-500/15 border-emerald-500/60 shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-white">個別カスタム</span>
                      {useCustomVoice && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      このメニュー専用指定
                    </p>
                  </button>
                </div>

                {/* Simple 3 Voice Tones */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>声の種類（トーン）:</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleSelectStandard}
                      className={`p-2.5 rounded-xl text-center border transition-all active:scale-[0.98] ${
                        useCustomVoice && isStandardSelected
                          ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/40'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-750 text-slate-300'
                      }`}
                    >
                      <div className="text-sm mb-0.5">🌟</div>
                      <div className="text-xs font-bold text-white">標準音声</div>
                      <div className="text-[13px] text-slate-400 mt-0.5">クリア・標準</div>
                      {useCustomVoice && isStandardSelected && (
                        <div className="mt-1 flex justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        </div>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleSelectMale}
                      className={`p-2.5 rounded-xl text-center border transition-all active:scale-[0.98] ${
                        useCustomVoice && isMaleSelected
                          ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-sm ring-1 ring-cyan-500/40'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-750 text-slate-300'
                      }`}
                    >
                      <div className="text-sm mb-0.5">👨</div>
                      <div className="text-xs font-bold text-white">男性声</div>
                      <div className="text-[13px] text-slate-400 mt-0.5">低音・力強い</div>
                      {useCustomVoice && isMaleSelected && (
                        <div className="mt-1 flex justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        </div>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleSelectFemale}
                      className={`p-2.5 rounded-xl text-center border transition-all active:scale-[0.98] ${
                        useCustomVoice && isFemaleSelected
                          ? 'bg-pink-500/20 border-pink-500 text-white shadow-sm ring-1 ring-pink-500/40'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-750 text-slate-300'
                      }`}
                    >
                      <div className="text-sm mb-0.5">👩</div>
                      <div className="text-xs font-bold text-white">女性声</div>
                      <div className="text-[13px] text-slate-400 mt-0.5">高音・明るい</div>
                      {useCustomVoice && isFemaleSelected && (
                        <div className="mt-1 flex justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Advanced Sliders & TTS dropdown */}
                <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedVoice(!showAdvancedVoice)}
                    className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sliders className="w-3 h-3 text-emerald-400" />
                      <span>詳細調整（速度・ピッチ・TTS音源）</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        showAdvancedVoice ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showAdvancedVoice && (
                    <div className="p-3 border-t border-slate-800 space-y-3">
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
                      </div>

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
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-slate-300 block">端末TTS音源 (自動/Kyoko/Otoya等)</label>
                        <select
                          value={voiceURI}
                          onChange={(e) => {
                            setVoiceURI(e.target.value);
                            setUseCustomVoice(true);
                          }}
                          className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-750 text-base text-white focus:outline-none focus:border-emerald-500 truncate"
                        >
                          <option value="">端末標準音声 (自動)</option>
                          {availableVoices
                            .filter((v) => showAllVoices || v.lang.startsWith('ja') || v.lang.includes('JP'))
                            .map((v) => (
                              <option key={v.voiceURI} value={v.voiceURI}>
                                {v.name} ({v.lang})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Exercise Items List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">
                登録中の種目リスト
              </span>
              <span className="text-[13px] text-slate-500">
                矢印で順番を並び替え可能
              </span>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <div
                    className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3 relative group"
                  >
                  {/* Top row: Number, Name input, Reorder & Delete */}
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <input
                      id={`item-name-input-${item.id}`}
                      type="text"
                      required
                      value={item.name}
                      onChange={(e) => updateItem(idx, { name: e.target.value })}
                      placeholder="種目名を入力 (例: フロントプランク、股関節ストレッチ...)"
                      className="flex-1 px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-750 text-base font-bold text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, 'up')}
                        className="p-2.5 text-slate-400 hover:text-white disabled:opacity-20 rounded hover:bg-slate-800 active:scale-95"
                        title="上に移動"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => moveItem(idx, 'down')}
                        className="p-2.5 text-slate-400 hover:text-white disabled:opacity-20 rounded hover:bg-slate-800 active:scale-95"
                        title="下に移動"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="p-2.5 text-slate-500 hover:text-red-400 rounded hover:bg-slate-800 ml-1 active:scale-95"
                        title="この種目を削除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Primary Configuration Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {/* Measurement Type */}
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 block font-semibold">計測タイプ</span>
                      <select
                        value={item.type}
                        onChange={(e) => updateItem(idx, { type: e.target.value as ItemType })}
                        className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-750 text-base text-slate-200 focus:outline-none"
                      >
                        <option value="time">時間 (タイマー)</option>
                        <option value="reps">回数 (読み上げ)</option>
                      </select>
                    </div>

                    {/* Sets Count Stepper & 1-Tap Chips (セット回数) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 block font-semibold">セット回数</span>
                        <span className="text-xs font-mono font-bold text-cyan-400">
                          {item.sets || 1}set
                        </span>
                      </div>
                      <div className="flex items-center bg-slate-900 border border-slate-750 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => updateItem(idx, { sets: Math.max(1, (item.sets || 1) - 1) })}
                          className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-300 font-bold"
                          title="1セット減らす"
                        >
                          -
                        </button>
                        <div className="flex-1 flex items-center justify-center">
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={item.sets || 1}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1));
                              updateItem(idx, { sets: val });
                            }}
                            className="w-10 text-center font-mono font-bold text-base text-white bg-transparent focus:outline-none"
                          />
                          <span className="text-[13px] text-slate-400 font-medium">セット</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateItem(idx, { sets: Math.min(10, (item.sets || 1) + 1) })}
                          className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-300 font-bold"
                          title="1セット増やす"
                        >
                          +
                        </button>
                      </div>
                      {/* 1-Tap Quick Set Chips */}
                      <div className="flex items-center gap-1 pt-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => updateItem(idx, { sets: s })}
                            className={`flex-1 h-5 rounded text-[13px] font-bold transition-all border ${
                              (item.sets || 1) === s
                                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                                : 'bg-slate-950/70 hover:bg-slate-800 text-slate-400 border-slate-750'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Duration / Reps Picker & Rest Picker */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {/* Seconds Picker Trigger OR Reps Picker Trigger */}
                    {item.type === 'time' ? (
                      <div className="space-y-1">
                        <span className="text-xs text-slate-400 block font-semibold">キープ秒数 (ピッカー)</span>
                        <button
                          type="button"
                          onClick={() => openDurationPicker(idx)}
                          className="w-full h-11 px-3 rounded-lg bg-slate-900 border border-slate-750 hover:border-emerald-500/50 text-left flex items-center justify-between text-xs transition-colors"
                        >
                          <span className="font-mono font-bold text-white">
                            {formatSecondsText(item.durationSeconds)}
                          </span>
                          <span className="text-xs text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-medium">
                            選択
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <span className="text-xs text-slate-400 block font-semibold">目標回数 (ピッカー)</span>
                        <button
                          type="button"
                          onClick={() => openRepsPicker(idx)}
                          className="w-full h-11 px-3 rounded-lg bg-slate-900 border border-slate-750 hover:border-cyan-500/50 text-left flex items-center justify-between text-xs transition-colors"
                        >
                          <span className="font-mono font-bold text-white">
                            {item.targetReps} 回
                          </span>
                          <span className="text-xs text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded font-medium">
                            選択
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Rest Seconds Picker Trigger */}
                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 block font-semibold">セット間・休憩 (ピッカー)</span>
                      <button
                        type="button"
                        onClick={() => openRestPicker(idx)}
                        className="w-full h-11 px-3 rounded-lg bg-slate-900 border border-slate-750 hover:border-emerald-500/50 text-left flex items-center justify-between text-xs transition-colors"
                      >
                        <span className="font-mono font-bold text-white">
                          {item.restSeconds > 0 ? formatSecondsText(item.restSeconds) : 'なし (0秒)'}
                        </span>
                        <span className="text-xs text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-medium">
                          選択
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Reading Speed / Rep Pace Setting for Reps Items */}
                  {item.type === 'reps' && (
                    <div className="space-y-1.5 p-2.5 bg-slate-900 rounded-xl border border-slate-750">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                          <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                          <span>回数の読み上げスピード (カウント間隔)</span>
                        </span>
                        <span className="font-mono text-xs font-bold text-cyan-400">
                          1回 / {item.secondsPerRep || 3.0}秒
                        </span>
                      </div>

                      {/* Speed Presets & Steppers */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const current = item.secondsPerRep || 3.0;
                            const next = Math.max(1.0, Math.round((current - 0.5) * 10) / 10);
                            updateItem(idx, { secondsPerRep: next });
                          }}
                          className="h-10 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                          title="0.5秒速くする"
                        >
                          -0.5s
                        </button>

                        {[1.5, 2.0, 3.0, 4.0].map((pace) => {
                          const isSelected = (item.secondsPerRep || 3.0) === pace;
                          const label =
                            pace === 1.5 ? '1.5秒(速)' : pace === 2.0 ? '2秒' : pace === 3.0 ? '3秒(標)' : '4秒(遅)';
                          return (
                            <button
                              type="button"
                              key={pace}
                              onClick={() => updateItem(idx, { secondsPerRep: pace })}
                              className={`flex-1 h-7 rounded-lg text-xs font-bold transition-all ${
                                isSelected
                                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                                  : 'bg-slate-950/80 hover:bg-slate-800 text-slate-400'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => {
                            const current = item.secondsPerRep || 3.0;
                            const next = Math.min(8.0, Math.round((current + 0.5) * 10) / 10);
                            updateItem(idx, { secondsPerRep: next });
                          }}
                          className="h-10 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                          title="0.5秒ゆっくりにする"
                        >
                          +0.5s
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Direction Switch Selector: なし / 左右 / 前後 */}
                  <div className="space-y-1 pt-1">
                    <span className="text-xs text-slate-400 block font-semibold">
                      交代モード（左右または前後）
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-750">
                      {[
                        { id: 'none' as SideType, label: 'なし (単一)' },
                        { id: 'left_right' as SideType, label: '左右 (右→左)' },
                        { id: 'front_back' as SideType, label: '前後 (前→後)' },
                      ].map((opt) => (
                        <button
                          type="button"
                          key={opt.id}
                          onClick={() => updateItem(idx, { sideType: opt.id })}
                          className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-colors truncate ${
                            item.sideType === opt.id
                              ? 'bg-emerald-500 text-slate-950 shadow-sm'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Side Switch Duration Selector (左右または前後交代の待機・移行時間) */}
                  {item.sideType !== 'none' && (
                    <div className="space-y-1.5 p-2.5 bg-slate-900 rounded-xl border border-slate-750">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                          <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
                          <span>交代の待機・準備時間</span>
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-400">
                          {item.sideSwitchSeconds ?? 5}秒
                        </span>
                      </div>

                      {/* Presets & Steppers */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const current = item.sideSwitchSeconds ?? 5;
                            const next = Math.max(1, current - 1);
                            updateItem(idx, { sideSwitchSeconds: next });
                          }}
                          className="h-10 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                          title="1秒短くする"
                        >
                          -1s
                        </button>

                        {[3, 5, 8, 10].map((sec) => {
                          const isSelected = (item.sideSwitchSeconds ?? 5) === sec;
                          const label =
                            sec === 3 ? '3秒(短め)' : sec === 5 ? '5秒(標準)' : sec === 8 ? '8秒' : '10秒(余裕)';
                          return (
                            <button
                              type="button"
                              key={sec}
                              onClick={() => updateItem(idx, { sideSwitchSeconds: sec })}
                              className={`flex-1 h-7 rounded-lg text-xs font-bold transition-all ${
                                isSelected
                                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                                  : 'bg-slate-950/80 hover:bg-slate-800 text-slate-400'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => {
                            const current = item.sideSwitchSeconds ?? 5;
                            const next = Math.min(30, current + 1);
                            updateItem(idx, { sideSwitchSeconds: next });
                          }}
                          className="h-10 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                          title="1秒長くする"
                        >
                          +1s
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Inside card summary: Next exercise interval reminder */}
                  {idx < items.length - 1 && (
                    <div className="flex items-center justify-between text-[13px] pt-1.5 border-t border-slate-800 text-slate-400">
                      <span className="flex items-center gap-1.5 truncate pr-2">
                        <Timer className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">
                          次の種目までの間隔:
                        </span>
                      </span>
                      <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 shrink-0">
                        {item.intervalToNextSeconds ?? item.restSeconds ?? 5}秒
                      </span>
                    </div>
                  )}
                </div>

                {/* Connector between item `idx` and `idx + 1`: Interval between exercises */}
                {idx < items.length - 1 && (
                  <div className="my-2.5 p-3 rounded-2xl bg-gradient-to-r from-slate-900/95 via-slate-850/95 to-slate-900/95 border border-emerald-500/30 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block">
                            次の種目までの間隔
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-wrap self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => {
                            const current = item.intervalToNextSeconds ?? item.restSeconds ?? 5;
                            const next = Math.max(0, current - 1);
                            updateItem(idx, { intervalToNextSeconds: next });
                          }}
                          className="h-10 w-10 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-bold flex items-center justify-center border border-slate-700"
                          title="1秒短くする"
                        >
                          -1s
                        </button>

                        {[0, 3, 5, 8, 10, 15].map((sec) => {
                          const currentVal = item.intervalToNextSeconds ?? item.restSeconds ?? 5;
                          const isSelected = currentVal === sec;
                          return (
                            <button
                              key={sec}
                              type="button"
                              onClick={() => updateItem(idx, { intervalToNextSeconds: sec })}
                              className={`h-10 px-3 rounded-lg text-xs font-bold transition-all border ${
                                isSelected
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm shadow-emerald-500/20'
                                  : 'bg-slate-950/80 hover:bg-slate-800 text-slate-400 border-slate-750'
                              }`}
                            >
                              {sec === 0 ? '0秒' : `${sec}秒`}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => {
                            const current = item.intervalToNextSeconds ?? item.restSeconds ?? 5;
                            const next = Math.min(180, current + 1);
                            updateItem(idx, { intervalToNextSeconds: next });
                          }}
                          className="h-10 w-10 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-bold flex items-center justify-center border border-slate-700"
                          title="1秒長くする"
                        >
                          +1s
                        </button>

                        <button
                          type="button"
                          onClick={() => openIntervalPicker(idx)}
                          className="h-10 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold active:scale-95 transition-all flex items-center gap-1 font-mono"
                          title="ピッカーで秒数を選択"
                        >
                          <span>{item.intervalToNextSeconds ?? item.restSeconds ?? 5}秒</span>
                          <span className="text-[13px] text-emerald-400">▼</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

            {/* Bottom Add Buttons for convenience */}
            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => addItem('time')}
                className="flex-1 py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-850 text-emerald-400 border border-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>時間キープ種目を追加</span>
              </button>
              <button
                type="button"
                onClick={() => addItem('reps')}
                className="flex-1 py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-850 text-cyan-400 border border-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>回数カウント種目を追加</span>
              </button>
            </div>

            {/* Scroll bottom anchor */}
            <div ref={bottomAnchorRef} />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900 flex items-center justify-between gap-2 shrink-0">
          {routine && onDelete ? (
            <button
              type="button"
              onClick={() => setIsConfirmDeleteOpen(true)}
              className="px-3 py-3 text-sm font-semibold text-red-400 hover:text-red-300 rounded-xl hover:bg-red-500/10 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>メニューを削除</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 text-sm font-semibold text-slate-400 hover:text-white"
            >
              キャンセル
            </button>
            <button
              type="button"
              onClick={() => handleSaveSubmit()}
              disabled={items.length === 0}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base disabled:opacity-50 shadow-md shadow-emerald-500/20 active:scale-95 transition-transform"
            >
              このメニューを保存
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation inside Editor */}
      {isConfirmDeleteOpen && routine && (
        <div className="fixed inset-0 z-60 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">メニューの削除確認</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  「{routine.name}」を削除しますか？
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
              このメニューと含まれる全種目が削除されます。この操作は取り消せません。
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsConfirmDeleteOpen(false)}
                className="h-11 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs flex items-center justify-center transition-colors"
              >
                キャンセル
              </button>

              <button
                type="button"
                onClick={handleDeleteRoutineClick}
                className="h-11 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-red-500/20 transition-transform active:scale-95"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Time Picker Modal Instance */}
      {timePickerTarget && (
        <TimePickerModal
          isOpen={timePickerOpen}
          valueSeconds={
            timePickerTarget.field === 'duration'
              ? items[timePickerTarget.index]?.durationSeconds || 20
              : timePickerTarget.field === 'rest'
              ? items[timePickerTarget.index]?.restSeconds || 10
              : items[timePickerTarget.index]?.intervalToNextSeconds ??
                items[timePickerTarget.index]?.restSeconds ??
                5
          }
          title={
            timePickerTarget.field === 'duration'
              ? 'キープ秒数'
              : timePickerTarget.field === 'rest'
              ? 'セット間・休憩時間'
              : '次の種目までの間隔'
          }
          minSeconds={timePickerTarget.field === 'duration' ? 5 : 0}
          onClose={() => setTimePickerOpen(false)}
          onSelect={handleTimePickerSelect}
        />
      )}

      {/* Reps Picker Modal Instance */}
      {repsPickerIndex !== null && (
        <RepsPickerModal
          isOpen={repsPickerOpen}
          valueReps={items[repsPickerIndex]?.targetReps || 10}
          title="トレーニング"
          onClose={() => setRepsPickerOpen(false)}
          onSelect={handleRepsPickerSelect}
        />
      )}
    </div>
  );
};
