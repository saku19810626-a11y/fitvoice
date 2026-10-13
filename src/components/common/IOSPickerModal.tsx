import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { audioEngine } from '../../utils/audioEngine';

interface IOSPickerModalProps {
  isOpen: boolean;
  value: number;
  title?: string;
  unit?: string; // e.g. "秒" or "回"
  min?: number;
  max?: number;
  step?: number;
  presets?: number[]; // Default preset numbers e.g. [10, 15, 20, 30]
  recentHistory?: number[]; // Recently used numbers
  onClose: () => void;
  onConfirm: (val: number) => void;
}

const ITEM_HEIGHT = 42; // px per item row
const VISIBLE_COUNT = 5; // 5 items visible (2 top, 1 center, 2 bottom)
const PADDING = ((VISIBLE_COUNT - 1) / 2) * ITEM_HEIGHT; // 84px top & bottom

export const IOSPickerModal: React.FC<IOSPickerModalProps> = ({
  isOpen,
  value,
  title = 'トレーニング',
  unit = '秒',
  min = 1,
  max = 120,
  step = 1,
  presets = [10, 15, 20, 30],
  recentHistory = [],
  onClose,
  onConfirm,
}) => {
  const [selected, setSelected] = useState(value);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isUserScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const lastEmittedValueRef = useRef<number>(value);

  // Generate range items
  const items = useMemo(() => {
    const list: number[] = [];
    for (let i = min; i <= max; i += step) {
      list.push(i);
    }
    return list;
  }, [min, max, step]);

  // Combined unique quick-select chips (recent history + default presets)
  const quickChips = useMemo(() => {
    const merged = Array.from(new Set([...recentHistory, ...presets]));
    return merged.filter((num) => num >= min && num <= max).sort((a, b) => a - b);
  }, [recentHistory, presets, min, max]);

  // Helper to scroll wheel to a specific value
  const scrollToValue = useCallback(
    (targetVal: number, smooth = true) => {
      if (!scrollRef.current) return;
      const idx = items.indexOf(targetVal);
      if (idx !== -1) {
        const targetScrollTop = idx * ITEM_HEIGHT;
        if (smooth) {
          scrollRef.current.scrollTo({
            top: targetScrollTop,
            behavior: 'smooth',
          });
        } else {
          scrollRef.current.scrollTop = targetScrollTop;
        }
      }
    },
    [items]
  );

  // When modal opens or value changes, scroll to value
  useEffect(() => {
    if (isOpen) {
      setSelected(value);
      lastEmittedValueRef.current = value;
      // Slight delay to ensure DOM is rendered before setting scrollTop
      const timer = window.setTimeout(() => {
        scrollToValue(value, false);
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen, value, scrollToValue]);

  // Handle wheel / touch scroll events
  const handleScroll = () => {
    if (!scrollRef.current) return;
    const scrollTop = scrollRef.current.scrollTop;
    const rawIdx = Math.round(scrollTop / ITEM_HEIGHT);
    const clampedIdx = Math.max(0, Math.min(items.length - 1, rawIdx));
    const newVal = items[clampedIdx];

    if (newVal !== undefined && newVal !== lastEmittedValueRef.current) {
      lastEmittedValueRef.current = newVal;
      setSelected(newVal);
      audioEngine.vibrate(10);
      audioEngine.playTick(0.2);
    }

    // Debounce end of scroll to snap perfectly to center
    if (scrollTimeoutRef.current) {
      window.clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = window.setTimeout(() => {
      if (!isUserScrollingRef.current) {
        scrollToValue(newVal, true);
      }
    }, 150);
  };

  const handleChipClick = (num: number) => {
    setSelected(num);
    lastEmittedValueRef.current = num;
    audioEngine.vibrate(20);
    scrollToValue(num, true);
  };

  const handleConfirmClick = () => {
    audioEngine.vibrate(25);
    onConfirm(selected);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-200 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[320px] bg-[#f2f2f7] text-slate-900 rounded-[28px] overflow-hidden shadow-2xl border border-black/10 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title Header */}
        <div className="pt-5 pb-2 px-4 text-center">
          <h3 className="text-[17px] font-bold text-[#1c1c1e] tracking-tight">
            {title}
          </h3>
        </div>

        {/* Quick Presets / Recent History Chips */}
        {quickChips.length > 0 && (
          <div className="px-3 pb-2 pt-0.5">
            <div className="text-[10px] font-medium text-[#8e8e93] text-center mb-1.5">
              よく使うプリセット・履歴
            </div>
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {quickChips.map((num) => {
                const isActive = selected === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleChipClick(num)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all active:scale-95 ${
                      isActive
                        ? 'bg-[#007aff] text-white shadow-sm font-bold scale-105'
                        : 'bg-black/[0.06] text-[#1c1c1e] hover:bg-black/[0.1]'
                    }`}
                  >
                    {num}
                    {unit}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Wheel Drum Picker Stage */}
        <div className="relative h-[210px] my-1 overflow-hidden">
          {/* Center Selection Highlight Bar (exact iOS translucent rounded band) */}
          <div className="absolute top-[84px] left-3 right-3 h-[42px] bg-black/[0.07] rounded-xl pointer-events-none" />

          {/* Top Fading Mask */}
          <div className="absolute top-0 left-0 right-0 h-[84px] bg-gradient-to-b from-[#f2f2f7] via-[#f2f2f7]/85 to-transparent pointer-events-none z-10" />

          {/* Bottom Fading Mask */}
          <div className="absolute bottom-0 left-0 right-0 h-[84px] bg-gradient-to-t from-[#f2f2f7] via-[#f2f2f7]/85 to-transparent pointer-events-none z-10" />

          {/* Scrollable Items Container */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            onTouchStart={() => {
              isUserScrollingRef.current = true;
            }}
            onTouchEnd={() => {
              isUserScrollingRef.current = false;
            }}
            className="h-[210px] overflow-y-auto no-scrollbar scroll-smooth"
            style={{
              scrollSnapType: 'y mandatory',
              paddingTop: `${PADDING}px`,
              paddingBottom: `${PADDING}px`,
            }}
          >
            {items.map((num) => {
              const distance = Math.abs(num - selected);
              const isCenter = distance === 0;

              return (
                <div
                  key={num}
                  onClick={() => handleChipClick(num)}
                  className={`h-[42px] flex items-center justify-center cursor-pointer transition-all duration-150 ${
                    isCenter
                      ? 'text-[23px] font-bold text-[#1c1c1e] scale-105'
                      : distance === 1
                      ? 'text-[19px] font-medium text-[#8e8e93] opacity-65'
                      : 'text-[16px] font-normal text-[#c7c7cc] opacity-35'
                  }`}
                  style={{ scrollSnapAlign: 'center' }}
                >
                  <span className="font-sans tabular-nums">
                    {num} {unit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions: キャンセル / 決定 (Exact iOS Split Bar) */}
        <div className="border-t border-[#c6c6c8]/60 grid grid-cols-2 bg-[#f2f2f7]">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex items-center justify-center text-[17px] text-[#007aff] font-normal hover:bg-black/[0.04] active:bg-black/[0.08] transition-colors border-r border-[#c6c6c8]/60"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleConfirmClick}
            className="h-12 flex items-center justify-center text-[17px] text-[#007aff] font-semibold hover:bg-black/[0.04] active:bg-black/[0.08] transition-colors"
          >
            決定
          </button>
        </div>
      </div>
    </div>
  );
};
