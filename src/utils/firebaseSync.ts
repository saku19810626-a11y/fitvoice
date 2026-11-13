import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  onSnapshot,
} from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { CustomRoutine } from '../types';
import { StorageService } from './storage';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);

// Sign in anonymously
signInAnonymously(auth).catch((err) => {
  console.warn('Anonymous auth failed:', err);
});

// Clean any undefined values which Firestore forbids
function cleanForFirestore<T>(data: T): T {
  return JSON.parse(
    JSON.stringify(data, (_, v) => (v === undefined ? null : v))
  );
}

const SYNC_KEY_STORAGE = 'fitvoice_sync_key_v1';
const LAST_SYNC_TS_STORAGE = 'fitvoice_last_sync_ts_v1';

// App URLs
export const DEV_APP_URL = 'https://ais-dev-r3n77spuu2pfh2fv4i3is7-4189150192.asia-east1.run.app';
export const PREVIEW_APP_URL = 'https://ais-pre-r3n77spuu2pfh2fv4i3is7-4189150192.asia-east1.run.app';

// The live working URL for this running instance
export function getLiveAppUrl(): string {
  if (typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('localhost')) {
    return window.location.origin;
  }
  return DEV_APP_URL;
}

/**
 * Get or initialize current Sync Key
 */
export function getOrCreateSyncKey(): string {
  if (typeof window === 'undefined') return 'fit-main';

  // 1. Check URL parameters (from QR code scan or URL link)
  try {
    const params = new URLSearchParams(window.location.search);
    const urlKey = params.get('syncKey');
    if (urlKey && /^[a-zA-Z0-9_-]{3,32}$/.test(urlKey)) {
      localStorage.setItem(SYNC_KEY_STORAGE, urlKey);
      return urlKey;
    }
  } catch {
    // ignore
  }

  // 2. Check local storage
  const existing = localStorage.getItem(SYNC_KEY_STORAGE);
  if (existing && /^[a-zA-Z0-9_-]{3,32}$/.test(existing)) {
    return existing;
  }

  // 3. Default shared primary key for all user devices: 'fit-main'
  const defaultKey = 'fit-main';
  localStorage.setItem(SYNC_KEY_STORAGE, defaultKey);
  return defaultKey;
}

export function setCustomSyncKey(key: string): boolean {
  const clean = key.trim();
  if (!/^[a-zA-Z0-9_-]{3,32}$/.test(clean)) return false;
  localStorage.setItem(SYNC_KEY_STORAGE, clean);
  return true;
}

export class CloudSyncService {
  private static unsubscribe: (() => void) | null = null;
  private static isSubscribed = false;

