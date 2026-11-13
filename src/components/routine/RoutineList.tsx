import React, { useState } from 'react';
import {
  Plus,
  Play,
  Edit2,
  Trash2,
  Timer,
  Hash,
  ArrowRightLeft,
  Sparkles,
  ChevronRight,
  Layers,
  AlertTriangle,
  X,
  MoveUp,
  MoveDown,
  Clock,
  RotateCcw,
  Volume2,
  Sliders,
} from 'lucide-react';
import { CustomRoutine, VoiceSettings, RoutineVoiceOverride } from '../../types';
import { audioEngine, getRoutineVoiceInfo } from '../../utils/audioEngine';
import { RoutineVoiceSelectModal } from './RoutineVoiceSelectModal';

interface RoutineListProps {
  routines: CustomRoutine[];
  onStartRoutine: (routine: CustomRoutine) => void;
  onEditRoutine: (routine: CustomRoutine) => void;
  onCreateRoutine: () => void;
  onDeleteRoutine: (id: string) => void;
  onMoveRoutine: (index: number, direction: 'up' | 'down') => void;
  voiceSettings: VoiceSettings;
  onUpdateRoutineVoice?: (routineId: string, voice: RoutineVoiceOverride) => void;
  onSyncLatestDefaults?: (forceReset?: boolean) => void;
}

