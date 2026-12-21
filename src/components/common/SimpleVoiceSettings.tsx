import React from 'react';
import { Volume2 } from 'lucide-react';
import { VoiceSettings } from '../../types';
import { audioEngine } from '../../utils/audioEngine';
import { VOICE_OPTIONS, resolveVoiceId } from '../../utils/voices';

interface SimpleVoiceSettingsProps {
  settings: VoiceSettings;
  onChange: (patch: Partial<VoiceSettings>) => void;
}

/** 選択式の大きなボタン（スマホで押しやすい） */
function Choice(props: { selected: boolean; title: string; desc?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={`w-full text-left p-3 rounded-xl border-2 transition-all active:scale-[0.98] ${
        props.selected ? 'bg-emerald-500/15 border-emerald-500' : 'bg-slate-950/70 border-slate-800'
      }`}
    >
      <div className={`text-base font-bold ${props.selected ? 'text-emerald-300' : 'text-slate-200'}`}>
        {props.selected ? '✓ ' : ''}
        {props.title}
      </div>
      {props.desc && <div className="text-xs text-slate-400 mt-0.5">{props.desc}</div>}
    </button>
  );
}

function Chips<T extends number>(props: {
  value: number;
  items: { v: T; label: string }[];
  onPick: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {props.items.map((it) => (
        <button
          key={it.v}
          type="button"
          onClick={() => props.onPick(it.v)}
          className={`h-12 rounded-xl text-base font-bold transition-all active:scale-95 ${
            Math.abs(props.value - it.v) < 0.06
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-950/70 text-slate-300 border border-slate-800'
          }`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export const SimpleVoiceSettings: React.FC<SimpleVoiceSettingsProps> = ({ settings, onChange }) => {
  const mode = settings.iosAudioSessionMode === 'playback' ? 'playback' : 'ambient';
  const currentVoiceId = resolveVoiceId(null, settings.defaultVoiceId);
  const volume = settings.speechVolume ?? 1.2;
  const prep = settings.prepCountdownSeconds ?? 5;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="text-sm font-bold text-slate-200">声のガイド</div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { on: true, label: '🔊 ON' },
            { on: false, label: '🔇 OFF' },
          ].map((o) => (
            <button
              key={String(o.on)}
              type="button"
              onClick={() => onChange({ enabled: o.on })}
              className={`h-12 rounded-xl text-base font-bold transition-all active:scale-95 ${
                settings.enabled === o.on
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-950/70 text-slate-300 border border-slate-800'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-bold text-slate-200">① 音楽の流し方</div>
        <Choice
          selected={mode === 'ambient'}
          title="🎵 音楽と一緒に流す"
          desc="Spotifyなどを流したまま、カウントの声を重ねます（おすすめ）"
          onClick={() => {
            onChange({ iosAudioSessionMode: 'ambient', audioSessionPreferenceExplicit: true });
            audioEngine.unlockAudio('ambient');
          }}
        />
        <Choice
          selected={mode === 'playback'}
          title="📱 マナーモードでも声を出す"
          desc="音楽は止まります（音楽なしで使う時向け）"
          onClick={() => {
            onChange({ iosAudioSessionMode: 'playback', audioSessionPreferenceExplicit: true });
            audioEngine.unlockAudio('playback');
          }}
        />
      </div>

      <div className="space-y-2">
        <div className="text-sm font-bold text-slate-200">② 声の大きさ</div>
        <div className="text-xs text-slate-400">
          音楽で聞こえにくいときは「大きめ」「特大」を選んでください。
        </div>
        <Chips
          value={volume}
          items={[
            { v: 1.0, label: '標準' },
            { v: 1.2, label: '大きめ' },
            { v: 1.5, label: '特大' },
          ]}
          onPick={(v) => {
            audioEngine.setMasterVoiceVolume(v);
            onChange({ speechVolume: v });
          }}
        />
        <button
          type="button"
          onClick={() => {
            audioEngine.unlockAudio(mode);
            audioEngine.testVoiceVolume(volume, settings);
          }}
          className="w-full h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-base font-bold flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Volume2 className="w-5 h-5" />
          <span>声を試し聞きする</span>
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-bold text-slate-200">③ 声の選択</div>
        <div className="text-xs text-slate-400">タップすると、その声で試し聞きできます。</div>
        <div className="grid grid-cols-1 gap-2">
          {VOICE_OPTIONS.map((v) => (
            <Choice
              key={v.id}
              selected={currentVoiceId === v.id}
              title={v.name}
              desc={v.desc}
              onClick={() => {
                onChange({ defaultVoiceId: v.id });
                audioEngine.unlockAudio(mode);
                audioEngine
                  .setActiveVoice(v.id)
                  .then(() => audioEngine.testVoiceVolume(volume, { ...settings, defaultVoiceId: v.id }))
                  .catch(() => {});
              }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-bold text-slate-200">④ 開始前のカウント</div>
        <Chips
          value={prep}
          items={[
            { v: 3, label: '3秒' },
            { v: 5, label: '5秒' },
            { v: 10, label: '10秒' },
          ]}
          onPick={(v) => onChange({ prepCountdownSeconds: v })}
        />
      </div>

      <div className="text-xs text-slate-500 text-center pt-1">音声: VOICEVOX:四国めたん / 玄野武宏 / No.7 / WhiteCUL / ぞん子 / 雀松朱司</div>
    </div>
  );
};
