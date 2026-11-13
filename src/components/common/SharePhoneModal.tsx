import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Copy,
  Check,
  Smartphone,
  Sparkles,
  UploadCloud,
  DownloadCloud,
  KeyRound,
  CheckCircle2,
  ExternalLink,
  Info,
  WifiOff,
  Download,
  Share2,
  PlusSquare,
  ShieldCheck,
  Send,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { CustomRoutine } from '../../types';
import {
  CloudSyncService,
  getLiveAppUrl,
  DEV_APP_URL,
  PREVIEW_APP_URL,
} from '../../utils/firebaseSync';

interface SharePhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  syncKey: string;
  onUpdateSyncKey?: (newKey: string) => void;
  routines: CustomRoutine[];
  onRoutinesSynced?: (routines: CustomRoutine[]) => void;
  onForceUpdateToLatest?: () => Promise<void>;
}

export const SharePhoneModal: React.FC<SharePhoneModalProps> = ({
  isOpen,
  onClose,
  syncKey,
  onUpdateSyncKey,
  routines,
  onRoutinesSynced,
  onForceUpdateToLatest,
}) => {
  const [modalTab, setModalTab] = useState<'app_install' | 'qr_code'>('app_install');
  const [copied, setCopied] = useState(false);
  const [isUpdatingCode, setIsUpdatingCode] = useState(false);
  const [isEditingKey, setIsEditingKey] = useState(false);
  const [inputKey, setInputKey] = useState(syncKey);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  // URL Mode: 'dev' is the active running instance, 'preview' is public shared
  const [urlMode, setUrlMode] = useState<'dev' | 'preview'>('dev');

  const activeBaseUrl = urlMode === 'preview' ? PREVIEW_APP_URL : getLiveAppUrl();
  const pairedUrl = `${activeBaseUrl}?syncKey=${encodeURIComponent(syncKey)}`;

  // Automatically upload the current PC routines to Firestore whenever the modal opens
  useEffect(() => {
    if (isOpen && syncKey && routines.length > 0) {
      CloudSyncService.uploadAllRoutines(syncKey, routines).then((success) => {
        if (success) {
          setUploadSuccess(true);
        }
      });
    }
  }, [isOpen, syncKey]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(pairedUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = pairedUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleForceUpload = async () => {
    setIsUploading(true);
    setUploadSuccess(false);
    try {
      const ok = await CloudSyncService.uploadAllRoutines(syncKey, routines);
      if (ok) {
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleForceDownload = async () => {
    setIsDownloading(true);
    setDownloadMsg(null);
    try {
      const result = await CloudSyncService.fetchLatestFromCloud(syncKey);
      if (result && result.routines.length > 0) {
        if (onRoutinesSynced) {
          onRoutinesSynced(result.routines);
        }
        setDownloadMsg(`クラウドから最新 ${result.routines.length}メニュー（全${result.totalExercises}種目）を受信しました！`);
      } else {
        setDownloadMsg('クラウドに保存されたメニューがまだありません。');
      }
      setTimeout(() => setDownloadMsg(null), 3500);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSaveCustomKey = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputKey.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (clean.length >= 3) {
      if (onUpdateSyncKey) {
        onUpdateSyncKey(clean);
      }
      setIsEditingKey(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-auto">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">
                スマホアプリ化＆オフライン利用
              </h2>
              <p className="text-[11px] text-emerald-400 font-medium">
                PWA対応・電波なしでも完全動作
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => setModalTab('app_install')}
            className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
              modalTab === 'app_install'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>スマホアプリ化（PC不要手順）</span>
          </button>
          <button
            type="button"
            onClick={() => setModalTab('qr_code')}
            className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
              modalTab === 'qr_code'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>PC画面からQRスキャン</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {modalTab === 'app_install' ? (
            <div className="space-y-4">
              {/* Highlight Card: Offline Capabilities */}
              <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>完全オフライン稼働（PWA）に対応しました</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Service Workerにより、一度スマホでアクセスしてホーム画面に追加すれば、<strong>地下ジムや電波のない場所、機内モードでもオフラインで全機能（音声タイマー、キープ秒数・回数ピッカー、メニュー作成）が完全動作</strong>します。
                </p>
              </div>

              {/* Methods other than scanning PC screen */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>PCのQRコードを使わずにスマホに入れる方法</span>
                </div>

                {/* Data Sync & Version Update Info Card */}
                <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-3.5 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-300">
                    <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>最新版 (v3.6) を確実にスマホへ引き継ぐポイント</span>
                  </div>
                  <ul className="text-[11px] text-slate-300 space-y-1.5 leading-relaxed list-disc list-inside">
                    <li>
                      <strong className="text-white">URLの違いに注意：</strong>
                      修正直後の最新版は <strong className="text-emerald-400 font-mono">開発用URL (ais-dev-...)</strong> に即時反映されます。公開共有URL (<span className="font-mono">ais-pre-...</span>) は、AI Studio右上の共有/再公開を行わないと古いプログラムのままになります。
                    </li>
                    <li>
                      <strong className="text-white">ホーム画面アイコンのキャッシュ：</strong>
                      iPhoneのホーム画面に追加済みのアイコンは古いプログラムを保持するため、ヘッダー右上に <strong className="text-emerald-400 font-mono">v3.6</strong> と表示されていない場合は下のボタンでキャッシュを消去してください。
                    </li>
                  </ul>
                  {onForceUpdateToLatest && (
                    <button
                      type="button"
                      disabled={isUpdatingCode}
                      onClick={async () => {
                        setIsUpdatingCode(true);
                        await onForceUpdateToLatest();
                      }}
                      className="w-full mt-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isUpdatingCode ? 'animate-spin' : ''}`} />
                      <span>{isUpdatingCode ? '更新中…' : 'この端末のキャッシュを消去して最新版 (v3.6) を読み込む'}</span>
                    </button>
                  )}
                </div>

                {/* Step 1: Copy URL & Send to Phone */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold flex items-center justify-center">1</span>
                      <span>URLを自分宛てに送信する</span>
                    </span>
                    <span className="text-[10px] text-slate-400">LINE / メール / メモ</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    下のボタンでURLをコピーし、<strong>LINEの「Keepメモ」や自分宛てのメール、Slack、iPhoneの「AirDrop」</strong>などでスマホへ送ります。
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-900 border border-slate-750 rounded-xl px-3 py-2 text-[11px] text-slate-300 font-mono truncate select-all">
                      {pairedUrl}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className={`h-9 px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 shrink-0 ${
                        copied
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'コピー済み' : 'URLコピー'}</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                    <span className="text-emerald-400 font-semibold">● 現在稼働中のライブURL（即時利用可）</span>
                    <a
                      href={pairedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 underline font-medium"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>PCで開いてテスト</span>
                    </a>
                  </div>
                </div>

                {/* Step 2: Install to Smartphone Homescreen */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold flex items-center justify-center">2</span>
                      <span>スマホで開き「ホーム画面に追加」する</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-medium">アプリアイコン化</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* iPhone Instructions */}
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-white flex items-center justify-between">
                        <span>🍎 iPhone (Safari) の場合</span>
                        <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded">重要</span>
                      </div>
                      <ol className="text-[10px] text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
                        <li>Google KeepやLINEではなく、<strong className="text-emerald-400">標準「Safari」</strong>で開く</li>
                        <li>下部中央の<strong>「共有（四角に上矢印）」</strong>アイコンをタップ</li>
                        <li>メニュー内の<strong>「ホーム画面に追加」</strong>をタップして「追加」</li>
                      </ol>
                      <p className="text-[9px] text-emerald-400/90 pt-1 border-t border-slate-800">
                        ✓ ホーム画面から起動すれば、翌日以降も待機画面が出ず0.1秒で即時起動します！
                      </p>
                    </div>

                    {/* Android Instructions */}
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-white flex items-center gap-1">
                        <span>🤖 Android (Chrome) の場合</span>
                      </div>
                      <ol className="text-[10px] text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
                        <li>ChromeでURLを開く</li>
                        <li>右上にある<strong>「︙（メニュー）」</strong>をタップ</li>
                        <li><strong>「アプリをインストール」</strong>または「ホーム画面に追加」をタップ</li>
                      </ol>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400">
                    ※ ホーム画面に追加するとブラウザのアドレスバーが消え、App Store / Google Play のネイティブアプリと同じ全画面で起動します。
                  </p>
                </div>

                {/* Step 3: Other Methods (Native Packaging / Store / APK) */}
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3.5 space-y-2">
                  <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5 text-cyan-400" />
                    <span>その他のアプリ化手法（APK作成・ストア公開）</span>
                  </div>
                  <ul className="text-[11px] text-slate-400 space-y-1.5 leading-relaxed list-disc list-inside">
                    <li>
                      <strong>PWABuilder / Capacitor</strong>: 本PWAはWeb標準マニフェストとService Workerを備えているため、CapacitorやPWABuilderを通すことで、数コマンドで<strong>Android（.apk）やiOS（Xcode / TestFlight）のネイティブアプリ</strong>に変換可能です。
                    </li>
                    <li>
                      <strong>スマホのブラウザブックマーク</strong>: ホーム画面に追加せずとも、Safariの「ブックマーク」や「お気に入り」に登録しておくだけでもオフラインで利用できます。
                    </li>
                  </ul>
                </div>

                {/* Troubleshooting Card */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 space-y-2 text-[11px]">
                  <div className="font-bold flex items-center gap-1.5 text-amber-300 text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>スマホでエラー画面が出る場合の解決方法</span>
                  </div>
                  <div className="space-y-2 text-slate-300">
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <strong className="text-white block text-xs mb-0.5">
                        ①「Action required to load your app」と英語が出る場合
                      </strong>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        Googleのセキュリティ認証画面です。画面中央のボタン<strong className="text-emerald-400">「Authenticate in new window」</strong>を1回タップして許可するとアプリが即座に起動します。
                      </p>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <strong className="text-white block text-xs mb-0.5">
                        ② LINE等のカメラで読み取って動かない場合
                      </strong>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        LINE等のアプリ内ブラウザではGoogle認証がブロックされることがあります。<strong className="text-white">iPhoneならSafari、AndroidならChrome</strong>で開いてください。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Cloud Sync Status */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>同期コード: <strong className="font-mono text-emerald-400">{syncKey}</strong></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditingKey(!isEditingKey)}
                    className="text-[11px] text-slate-400 hover:text-white underline"
                  >
                    {isEditingKey ? '閉じる' : 'コード変更'}
                  </button>
                </div>

                {/* Cloud Upload / Download Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleForceUpload}
                    disabled={isUploading}
                    className="py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-md"
                    title="PCの最新メニューをクラウドに上書き保存"
                  >
                    <UploadCloud className={`w-3.5 h-3.5 ${isUploading ? 'animate-bounce' : ''}`} />
                    <span>{isUploading ? '送信中…' : 'PCデータを送信'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleForceDownload}
                    disabled={isDownloading}
                    className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                    title="クラウドから最新データを取得"
                  >
                    <DownloadCloud className={`w-3.5 h-3.5 text-emerald-400 ${isDownloading ? 'animate-spin' : ''}`} />
                    <span>{isDownloading ? '取得中…' : '最新データを受信'}</span>
                  </button>
                </div>

                {downloadMsg && (
                  <div className="text-[11px] text-center font-medium text-emerald-300 bg-emerald-500/15 py-1.5 px-2 rounded-lg border border-emerald-500/20">
                    {downloadMsg}
                  </div>
                )}
              </div>

              {/* Change sync code form if editing */}
              {isEditingKey && (
                <form onSubmit={handleSaveCustomKey} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2">
                  <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>同期コードを手動で設定（スマホと揃える場合など）</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputKey}
                      onChange={(e) => setInputKey(e.target.value)}
                      placeholder="例: fit-main"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl"
                    >
                      適用
                    </button>
                  </div>
                  {syncKey !== 'fit-main' && (
                    <button
                      type="button"
                      onClick={() => {
                        setInputKey('fit-main');
                        if (onUpdateSyncKey) onUpdateSyncKey('fit-main');
                        setIsEditingKey(false);
                      }}
                      className="w-full text-[11px] text-emerald-400 hover:text-emerald-300 font-bold bg-emerald-500/10 hover:bg-emerald-500/20 py-1.5 rounded-lg border border-emerald-500/30 transition-colors"
                    >
                      標準コード「fit-main」にワンタップで揃える
                    </button>
                  )}
                </form>
              )}

              {/* URL Mode Switcher */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300">接続先URLの選択</span>
                  <span className="text-[10px] text-emerald-400 font-medium">
                    {urlMode === 'preview' ? '● 公開共有URL（iPhoneホーム画面に最も推奨）' : '○ 開発URL（開発者PC用）'}
                  </span>
                </div>
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setUrlMode('preview')}
                    className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-center transition-colors ${
                      urlMode === 'preview'
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    公開共有URL（スマホ・推奨）
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrlMode('dev')}
                    className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-center transition-colors ${
                      urlMode === 'dev'
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    開発用URL（PC用）
                  </button>
                </div>
                <p className="text-[10px] text-emerald-400/90 bg-emerald-950/40 p-2 rounded-xl border border-emerald-500/30">
                  {urlMode === 'preview'
                    ? '✓ 公開共有URL: Googleログイン不要。iPhoneのSafariで開いて「ホーム画面に追加」するのに最も適しています。'
                    : '※ 開発用URL: PCブラウザやリアルタイム開発確認用です。'}
                </p>
              </div>

              {/* QR Code Card */}
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 flex flex-col items-center text-center space-y-2.5">
                <div className="p-3 bg-white rounded-2xl shadow-md">
                  <QRCodeSVG value={pairedUrl} size={160} level="M" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-white flex items-center justify-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>スマホカメラでQRコードをスキャン</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    現在稼働中のライブサーバーへ直結します
                  </p>
                  <div className="pt-1">
                    <a
                      href={pairedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 underline font-medium"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>PCの別タブでこのURLを開いて確認</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Troubleshooting Card */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 space-y-2 text-[11px]">
                <div className="font-bold flex items-center gap-1.5 text-amber-300 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>スマホでエラー画面が出る場合の解決方法</span>
                </div>
                <div className="space-y-2 text-slate-300">
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <strong className="text-white block text-xs mb-0.5">
                      ①「Action required to load your app」と英語が出る場合
                    </strong>
                    <p className="text-slate-300 leading-relaxed text-[11px]">
                      Googleのセキュリティ認証画面です。画面中央のボタン<strong className="text-emerald-400">「Authenticate in new window」</strong>を1回タップして許可するとアプリが即座に起動します。
                    </p>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <strong className="text-white block text-xs mb-0.5">
                      ② LINE等のカメラで読み取って動かない場合
                    </strong>
                    <p className="text-slate-300 leading-relaxed text-[11px]">
                      LINE等のアプリ内ブラウザではGoogle認証がブロックされることがあります。<strong className="text-white">iPhoneならSafari、AndroidならChrome</strong>で開いてください。
                    </p>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <strong className="text-white block text-xs mb-0.5">
                      ③ 404エラーが出る場合
                    </strong>
                    <p className="text-slate-300 leading-relaxed text-[11px]">
                      接続先を上部の<strong className="text-emerald-400">「ライブURL（推奨）」</strong>に切り替えてQRをスキャンしてください。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
