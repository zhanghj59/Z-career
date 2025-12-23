
import React from 'react';
import { ThemeColor } from '../types';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeColor;
}

export const SOSModal: React.FC<SOSModalProps> = ({ isOpen, onClose, theme }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] bg-rose-50/95 backdrop-blur-md flex flex-col items-center justify-center cursor-pointer animate-[fadeIn_1s_ease-out]"
      onClick={onClose}
    >
       <div className="relative mb-12">
          {/* Breathing Animation Circles */}
          <div className={`absolute inset-0 bg-${theme}-200 rounded-full animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite] opacity-30 blur-xl scale-150`}></div>
          <div className={`w-32 h-32 bg-${theme}-300 rounded-full flex items-center justify-center relative shadow-xl shadow-${theme}-200 animate-[pulse_4s_cubic-bezier(0.4,0,0.6,1)_infinite]`}>
             <span className="text-4xl">☕</span>
          </div>
       </div>

       <div className="text-center space-y-4 px-6 max-w-md animate-[slideUp_1s_ease-out]">
          <h2 className="text-3xl font-bold text-slate-700">Inhale... Exhale...</h2>
          <p className="text-xl text-slate-600 font-medium leading-relaxed">
            Z, you've done enough for this moment.<br/>
            The world can wait.<br/>
            Just breathe.
          </p>
       </div>

       <div className="mt-16 text-slate-400 text-sm font-medium animate-pulse">
          Tap anywhere to return
       </div>
    </div>
  );
};
