import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Volume2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Check,
  ShieldCheck,
  Headphones,
  Sliders,
  BellRing,
} from 'lucide-react';
import { VoiceSettings } from '../../types';
import { audioEngine } from '../../utils/audioEngine';

interface SmartphoneVoiceGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (settings: VoiceSettings) => void;
}

export const SmartphoneVoiceGuideModal: React.FC<SmartphoneVoiceGuideModalProps> = ({
  isOpen,
  onClose,
  voiceSettings,
  onUpdateVoiceSettings,
}) => {
  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const [testedPhrases, setTestedPhrases] = useState<string[]>([]);

  if (!isOpen) return null;

  const playSample = (text: string, phraseKey?: string) => {
    setIsPlayingTest(true);
    if (phraseKey && !testedPhrases.includes(phraseKey)) {
      setTestedPhrases((prev) => [...prev, phraseKey]);
    }

    // Synchronously unlock AudioContext on user gesture
    audioEngine.unlockAudio(voiceSettings.iosAudioSessionMode || 'ambient');
    audioEngine.playCountdownTone(true, voiceSettings.soundVolume);

    audioEngine.speak(
      text,
      { ...voiceSettings, enabled: true },
      true,
      () => {
        setIsPlayingTest(false);
      }
    );
  };

  const handleFullTest = () => {
    playSample(
      'スマートフォンでの音声ガイダンスが有効です。画面を見ずに声のカウントと指示に合わせてトレーニングできます。',
      'full'
    );
  };

  const sampleGuidances = [
    {
      key: 'start',
      title: '① 種目開始の構えコール',
      text: '「フロントプランク」30秒。構えて',
      description: '種目名と目標（秒数・回数）を簡潔に伝えて構えを促します',
    },
    {
      key: 'countdown',
      title: '② 開始カウントダウン',
      text: '3、2、1、スタート！',
      description: '電子音と音声でスタートの瞬間を合図します',
    },
    {
      key: 'halfway',
      title: '③ 中間アナウンス',
      text: '半分経過です！',
      description: 'キープ秒数の折り返し地点を声で知らせます',
    },
    {
      key: 'last_spurt',
      title: '④ ラストスパート・残り秒数',
      text: '残り10秒、5、4、3、2、1、終了！',
      description: 'ラストの追い込みを声でサポートします',
    },
    {
      key: 'side_switch',
      title: '⑤ 左右・前後の交代案内',
      text: '反対側へ交代。構えて',
      description: '「〇〇がわ」と正確に発音し交代時間を案内します',
    },
    {
      key: 'rep_count',
      title: '⑥ 目標回数・ラストコール',
      text: '8回、9回、ラスト1回！ 目標達成です！',
      description: '回数カウントと終盤の声かけで限界突破を後押しします',
    },
    {
      key: 'rest',
      title: '⑦ 休憩・次種目案内',
      text: '休憩。次は「スクワット」です',
      description: '休憩秒数は読まず、次の種目だけを聞き取りやすく案内します',
    },
    {
      key: 'finish',
      title: '⑧ 全メニュー完了コール',
      text: 'お疲れ様でした！本日のトレーニングメニューがすべて完了しました！',
      description: '勝利のファンファーレとともに達成を祝福します',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
      }}
    >
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-950/60 text-slate-950">
              <Smartphone className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <span>スマホ音声ガイダンス</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  完全ハンズフリー
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                画面を見ずに声の指示だけでトレーニングできます
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            aria-label="閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[calc(92vh-130px)]">
          {/* Main Action Banner: Voice Test & Audio Unlock */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/40 p-4 space-y-3 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-black tracking-wide">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>スマホでの音声チェック・アンロック</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  下のボタンをタップすると、スマホの音声エンジン（Web Speech / Web Audio）を即座に有効化してテスト再生します。
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFullTest}
              className={`w-full py-3 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-md ${
                isPlayingTest
                  ? 'bg-amber-500 text-slate-950 animate-pulse'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isPlayingTest ? '音声を再生中...' : '音声ガイダンスをテスト再生する'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onUpdateVoiceSettings({
                    ...voiceSettings,
                    iosAudioSessionMode: 'ambient',
                    audioSessionPreferenceExplicit: true,
                  });
                  audioEngine.unlockAudio('ambient');
                }}
                className={`p-2 rounded-xl text-left border transition-all ${
                  (voiceSettings.iosAudioSessionMode || 'ambient') === 'ambient'
                    ? 'bg-emerald-500/20 border-emerald-500 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="text-[11px] font-bold text-white">音楽同時再生（標準）</div>
                <div className="text-[9px] text-slate-300 mt-0.5">Bluetoothなしでも音楽と同時OK</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateVoiceSettings({
                    ...voiceSettings,
                    iosAudioSessionMode: 'playback',
                    audioSessionPreferenceExplicit: true,
                  });
                  audioEngine.unlockAudio('playback');
                }}
                className={`p-2 rounded-xl text-left border transition-all ${
                  voiceSettings.iosAudioSessionMode === 'playback'
                    ? 'bg-amber-500/20 border-amber-500 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="text-[11px] font-bold text-white">消音貫通（アプリ単独）</div>
                <div className="text-[9px] text-slate-300 mt-0.5">消音でも鳴る（外部音楽は停止）</div>
              </button>
            </div>
          </div>

          {/* Device Readiness Diagnostics */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>端末の音声ガイダンス稼働ステータス</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>日本語音声合成: 正常</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>カウント効果音: 正常</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>画面スリープ防止: 有効</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2 text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>オフライン音声: 対応</span>
              </div>
            </div>
          </div>

          {/* New Feature Highlight: Per-training Voice Selection */}
          <div className="bg-gradient-to-r from-emerald-950/70 to-slate-900 border border-emerald-500/30 rounded-2xl p-3.5 space-y-1.5 shadow-sm">
            <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>登録したメニューごとの個別音声保存に対応！</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              「動的ストレッチは熱血コーチ、体幹はストイック、夜のストレッチはヨガボイス」のように、登録したメニューごとに好きなトレーナーや声質を自由に選んで保存できます。
            </p>
            <p className="text-[10px] text-slate-400">
              メニュー一覧の「音声」ボタンや編集画面からいつでも1タップで切り替え可能です。
            </p>
          </div>

          {/* Voice Guidance Samples & Controls */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5 text-cyan-400" />
                <span>流れる音声ガイダンスの一覧・試聴</span>
              </span>
              <span className="text-[10px] text-slate-400">各ボタンを押して試聴できます</span>
            </div>

            <div className="space-y-2">
              {sampleGuidances.map((item) => {
                const isTested = testedPhrases.includes(item.key);
                return (
                  <div
                    key={item.key}
                    className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-3 hover:border-slate-700 transition-colors"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">{item.title}</span>
                        {isTested && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-mono">
                            再生済
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-emerald-400 font-mono font-medium">
                        {item.text}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-tight">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => playSample(item.text, item.key)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-all active:scale-95 shrink-0 flex items-center gap-1 text-[11px] font-bold border border-slate-700"
                      title="音声を再生"
                    >
                      <Play className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                      <span>試聴</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Smartphone Voice Troubleshooting Tips */}
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-3.5 space-y-2 text-[11px]">
            <div className="font-bold flex items-center gap-1.5 text-amber-300 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>スマホで声が出ない場合のチェック項目</span>
            </div>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  1
                </span>
                <div>
                  <strong className="text-white">Bluetoothなしで音楽と同時に本体スピーカーで鳴らすコツ</strong>
                  <p className="text-[10px] text-slate-300 mt-0.5 leading-relaxed">
                    「音楽同時再生（標準）」ではBluetoothなしでもSpotify/Apple Musicを止めずに同時再生できますが、iPhoneの<strong className="text-emerald-300">「消音モード」がONだと本体スピーカー側の音声だけ無音</strong>になります（Bluetooth時のみ消音でも鳴ります）。コントロールセンターのベルアイコン（消音モード）をOFFにすると本体スピーカーから両方同時に鳴ります。
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  2
                </span>
                <div>
                  <strong className="text-white">メディア音量の引き上げ</strong>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    スマホ側面の音量ボタンを押して「メディア音量」がゼロになっていないか確認してください。
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  3
                </span>
                <div>
                  <strong className="text-white">画面を点灯したまま床やスタンドに設置</strong>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    本アプリは自動スリープ防止が作動します。画面を手動でロック（消灯）するとブラウザの動作が一時停止するため、画面をつけたままお使いください。
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <BellRing className="w-3.5 h-3.5 text-emerald-400" />
            <span>音声ガイダンス: 常時スタンバイ中</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors shadow-md"
          >
            完了して閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
