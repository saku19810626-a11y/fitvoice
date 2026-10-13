import React, { useState, useEffect } from 'react';
import { IOSPickerModal } from './IOSPickerModal';
import { StorageService, DEFAULT_RECENT_SECONDS } from '../../utils/storage';

interface TimePickerModalProps {
  isOpen: boolean;
  valueSeconds: number;
  title?: string;
  minSeconds?: number;
  maxSeconds?: number;
  step?: number;
  onClose: () => void;
  onSelect: (seconds: number) => void;
}

export const TimePickerModal: React.FC<TimePickerModalProps> = ({
  isOpen,
  valueSeconds,
  title = 'トレーニング',
  minSeconds = 1,
  maxSeconds = 180,
  step = 1,
  onClose,
  onSelect,
}) => {
  const [recentSeconds, setRecentSeconds] = useState<number[]>(DEFAULT_RECENT_SECONDS);

  useEffect(() => {
    if (isOpen) {
      setRecentSeconds(StorageService.getRecentSeconds());
    }
  }, [isOpen]);

  const handleConfirm = (seconds: number) => {
    StorageService.addRecentSeconds(seconds);
    onSelect(seconds);
  };

  return (
    <IOSPickerModal
      isOpen={isOpen}
      value={valueSeconds}
      title={title}
      unit="秒"
      min={minSeconds}
      max={maxSeconds}
      step={step}
      presets={DEFAULT_RECENT_SECONDS}
      recentHistory={recentSeconds}
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  );
};