  /**
   * Subscribe to real-time routine updates from Firestore
   */
  public static subscribeToRoutines(
    syncKey: string,
    onRoutinesUpdate: (routines: CustomRoutine[]) => void,
    onStatusChange?: (status: { connected: boolean; count: number; lastSyncedAt: number }) => void,
    getLocalLastEditTime?: () => number
  ): () => void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }

    const syncDocRef = doc(db, 'sync_routines', syncKey);
    this.isSubscribed = true;

    this.unsubscribe = onSnapshot(
      syncDocRef,
      (snapshot) => {
        // If snapshot is from local pending write, ignore to prevent re-render loops or reverting
        if (snapshot.metadata.hasPendingWrites) {
          return;
        }

        if (snapshot.exists()) {
          const data = snapshot.data();
          if (Array.isArray(data.routines) && data.routines.length > 0) {
            const cloudRoutines: CustomRoutine[] = data.routines;
            const cloudUpdatedAt = data.updatedAt || 0;
            const localLastEdit = getLocalLastEditTime
              ? Math.max(getLocalLastEditTime(), StorageService.getLastLocalEditTime())
              : StorageService.getLastLocalEditTime();

            // Conflict Guard: If user made local edits strictly AFTER this cloud snapshot (with >1500ms safety window),
            // NEVER overwrite the local changes! Instead, repair cloud with the latest local routines!
            if (localLastEdit - cloudUpdatedAt > 1500) {
              const currentLocal = StorageService.getRoutines();
              if (currentLocal && currentLocal.length > 0) {
                this.uploadAllRoutines(syncKey, currentLocal, localLastEdit);
              }
              return;
            }

            // Already in sync or within safety tolerance: no update needed
            if (localLastEdit === cloudUpdatedAt || Math.abs(localLastEdit - cloudUpdatedAt) <= 1500) {
              if (onStatusChange) {
                onStatusChange({
                  connected: true,
                  count: cloudRoutines.length,
                  lastSyncedAt: cloudUpdatedAt,
                });
              }
              return;
            }

            // Cloud is genuinely newer: store in local cache with updateTimestamp = false
            StorageService.saveRoutines(cloudRoutines, false);
            StorageService.setLastLocalEditTime(cloudUpdatedAt);
            localStorage.setItem(LAST_SYNC_TS_STORAGE, String(cloudUpdatedAt));

            onRoutinesUpdate(cloudRoutines);

            if (onStatusChange) {
              onStatusChange({
                connected: true,
                count: cloudRoutines.length,
                lastSyncedAt: cloudUpdatedAt,
              });
            }
            return;
          }
        }

        // If document doesn't exist on Firestore yet:
        // Automatically upload local routines to initialize the cloud
        const localRoutines = StorageService.getRoutines();
        this.uploadAllRoutines(syncKey, localRoutines).then(() => {
          if (onStatusChange) {
            onStatusChange({
              connected: true,
              count: localRoutines.length,
              lastSyncedAt: Date.now(),
            });
          }
        });
      },
      (error) => {
        console.warn('Firestore subscription error (offline fallback active):', error);
        if (onStatusChange) {
          onStatusChange({
            connected: false,
            count: StorageService.getRoutines().length,
            lastSyncedAt: Date.now(),
          });
        }
      }
    );

    return () => {
      if (this.unsubscribe) {
        this.unsubscribe();
        this.unsubscribe = null;
      }
      this.isSubscribed = false;
    };
  }

  /**
   * Force download the latest routines from Firestore server (bypassing local cache)
   */
  public static async fetchLatestFromCloud(
    syncKey: string
  ): Promise<{ routines: CustomRoutine[]; updatedAt: number; totalExercises: number } | null> {
    try {
      const syncDocRef = doc(db, 'sync_routines', syncKey);
      let data: any = null;

      try {
        const snapshot = await getDocFromServer(syncDocRef);
        if (snapshot.exists()) {
          data = snapshot.data();
        }
      } catch (serverErr) {
        console.warn('Direct getDocFromServer failed, attempting offline getDoc:', serverErr);
        const snapshot = await getDoc(syncDocRef);
        if (snapshot.exists()) {
          data = snapshot.data();
        }
      }

      // If syncKey is 'fit-main', also check 'fit-g50ecb' in case PC was using it, and pick the newer one
      if (syncKey === 'fit-main') {
        try {
          const gDoc = await getDoc(doc(db, 'sync_routines', 'fit-g50ecb'));
          if (gDoc.exists()) {
            const gData = gDoc.data();
            if (gData && Array.isArray(gData.routines) && (!data || (gData.updatedAt || 0) > (data.updatedAt || 0))) {
              data = gData;
            }
          }
        } catch {}
      }

      if (data && Array.isArray(data.routines) && data.routines.length > 0) {
        const routines: CustomRoutine[] = data.routines;
        const updatedAt: number = data.updatedAt || Date.now();
        const totalExercises = routines.reduce((sum, r) => sum + (r.items?.length || 0), 0);

        // Save downloaded routines with updateTimestamp = false so local timestamp does NOT exceed cloud timestamp
        StorageService.saveRoutines(routines, false);
        StorageService.setLastLocalEditTime(updatedAt);
        localStorage.setItem(LAST_SYNC_TS_STORAGE, String(updatedAt));

        return { routines, updatedAt, totalExercises };
      }
    } catch (err) {
      console.error('fetchLatestFromCloud error:', err);
    }
    return null;
  }

  /**
   * Upload all routines to Firestore atomically
   */
  public static async uploadAllRoutines(
    syncKey: string,
    routines?: CustomRoutine[],
    customTimestamp?: number
  ): Promise<boolean> {
    try {
      const syncDocRef = doc(db, 'sync_routines', syncKey);
      const routinesToUpload = routines && routines.length > 0 ? routines : StorageService.getRoutines();
      const now = customTimestamp || Date.now();
      const totalExercises = routinesToUpload.reduce((sum, r) => sum + (r.items?.length || 0), 0);
      const payload = cleanForFirestore({
        syncKey,
        routines: routinesToUpload,
        itemCount: totalExercises,
        routineCount: routinesToUpload.length,
        updatedAt: now,
      });
      await setDoc(syncDocRef, payload, { merge: false });

      // CRITICAL: Always mirror to 'fit-main' so that smartphones opening via plain URL without ?syncKey=
      // will also immediately receive the user's latest routines!
      if (syncKey !== 'fit-main') {
        try {
          const mainDocRef = doc(db, 'sync_routines', 'fit-main');
          await setDoc(mainDocRef, { ...payload, syncKey: 'fit-main' }, { merge: false });
        } catch (mirrorErr) {
          console.warn('Mirroring to fit-main warning:', mirrorErr);
        }
      }

      localStorage.setItem(LAST_SYNC_TS_STORAGE, String(now));
      StorageService.setLastLocalEditTime(now);
      return true;
    } catch (err) {
      console.error('Failed to upload routines to Firestore:', err);
      return false;
    }
  }

  /**
   * Save a single routine (updates in whole list)
   */
  public static async saveRoutine(
    syncKey: string,
    routine: CustomRoutine,
    allRoutines: CustomRoutine[]
  ): Promise<boolean> {
    return this.uploadAllRoutines(syncKey, allRoutines);
  }

  /**
   * Delete a routine (updates in whole list)
   */
  public static async deleteRoutine(
    syncKey: string,
    allRoutines: CustomRoutine[]
  ): Promise<boolean> {
    return this.uploadAllRoutines(syncKey, allRoutines);
  }
}
