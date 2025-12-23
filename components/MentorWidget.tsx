
import React from 'react';
import { getMentorMessage } from '../constants';
import { BrainIcon } from './Icons';
import { ThemeColor } from '../types';

interface MentorWidgetProps {
  percentage: number;
  theme: ThemeColor;
}

export const MentorWidget: React.FC<MentorWidgetProps> = ({ percentage, theme }) => {
  const message = getMentorMessage(percentage);

  return (
    <div className={`bg-white border border-${theme}-100 rounded-xl p-5 shadow-sm shadow-${theme}-100/50 flex flex-col sm:flex-row sm:items-center gap-5 transition-all duration-500`}>
      
      {/* Icon & Message */}
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        <div className={`flex-shrink-0 bg-${theme}-50 p-3 rounded-lg`}>
          <BrainIcon className={`w-6 h-6 text-${theme}-600`} />
        </div>
        <div className="min-w-0">
          <div className="flex items-baseline space-x-3">
             <h2 className={`text-sm font-bold text-${theme}-500 uppercase tracking-wider`}>Mentor O</h2>
             <span className="text-sm text-slate-400 font-medium">|</span>
             <span className="text-sm font-bold text-slate-700">{Math.round(percentage)}% Progress</span>
          </div>
          <p className="text-base text-slate-700 font-medium truncate sm:whitespace-normal sm:line-clamp-1 mt-1" title={message}>
            {message}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full sm:w-56 flex-shrink-0 flex items-center space-x-2">
         <div className={`flex-1 h-3 bg-${theme}-50 rounded-full overflow-hidden border border-${theme}-100`}>
            <div 
              className={`h-full bg-gradient-to-r from-${theme}-400 to-${theme}-500 rounded-full transition-all duration-1000 ease-out`}
              style={{ width: `${percentage}%` }}
            />
         </div>
      </div>
    </div>
  );
};
