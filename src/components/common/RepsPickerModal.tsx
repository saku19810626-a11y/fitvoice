import React, { useState, useEffect } from 'react';
import { IOSPickerModal } from './IOSPickerModal';
import { StorageService, DEFAULT_RECENT_REPS } from '../../utils/storage';

interface RepsPickerModalProps {
  isOpen: boolean;
  valueReps: number;
  title?: string;
  minReps?: number;
  maxReps?: number;
  step?: number;
  onClose: () => void;
  onSelect: (reps: number) => void;
}

export const RepsPickerModal: React.FC<RepsPickerModalProps> = ({
  isOpen,
  valueReps,
  title = 'トレーニング',
  minReps = 1,
  maxReps = 100,
  step = 1,
  onClose,
  onSelect,
}) => {
  const [recentReps, setRecentReps] = useState<number[]>(DEFAULT_RECENT_REPS);

  useEffect(() => {
    if (isOpen) {
      setRecentReps(StorageService.getRecentReps());
    }
  }, [isOpen]);

  const handleConfirm = (reps: number) => {
    StorageService.addRecentReps(reps);
    onSelect(reps);
  };

  return (
    <IOSPickerModal
      isOpen={isOpen}
      value={valueReps}
      title={title}
      unit="回"
      min={minReps}
      max={maxReps}
      step={step}
      presets={DEFAULT_RECENT_REPS}
      recentHistory={recentReps}
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  );
};