export const RoutineList: React.FC<RoutineListProps> = ({
  routines,
  onStartRoutine,
  onEditRoutine,
  onCreateRoutine,
  onDeleteRoutine,
  onMoveRoutine,
  voiceSettings,
  onUpdateRoutineVoice,
  onSyncLatestDefaults,
}) => {
  // In-app delete confirmation state (avoids window.confirm which is blocked in iframes)
  const [deletingRoutine, setDeletingRoutine] = useState<CustomRoutine | null>(null);
  // Quick voice modal state
  const [editingVoiceRoutine, setEditingVoiceRoutine] = useState<CustomRoutine | null>(null);
  const [playingPreviewId, setPlayingPreviewId] = useState<string | null>(null);
  // Reset confirmation state
  const [showSyncConfirm, setShowSyncConfirm] = useState(false);

  const handlePreviewRoutineVoice = (routine: CustomRoutine) => {
    audioEngine.unlockAudio();
    setPlayingPreviewId(routine.id);
    audioEngine.previewRoutineVoice(routine.name, routine.voice, voiceSettings);
    setTimeout(() => {
      setPlayingPreviewId((curr) => (curr === routine.id ? null : curr));
    }, 3200);
  };

  const confirmDelete = () => {
    if (deletingRoutine) {
      onDeleteRoutine(deletingRoutine.id);
      setDeletingRoutine(null);
    }
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    audioEngine.vibrate(25);
    onMoveRoutine(index, direction);
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-24">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 border border-emerald-500/30 p-5 shadow-xl">
        <h1 className="text-2xl font-black text-white tracking-tight">
          トレーニングメニュー
        </h1>

        <div className="mt-3.5">
          <button
            onClick={onCreateRoutine}
            className="w-full h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center shadow-lg shadow-emerald-500/20 active:scale-98 transition-transform"
          >
            <Plus className="w-4 h-4 mr-1.5 stroke-[3]" />
            新しいトレーニングメニューを作成
          </button>
        </div>
      </div>

      {/* If current routines are missing the latest 3 menus / 20 items, display clear one-tap sync banner */}
      {onSyncLatestDefaults && (!routines.some((r) => r.id === 'routine-dynamic') || routines.length < 3) && (
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 border border-emerald-500/50 rounded-3xl p-4 shadow-xl space-y-2.5 animate-in fade-in">
          <div className="space-y-1">
            <div className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>最新コードの規定メニュー（全20種目）が未反映です</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              GitHub/Vercelの最新版「動的ストレッチ(7種目)・体幹(5種目)・静的ストレッチ(8種目)」を端末に即時読み込みます。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSyncLatestDefaults()}
            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-md active:scale-98 transition-transform flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>最新規定メニュー（全20種目）を今すぐ取り込む</span>
          </button>
        </div>
      )}

      {/* Routine Cards List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-white">登録中のメニュー ({routines.length})</h2>
          <div className="flex items-center gap-2">
            {onSyncLatestDefaults && (
              <button
                type="button"
                onClick={() => setShowSyncConfirm(true)}
                className="text-[11px] bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-emerald-300 px-2.5 py-1 rounded-lg border border-slate-700 hover:border-emerald-500/40 flex items-center gap-1.5 active:scale-95 transition-transform font-bold shadow-sm"
                title="コード規定の20種目と同期（変更したセット数などは保持されます）"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>規定種目(20種)を同期</span>
              </button>
            )}
            <span className="text-xs text-slate-400">↑↓並び替え</span>
          </div>
        </div>

        <div className="space-y-3">
          {routines.map((routine, idx) => {
            const itemCount = routine.items.length;
            const totalSets = routine.items.reduce((sum, item) => sum + (item.sets || 1), 0);
            const totalDurationSec = routine.items.reduce((sum, item, itemIndex) => {
              const multiplier = (item.sideType !== 'none' ? 2 : 1) * (item.sets || 1);
              const itemSec =
                item.type === 'time'
                  ? item.durationSeconds * multiplier
                  : item.targetReps * (item.secondsPerRep || 3) * multiplier;
              const sets = item.sets || 1;
              const setRestSec = (sets - 1) * (item.restSeconds || 0);
              const nextIntervalSec =
                itemIndex < routine.items.length - 1
                  ? (item.intervalToNextSeconds ?? item.restSeconds ?? 5)
                  : 0;
              return sum + itemSec + setRestSec + nextIntervalSec;
            }, 0);

            const minutes = Math.max(1, Math.ceil(totalDurationSec / 60));
            const voiceInfo = getRoutineVoiceInfo(routine.voice, voiceSettings);

            return (
              <div
                key={routine.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 space-y-4 transition-all shadow-md relative"
              >
                {/* Header: Title, Description, and Actions */}
                <div className="flex items-start justify-between gap-2.5">
                  {/* Left: Order number & Title / Description */}
                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-slate-800 text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border border-slate-750">
                      {idx + 1}
                    </span>

                    <div className="space-y-0.5 flex-1 min-w-0">
                      <h3 className="text-base font-bold text-white truncate">
                        {routine.name}
                      </h3>
                      {routine.description && (
                        <p className="text-xs text-slate-400 line-clamp-1">
                          {routine.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions: Reorder Up/Down, Edit & Delete */}
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Reorder Buttons */}
                    <div className="flex items-center bg-slate-950/80 rounded-xl border border-slate-750 p-0.5 mr-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, 'up')}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-20 disabled:hover:text-slate-400 rounded-lg hover:bg-slate-800 active:scale-95 transition-all"
                        title="上に移動"
                        aria-label="上に移動"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === routines.length - 1}
                        onClick={() => handleMove(idx, 'down')}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-20 disabled:hover:text-slate-400 rounded-lg hover:bg-slate-800 active:scale-95 transition-all"
                        title="下に移動"
                        aria-label="下に移動"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditRoutine(routine)}
                      className="px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-750 flex items-center gap-1 border border-slate-700 active:scale-95 transition-all min-h-[34px]"
                      title="メニューを編集"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>編集</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingRoutine(routine)}
                      className="p-2 text-slate-400 hover:text-rose-400 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 active:scale-95 transition-all min-h-[34px] min-w-[34px] flex items-center justify-center"
                      title="メニューを削除"
                      aria-label="削除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 各項目を行で分けた横書きのサマリー情報（種目数・合計セット・所要時間） */}
                <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-3 space-y-2 text-xs">
                  {/* 行1: 種目数 */}
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium whitespace-nowrap">
                      <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>種目数</span>
                    </span>
                    <span className="text-white font-mono font-bold whitespace-nowrap text-xs">
                      {itemCount} 種目
                    </span>
                  </div>

                  {/* 行2: 合計セット */}
                  <div className="flex items-center justify-between text-slate-300 border-t border-slate-800/80 pt-2">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium whitespace-nowrap">
                      <RotateCcw className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>合計セット</span>
                    </span>
                    <span className="text-white font-mono font-bold whitespace-nowrap text-xs">
                      合計 {totalSets} セット
                    </span>
                  </div>

                  {/* 行3: 所要時間の目安 */}
                  <div className="flex items-center justify-between text-slate-300 border-t border-slate-800/80 pt-2">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>所要時間</span>
                    </span>
                    <span className="text-emerald-400 font-mono font-bold whitespace-nowrap text-xs">
                      約 {minutes} 分間
                    </span>
                  </div>
                </div>

                {/* Items Preview Chips */}
                <div className="bg-slate-950/70 rounded-2xl p-3 border border-slate-850 space-y-1.5">
                  {routine.items.map((item, itemIdx) => (
                    <React.Fragment key={item.id}>
                      <div
                        className="flex items-center justify-between text-xs text-slate-300"
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className="text-[10px] font-mono text-slate-500 w-3">
                            {itemIdx + 1}
                          </span>
                          <span className="font-medium text-white truncate">
                            {item.name}
                          </span>
                          {item.sideType === 'left_right' && (
                            <span className="text-[10px] text-amber-300/90 bg-amber-500/10 px-1.5 py-0.5 rounded shrink-0">
                              左右
                            </span>
                          )}
                          {item.sideType === 'front_back' && (
                            <span className="text-[10px] text-cyan-300/90 bg-cyan-500/10 px-1.5 py-0.5 rounded shrink-0">
                              前後
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] font-mono text-slate-400 shrink-0 flex items-center gap-1.5">
                          <span>{item.type === 'time' ? `${item.durationSeconds}秒` : `${item.targetReps}回`}</span>
                          {(item.sets || 1) > 1 && (
                            <span className="text-emerald-400 font-bold">
                              ×{item.sets}set
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Interval indicator to next exercise */}
                      {itemIdx < routine.items.length - 1 && (
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pl-4 py-0.5">
                          <span className="w-1.5 h-1.5 border-l border-b border-slate-700 shrink-0" />
                          <span className="text-emerald-400 font-mono font-medium shrink-0">
                            ↓ 次の種目までの間隔: {item.intervalToNextSeconds ?? item.restSeconds ?? 5}秒
                          </span>
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* 音声ガイダンス情報 & クイック音声変更・試聴 */}
                <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        voiceInfo.isCustom
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-white truncate">
                          音声: {voiceInfo.name}
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                            voiceInfo.isCustom
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {voiceInfo.badge}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {voiceInfo.rateText}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">
                        {voiceInfo.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePreviewRoutineVoice(routine)}
                      disabled={playingPreviewId === routine.id}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 active:scale-95 transition-all min-h-[34px] min-w-[34px] flex items-center justify-center"
                      title="このトレーニングの音声を試聴"
                      aria-label="音声を試聴"
                    >
                      <Volume2
                        className={`w-3.5 h-3.5 ${
                          playingPreviewId === routine.id
                            ? 'text-amber-400 animate-pulse'
                            : 'text-emerald-400'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingVoiceRoutine(routine)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold active:scale-95 transition-all flex items-center gap-1 min-h-[34px]"
                      title="音声ガイダンスを変更"
                    >
                      <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                      <span>音声</span>
                    </button>
                  </div>
                </div>

                {/* Primary Start CTA */}
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlockAudio();
                    onStartRoutine(routine);
                  }}
                  className="w-full h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center shadow-md shadow-emerald-500/20 active:scale-98 transition-transform"
                >
                  <Play className="w-4 h-4 mr-1.5 fill-current" />
                  このメニューを音声再生スタート
                </button>
              </div>
            );
          })}

          {routines.length === 0 && (
            <div className="text-center py-12 bg-slate-900/40 rounded-3xl border border-slate-800/60 text-slate-500 text-xs space-y-2">
              <p>登録されたメニューがありません。</p>
              <p>上のボタンからお好みのストレッチや体幹トレーニングを作成してください。</p>
            </div>
          )}
        </div>
      </div>

      {/* Routine Quick Voice Select Modal */}
      {editingVoiceRoutine && (
        <RoutineVoiceSelectModal
          routine={editingVoiceRoutine}
          isOpen={!!editingVoiceRoutine}
          onClose={() => setEditingVoiceRoutine(null)}
          onSaveVoice={(id, voiceOverride) => {
            if (onUpdateRoutineVoice) {
              onUpdateRoutineVoice(id, voiceOverride);
            }
          }}
          voiceSettings={voiceSettings}
        />
      )}

      {/* In-app Delete Confirmation Modal */}
      {deletingRoutine && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">メニューの削除確認</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  「{deletingRoutine.name}」を削除しますか？
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
              このメニューと含まれる全種目が削除されます。この操作は取り消せません。
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeletingRoutine(null)}
                className="h-11 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs flex items-center justify-center transition-colors"
              >
                キャンセル
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="h-11 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-red-500/20 transition-transform active:scale-95"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-app Reset / Sync to Codebase Defaults Confirmation Modal */}
      {showSyncConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">規定メニューの同期・確認</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  全3メニュー・20種目の状態確認
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-300 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2 leading-relaxed">
              <div className="font-bold text-emerald-400 text-[11px]">
                ✓ 種目を変更した内容は「保存」時に自動で端末とクラウドに反映されています。
              </div>
              <p className="text-[11px] text-slate-400">
                種目内容を変更した後にこのボタンを押す必要はありません（スマホ側で開くか「最新データを受信」を押すだけで反映されます）。
              </p>
              <div className="pt-1 text-[11px] text-slate-300 border-t border-slate-800/80">
                最新コードの規定種目を同期しますか？
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowSyncConfirm(false);
                  if (onSyncLatestDefaults) {
                    onSyncLatestDefaults(false); // SMART SYNC: preserves user changes!
                  }
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              >
                <span>変更内容を保持して規定種目を同期（推奨）</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSyncConfirm(false);
                  if (onSyncLatestDefaults) {
                    onSyncLatestDefaults(true); // FORCE RESET
                  }
                }}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>初期値に完全リセット（編集内容を破棄）</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSyncConfirm(false)}
                className="w-full py-1 text-slate-500 hover:text-slate-300 text-[11px] transition-colors"
              >
                キャンセル（閉じる）
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
