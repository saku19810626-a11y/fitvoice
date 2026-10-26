import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { RoutineList } from './components/routine/RoutineList';
import { RoutineEditorModal } from './components/routine/RoutineEditorModal';
import { RoutinePlayerModal } from './components/player/RoutinePlayerModal';
import { QuickTimerTab } from './components/quick/QuickTimerTab';
import { SettingsTab } from './components/settings/SettingsTab';
import { SharePhoneModal } from './components/common/SharePhoneModal';
import { SmartphoneVoiceGuideModal } from './components/common/SmartphoneVoiceGuideModal';
import { CustomRoutine, VoiceSettings, RoutineVoiceOverride } from './types';
import { StorageService, DEFAULT_ROUTINES, DEFAULT_VOICE_SETTINGS } from './utils/storage';
import { CloudSyncService, getOrCreateSyncKey, setCustomSyncKey } from './utils/firebaseSync';
import { audioEngine, getVoicePreset } from './utils/audioEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('routines');

  // Routines & Voice settings state
  const [routines, setRoutines] = useState<CustomRoutine[]>([]);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(StorageService.getVoiceSettings());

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

  // Smartphone Share Modal & Smartphone Voice Guide Modal
  const [isSharePhoneOpen, setIsSharePhoneOpen] = useState(false);
  const [isSmartphoneVoiceModalOpen, setIsSmartphoneVoiceModalOpen] = useState(false);

  // Load local settings & subscribe to real-time Cloud Sync
  useEffect(() => {
    // 1. Initial fast load from local cache
    const cachedRoutines = StorageService.getRoutines();
    setRoutines(cachedRoutines);
    setVoiceSettings(StorageService.getVoiceSettings());

    // If opened on smartphone via QR code / link with ?syncKey in URL,
    // this is a receiver device: fetch latest from server immediately and NEVER overwrite cloud with empty local state!
    const isReceiver = typeof window !== 'undefined' && window.location.search.includes('syncKey');
    if (isReceiver) {
      CloudSyncService.fetchLatestFromCloud(syncKey).then((latest) => {
        if (latest && latest.length > 0) {
          setRoutines(latest);
          StorageService.saveRoutines(latest);
        }
      });
    } else if (cachedRoutines && cachedRoutines.length > 0) {
      // Primary sender device: back up local routines to cloud so phone can access them
      CloudSyncService.uploadAllRoutines(syncKey, cachedRoutines);
    }

    // 2. Subscribe to real-time updates for this syncKey with local edit time guard
    const unsubscribe = CloudSyncService.subscribeToRoutines(
      syncKey,
      (syncedList) => {
        setRoutines(syncedList);
      },
      ({ connected }) => {
        setIsCloudConnected(connected);
      },
      () => lastLocalEditTimeRef.current
    );

    return () => {
      unsubscribe();
    };
  }, [syncKey]);

  // Start background music at constant steady volume on FITVOICE launch (if not off)
  useEffect(() => {
    const settings = StorageService.getVoiceSettings();
    const mode = settings.bgmMode || 'off';
    const volume = settings.bgmVolume ?? 0.25;
    audioEngine.configureAudioSession();
    audioEngine.ensureAmbientCarrier();
    audioEngine.setConstantVolumeMode(true);

    const tryStart = () => {
      audioEngine.configureAudioSession();
      audioEngine.ensureAmbientCarrier();
      if (mode !== 'off') {
        audioEngine.unlockAudio();
        if (!audioEngine.isBgmPlaying()) {
          audioEngine.startBgm(mode, volume);
        }
      }
    };

    // Attempt immediately if browser already allows audio
    tryStart();

    // Attach user gesture listeners for mobile browsers requiring first interaction to play audio
    const handleGesture = () => {
      tryStart();
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      window.removeEventListener('touchend', handleGesture);
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };

    window.addEventListener('pointerdown', handleGesture, { once: true });
    window.addEventListener('touchstart', handleGesture, { once: true });
    window.addEventListener('touchend', handleGesture, { once: true });
    window.addEventListener('click', handleGesture, { once: true });
    window.addEventListener('keydown', handleGesture, { once: true });

    // Handle return from lock screen or background tab
    const handleVisibility = () => {
      if (!document.hidden) {
        audioEngine.configureAudioSession();
        if (mode !== 'off') {
          audioEngine.unlockAudio();
          if (!audioEngine.isBgmPlaying()) {
            audioEngine.startBgm(mode, volume);
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      window.removeEventListener('touchend', handleGesture);
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const handleUpdateVoiceSettings = (newSettings: VoiceSettings) => {
    setVoiceSettings(newSettings);
    StorageService.saveVoiceSettings(newSettings);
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

  const handleSaveRoutine = (saved: CustomRoutine) => {
    lastLocalEditTimeRef.current = Date.now();
    let updated: CustomRoutine[];
    const exists = routines.some((r) => r.id === saved.id);
    if (exists) {
      updated = routines.map((r) => (r.id === saved.id ? saved : r));
    } else {
      updated = [saved, ...routines];
    }
    setRoutines(updated);
    StorageService.saveRoutines(updated);

    // Save full list to Firestore so smartphone instantly receives the exact updated menu
    CloudSyncService.uploadAllRoutines(syncKey, updated);

    // Display confirmation toast
    setToastMessage(`「${saved.name}」を保存しました！`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateRoutineVoice = (routineId: string, voiceOverride: RoutineVoiceOverride) => {
    lastLocalEditTimeRef.current = Date.now();
    const updated = routines.map((r) =>
      r.id === routineId ? { ...r, voice: voiceOverride } : r
    );
    setRoutines(updated);
    StorageService.saveRoutines(updated);
    CloudSyncService.uploadAllRoutines(syncKey, updated);

    const target = routines.find((r) => r.id === routineId);
    const routineName = target?.name || 'メニュー';
    const preset = getVoicePreset(voiceOverride.voiceCharacter);
    const label = voiceOverride.useCustomVoice ? preset.name : 'アプリ標準設定';
    setToastMessage(`「${routineName}」の音声を「${label}」に保存しました！`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDeleteRoutine = (id: string) => {
    lastLocalEditTimeRef.current = Date.now();
    const updated = routines.filter((r) => r.id !== id);
    setRoutines(updated);
    StorageService.saveRoutines(updated);

    // Update in Firestore
    CloudSyncService.uploadAllRoutines(syncKey, updated);
  };

  const handleMoveRoutine = (index: number, direction: 'up' | 'down') => {
    lastLocalEditTimeRef.current = Date.now();
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= routines.length) return;
    const updated = [...routines];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setRoutines(updated);
    StorageService.saveRoutines(updated);

    // Update order in Firestore
    CloudSyncService.uploadAllRoutines(syncKey, updated);
  };

  const handleResetData = () => {
    lastLocalEditTimeRef.current = Date.now();
    setRoutines(DEFAULT_ROUTINES);
    StorageService.saveRoutines(DEFAULT_ROUTINES);
    CloudSyncService.uploadAllRoutines(syncKey, DEFAULT_ROUTINES);
    setVoiceSettings(DEFAULT_VOICE_SETTINGS);
    StorageService.saveVoiceSettings(DEFAULT_VOICE_SETTINGS);
    setToastMessage('メニューと音声設定を最新の初期状態にリセットしました');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleForceUpdateToLatest = async () => {
    try {
      // 1. Force update stored routines to latest codebase defaults (preserves user voice settings)
      const latest = StorageService.forceResetToLatestCodebaseDefaults();
      setRoutines(latest);

      // Ensure any stale webaudio_voice mode is recovered back to natural TTS speech
      const currentVoice = StorageService.getVoiceSettings();
      if (currentVoice.guidanceAudioMode === 'webaudio_voice') {
        const repairedVoice = { ...currentVoice, guidanceAudioMode: 'tts_speech' as const };
        StorageService.saveVoiceSettings(repairedVoice);
        setVoiceSettings(repairedVoice);
      }

      // 2. Upload latest routines to Firestore cloud
      lastLocalEditTimeRef.current = Date.now();
      await CloudSyncService.uploadAllRoutines(syncKey, latest);

      // 3. Clear Service Workers & all CacheStorage caches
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

      setToastMessage('最新プログラムと種目内容に完全更新しました！再読み込み中…');

      // 4. Force browser to reload with cache buster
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
            onSyncLatestDefaults={() => {
              const latest = StorageService.forceResetToLatestCodebaseDefaults();
              setRoutines(latest);
              CloudSyncService.uploadAllRoutines(syncKey, latest);
              setToastMessage('最新のトレーニング種目内容に同期しました！');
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
            syncKey={syncKey}
            onUpdateSyncKey={handleUpdateSyncKey}
            routines={routines}
            onRoutinesSynced={(synced) => {
              setRoutines(synced);
              StorageService.saveRoutines(synced);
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
          StorageService.saveRoutines(synced);
        }}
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
