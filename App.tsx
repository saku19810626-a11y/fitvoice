import React, { useState, useEffect, useRef } from 'react';
import { resolveVoiceId } from './utils/voices';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { RoutineList } from './components/routine/RoutineList';
import { RoutineEditorModal } from './components/routine/RoutineEditorModal';
import { RoutinePlayerModal } from './components/player/RoutinePlayerModal';
import { QuickTimerTab } from './components/quick/QuickTimerTab';
import { SettingsTab } from './components/settings/SettingsTab';
import { SharePhoneModal } from './components/common/SharePhoneModal';
import { SmartphoneVoiceGuideModal } from './components/common/SmartphoneVoiceGuideModal';
import { MusicVolumeBalanceModal } from './components/common/MusicVolumeBalanceModal';
import { CustomRoutine, VoiceSettings, RoutineVoiceOverride } from './types';
import { StorageService, DEFAULT_ROUTINES, DEFAULT_VOICE_SETTINGS } from './utils/storage';
import { CloudSyncService, getOrCreateSyncKey, setCustomSyncKey } from './utils/firebaseSync';
import { audioEngine, getVoicePreset } from './utils/audioEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('routines');

  // Routines & Voice settings state
  const [routines, setRoutines] = useState<CustomRoutine[]>([]);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(StorageService.getVoiceSettings());

  // 音声設定で選んだ声を、アプリ全体の標準の声として読み込む
  useEffect(() => {
    audioEngine.setActiveVoice(resolveVoiceId(null, voiceSettings.defaultVoiceId)).catch(() => {});
  }, [voiceSettings.defaultVoiceId]);

  // Cloud Sync state
  const [syncKey, setSyncKey] = useState<string>(getOrCreateSyncKey());
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(true);

  // Track the timestamp of local user edits to prevent stale cloud overwrite (initialized to 0 so cloud snapshot is accepted)
  const lastLocalEditTimeRef = useRef<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Player & Editor Modal States
  const [activePlayingRoutine, setActivePlayingRoutine] = useState<CustomRoutine | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  const [editingRoutine, setEditingRoutine] = useState<CustomRoutine | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Smartphone Share Modal, Voice Guide Modal, & Music Volume Balance Modal
  const [isSharePhoneOpen, setIsSharePhoneOpen] = useState(false);
  const [isSmartphoneVoiceModalOpen, setIsSmartphoneVoiceModalOpen] = useState(false);
  const [isVolumeModalOpen, setIsVolumeModalOpen] = useState(false);

  // Load local settings & subscribe to real-time Cloud Sync
  useEffect(() => {
    // 1. Initial fast load from local cache
    const cachedRoutines = StorageService.getRoutines();
    setRoutines(cachedRoutines);
    setVoiceSettings(StorageService.getVoiceSettings());

    // On app boot, fetch latest from server (works whether opened via QR, ?syncKey URL, or direct plain URL)
    CloudSyncService.fetchLatestFromCloud(syncKey).then((result) => {
      if (result && result.routines.length > 0) {
        const localLastEdit = StorageService.getLastLocalEditTime();
        if (localLastEdit === 0 || result.updatedAt >= localLastEdit) {
          setRoutines(result.routines);
          StorageService.saveRoutines(result.routines, false);
          StorageService.setLastLocalEditTime(result.updatedAt);
        }
      }
    });

    // 2. Subscribe to real-time updates for this syncKey with persistent edit time guard
    const unsubscribe = CloudSyncService.subscribeToRoutines(
      syncKey,
      (syncedList) => {
        setRoutines(syncedList);
      },
      ({ connected }) => {
        setIsCloudConnected(connected);
      },
      () => StorageService.getLastLocalEditTime()
    );

    return () => {
      unsubscribe();
    };
  }, [syncKey]);

  // Preload all routine & exercise names into single-voice Web Audio buffers for 0ms playback
  useEffect(() => {
    if (routines && routines.length > 0) {
      audioEngine.preloadRoutineVoices(routines);
    }
  }, [routines]);

  // Sync iOS audio session mode and unlock Web Audio cleanly on valid user gestures
  useEffect(() => {
    const settings = StorageService.getVoiceSettings();
    const sessionMode = settings.iosAudioSessionMode || 'ambient';
    const mode = settings.bgmMode || 'off';
    const volume = settings.bgmVolume ?? 0.25;
    audioEngine.setAudioSessionMode(sessionMode);
    audioEngine.setConstantVolumeMode(settings.bgmConstantVolume !== false);

    // If user already has built-in BGM enabled, prepare carrier immediately
    if (mode !== 'off') {
      audioEngine.ensureAmbientCarrier();
    }

    const tryStart = () => {
      const latestSettings = StorageService.getVoiceSettings();
      const currentSessionMode = latestSettings.iosAudioSessionMode || 'ambient';
      const currentBgmMode = latestSettings.bgmMode || 'off';
      const currentBgmVol = latestSettings.bgmVolume ?? 0.25;

      audioEngine.unlockAudio(currentSessionMode);
      if (currentBgmMode !== 'off' && !audioEngine.isBgmPlaying()) {
        audioEngine.startBgm(currentBgmMode, currentBgmVol);
      }
    };

    // Valid iOS Safari / Android Chrome activation gestures (never touchstart/pointerdown which break on scroll)
    const handleGesture = () => {
      tryStart();
      if (audioEngine.isAudioRunning()) {
        window.removeEventListener('touchend', handleGesture);
        window.removeEventListener('click', handleGesture);
        window.removeEventListener('keydown', handleGesture);
      }
    };

    window.addEventListener('touchend', handleGesture, { passive: true });
    window.addEventListener('click', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture);

    // Handle return from Spotify/Apple Music, lock screen, Silent Mode switch, or background tab
    const handleVisibility = () => {
      if (!document.hidden) {
        const latestSettings = StorageService.getVoiceSettings();
        const currentSessionMode = latestSettings.iosAudioSessionMode || 'ambient';
        const currentBgmMode = latestSettings.bgmMode || 'off';
        const currentBgmVol = latestSettings.bgmVolume ?? 0.25;
        audioEngine.resumeIfNeeded(currentSessionMode);
        if (currentBgmMode !== 'off') {
          audioEngine.unlockAudio(currentSessionMode);
          if (!audioEngine.isBgmPlaying()) {
            audioEngine.startBgm(currentBgmMode, currentBgmVol);
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('touchend', handleGesture);
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const handleUpdateVoiceSettings = (newSettings: VoiceSettings) => {
    setVoiceSettings(newSettings);
    StorageService.saveVoiceSettings(newSettings);
    audioEngine.setAudioSessionMode(newSettings.iosAudioSessionMode || 'ambient');
    audioEngine.setConstantVolumeMode(newSettings.bgmConstantVolume !== false);
    if (newSettings.bgmMode === 'off') {
      audioEngine.stopBgm();
    } else if (newSettings.bgmMode) {
      audioEngine.startBgm(newSettings.bgmMode, newSettings.bgmVolume ?? 0.25);
    }
  };

  const handleUpdateSyncKey = (newKey: string) => {
    if (setCustomSyncKey(newKey)) {
      setSyncKey(newKey);
    }
  };

  const handleStartRoutine = (routine: CustomRoutine) => {
    audioEngine.unlockAudio(voiceSettings.iosAudioSessionMode || 'ambient');
    setActivePlayingRoutine(routine);
    setIsPlayerOpen(true);
  };

  const handleCreateRoutine = () => {
    setEditingRoutine(null);
    setIsEditorOpen(true);
  };

  const handleEditRoutine = (routine: CustomRoutine) => {
    setEditingRoutine(routine);
    setIsEditorOpen(true);
  };

  const handleSaveRoutine = async (saved: CustomRoutine) => {
    const now = Date.now();
    const routineWithTime: CustomRoutine = { ...saved, updatedAt: now };
    let updated: CustomRoutine[];
    const exists = routines.some((r) => r.id === routineWithTime.id);
    if (exists) {
      updated = routines.map((r) => (r.id === routineWithTime.id ? routineWithTime : r));
    } else {
      updated = [routineWithTime, ...routines];
    }
    setRoutines(updated);
    StorageService.saveRoutines(updated, true);
    StorageService.setLastLocalEditTime(now);

    // Save full list to Firestore cloud atomically
    await CloudSyncService.uploadAllRoutines(syncKey, updated, now);

    // Display confirmation toast
    setToastMessage(`「${saved.name}」を保存・クラウドに自動反映しました！（追加操作は不要です）`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateRoutineVoice = async (routineId: string, voiceOverride: RoutineVoiceOverride) => {
    const now = Date.now();
    const updated = routines.map((r) =>
      r.id === routineId ? { ...r, voice: voiceOverride, updatedAt: now } : r
    );
    setRoutines(updated);
    StorageService.saveRoutines(updated, true);
    StorageService.setLastLocalEditTime(now);
    await CloudSyncService.uploadAllRoutines(syncKey, updated, now);

    const target = routines.find((r) => r.id === routineId);
    const routineName = target?.name || 'メニュー';
    const preset = getVoicePreset(voiceOverride.voiceCharacter);
    const label = voiceOverride.useCustomVoice ? preset.name : 'アプリ標準設定';
    setToastMessage(`「${routineName}」の音声を「${label}」に保存しました！`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDeleteRoutine = async (id: string) => {
    const now = Date.now();
    const updated = routines.filter((r) => r.id !== id);
    setRoutines(updated);
    StorageService.saveRoutines(updated, true);
    StorageService.setLastLocalEditTime(now);

    // Update in Firestore
    await CloudSyncService.uploadAllRoutines(syncKey, updated, now);
  };

  const handleMoveRoutine = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= routines.length) return;
    const now = Date.now();
    const updated = [...routines];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setRoutines(updated);
    StorageService.saveRoutines(updated, true);
    StorageService.setLastLocalEditTime(now);

    // Update order in Firestore
    await CloudSyncService.uploadAllRoutines(syncKey, updated, now);
  };

  const handleResetData = async () => {
    const now = Date.now();
    setRoutines(DEFAULT_ROUTINES);
    StorageService.saveRoutines(DEFAULT_ROUTINES, true);
    StorageService.setLastLocalEditTime(now);
    await CloudSyncService.uploadAllRoutines(syncKey, DEFAULT_ROUTINES, now);
    setVoiceSettings(DEFAULT_VOICE_SETTINGS);
    StorageService.saveVoiceSettings(DEFAULT_VOICE_SETTINGS);
    setToastMessage('メニューと音声設定を初期状態にリセットしました');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleForceUpdateToLatest = async () => {
    try {
      // Unregister service workers and clear browser caches so the latest app code loads cleanly
      // without wiping user-customized sets, reps, or durations
      if (typeof window !== 'undefined') {
        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const reg of registrations) {
            await reg.unregister();
          }
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          for (const key of keys) {
            await caches.delete(key);
          }
        }
      }

      setToastMessage('最新プログラム(v3.6)に更新しました！再読み込み中…');

      // 2. Force browser to reload with cache buster
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          const cleanPath = window.location.origin + window.location.pathname;
          window.location.replace(`${cleanPath}?v=${Date.now()}`);
        }
      }, 500);
    } catch (e) {
      console.error('handleForceUpdateToLatest error:', e);
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Top Header */}
      <Header
        voiceSettings={voiceSettings}
        onUpdateVoiceSettings={handleUpdateVoiceSettings}
        onOpenQuickTimer={() => setActiveTab('quick')}
        onOpenSharePhone={() => setIsSharePhoneOpen(true)}
        onOpenSmartphoneVoiceGuide={() => setIsSmartphoneVoiceModalOpen(true)}
        onOpenVolumeModal={() => setIsVolumeModalOpen(true)}
        isCloudConnected={isCloudConnected}
      />

      {/* Save / Sync Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2 text-xs border border-emerald-400 animate-in fade-in slide-in-from-top-2">
          <span className="w-4 h-4 rounded-full bg-slate-950 text-emerald-400 flex items-center justify-center text-[10px]">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-20">
        {activeTab === 'routines' && (
          <RoutineList
            routines={routines}
            onStartRoutine={handleStartRoutine}
            onEditRoutine={handleEditRoutine}
            onCreateRoutine={handleCreateRoutine}
            onDeleteRoutine={handleDeleteRoutine}
            onMoveRoutine={handleMoveRoutine}
            voiceSettings={voiceSettings}
            onUpdateRoutineVoice={handleUpdateRoutineVoice}
            onSyncLatestDefaults={async (forceReset = false) => {
              const latest = forceReset
                ? StorageService.forceResetToLatestCodebaseDefaults()
                : StorageService.smartSyncWithCodebaseDefaults();
              const now = Date.now();
              setRoutines(latest);
              await CloudSyncService.uploadAllRoutines(syncKey, latest, now);
              const totalExercises = latest.reduce((sum, r) => sum + (r.items?.length || 0), 0);
              setToastMessage(
                forceReset
                  ? `規定メニューを初期値にリセットしました（全${latest.length}メニュー / 計${totalExercises}種目）`
                  : `規定種目（全${latest.length}メニュー / 計${totalExercises}種目）を同期しました（変更した内容は保持されています）`
              );
              setTimeout(() => setToastMessage(null), 3500);
            }}
          />
        )}

        {activeTab === 'quick' && (
          <QuickTimerTab
            voiceSettings={voiceSettings}
            onUpdateVoiceSettings={handleUpdateVoiceSettings}
            onOpenSmartphoneVoiceGuide={() => setIsSmartphoneVoiceModalOpen(true)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={voiceSettings}
            onUpdateSettings={handleUpdateVoiceSettings}
            onResetData={handleResetData}
            onForceUpdateToLatest={handleForceUpdateToLatest}
            onOpenSharePhone={() => setIsSharePhoneOpen(true)}
            onOpenSmartphoneVoiceGuide={() => setIsSmartphoneVoiceModalOpen(true)}
            onOpenVolumeModal={() => setIsVolumeModalOpen(true)}
            syncKey={syncKey}
            onUpdateSyncKey={handleUpdateSyncKey}
            routines={routines}
            onRoutinesSynced={(synced) => {
              setRoutines(synced);
              StorageService.saveRoutines(synced, false);
            }}
          />
        )}
      </main>

      {/* Bottom Thumb Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        hasActiveSession={isPlayerOpen}
      />

      {/* Share to Phone Modal */}
      <SharePhoneModal
        isOpen={isSharePhoneOpen}
        onClose={() => setIsSharePhoneOpen(false)}
        syncKey={syncKey}
        onUpdateSyncKey={handleUpdateSyncKey}
        routines={routines}
        onRoutinesSynced={(synced) => {
          setRoutines(synced);
          StorageService.saveRoutines(synced, false);
        }}
        onForceUpdateToLatest={handleForceUpdateToLatest}
      />

      {/* Smartphone Music & Voice Volume Balance Modal (Spotify/Apple Music 対応) */}
      <MusicVolumeBalanceModal
        isOpen={isVolumeModalOpen}
        onClose={() => setIsVolumeModalOpen(false)}
        voiceSettings={voiceSettings}
        onUpdateVoiceSettings={handleUpdateVoiceSettings}
      />

      {/* Smartphone Voice Guidance & Test Modal */}
      <SmartphoneVoiceGuideModal
        isOpen={isSmartphoneVoiceModalOpen}
        onClose={() => setIsSmartphoneVoiceModalOpen(false)}
        voiceSettings={voiceSettings}
        onUpdateVoiceSettings={handleUpdateVoiceSettings}
      />

      {/* Routine Voice Player Modal */}
      <RoutinePlayerModal
        routine={activePlayingRoutine}
        voiceSettings={voiceSettings}
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
        onOpenSmartphoneVoiceGuide={() => setIsSmartphoneVoiceModalOpen(true)}
        onUpdateVoiceSettings={handleUpdateVoiceSettings}
      />

      {/* Routine Custom Creation & Editor Modal */}
      <RoutineEditorModal
        routine={editingRoutine}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveRoutine}
        onDelete={handleDeleteRoutine}
        voiceSettings={voiceSettings}
      />
    </div>
  );
}
