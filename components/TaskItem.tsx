
import React, { useState } from 'react';
import { Task, Urgency, Reminder, ReminderMethod, SectionType, ThemeColor, EnergyLevel } from '../types';
import { 
  CheckIcon, 
  SunIcon, 
  MoonIcon, 
  PencilIcon, 
  GripVerticalIcon, 
  FlagIcon,
  SaveIcon,
  PlusIcon,
  TrashIcon,
  BellIcon,
  EnergyRechargeIcon,
  EnergyNeutralIcon,
  EnergyDrainIcon
} from './Icons';

interface TaskItemProps {
  task: Task;
  index: number;
  section: SectionType;
  theme: ThemeColor;
  onToggle: (id: string, section: SectionType, energy?: EnergyLevel) => void;
  onUpdateTask?: (id: string, updates: Partial<Task>) => void;
  onDelete?: (id: string) => void;
  onDragStart?: (e: React.DragEvent, index: number) => void;
  onDrop?: (e: React.DragEvent, index: number) => void;
  isExporting?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  index,
  section,
  theme,
  onToggle, 
  onUpdateTask,
  onDelete,
  onDragStart,
  onDrop,
  isExporting
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showEnergyPicker, setShowEnergyPicker] = useState(false);
  
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description);
  const [editCategory, setEditCategory] = useState(task.category);
  const [editUrgency, setEditUrgency] = useState<Urgency>(task.urgency || 'low');
  
  // Reminder State
  const [editReminderEnabled, setEditReminderEnabled] = useState(task.reminder?.enabled || false);
  const [editReminderTime, setEditReminderTime] = useState(task.reminder?.time || '09:00');
  const [editReminderMethod, setEditReminderMethod] = useState<ReminderMethod>(task.reminder?.method || 'alert');

  // Category Styling Logic
  const getCategoryStyle = (cat: string) => {
    if (cat.includes('Morning')) return 'bg-amber-50 text-amber-700 border-amber-100';
    if (cat.includes('Night')) return 'bg-indigo-50 text-indigo-700 border-indigo-100';
    return task.completed ? `bg-${theme}-50 text-${theme}-600 border-${theme}-100` : 'bg-slate-50 text-slate-600 border-slate-100';
  };

  const getCategoryIcon = (cat: string) => {
    if (cat.includes('Morning')) return <SunIcon className="w-3.5 h-3.5 mr-1.5" />;
    if (cat.includes('Night')) return <MoonIcon className="w-3.5 h-3.5 mr-1.5" />;
    return null;
  };

  const getUrgencyColor = (urgency?: Urgency) => {
    switch (urgency) {
      case 'high': return 'text-red-500 fill-red-50';
      case 'medium': return 'text-orange-500 fill-orange-50';
      default: return 'text-slate-300';
    }
  };

  const getEnergyIcon = (level?: EnergyLevel) => {
    switch (level) {
        case 'recharge': return <EnergyRechargeIcon className="w-4 h-4 text-emerald-500" />;
        case 'neutral': return <EnergyNeutralIcon className="w-4 h-4 text-slate-400" />;
        case 'drain': return <EnergyDrainIcon className="w-4 h-4 text-rose-500" />;
        default: return null;
    }
  };

  const handleCheckboxClick = () => {
      if (task.completed) {
          // Uncheck immediately
          onToggle(task.id, section);
      } else {
          // Show popover
          setShowEnergyPicker(true);
      }
  };

  const handleEnergySelect = (energy: EnergyLevel) => {
      onToggle(task.id, section, energy);
      setShowEnergyPicker(false);
  };

  const handleSave = () => {
    if (onUpdateTask) {
      const reminderUpdate: Reminder = {
        enabled: editReminderEnabled,
        time: editReminderTime,
        method: editReminderMethod
      };

      onUpdateTask(task.id, {
        title: editTitle,
        description: editDesc,
        category: editCategory,
        urgency: editUrgency,
        reminder: reminderUpdate
      });
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      onDelete && onDelete(task.id);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditCategory(task.category);
    setEditUrgency(task.urgency || 'low');
    setEditReminderEnabled(task.reminder?.enabled || false);
    setEditReminderTime(task.reminder?.time || '09:00');
    setEditReminderMethod(task.reminder?.method || 'alert');
    setIsEditing(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
  };

  // Sub-point Handlers
  const toggleSubPoint = (idx: number) => {
    if (!task.subPoints || !onUpdateTask) return;
    const newSubPoints = [...task.subPoints];
    newSubPoints[idx] = { ...newSubPoints[idx], completed: !newSubPoints[idx].completed };
    onUpdateTask(task.id, { subPoints: newSubPoints });
  };

  const updateSubPointText = (idx: number, text: string) => {
    if (!task.subPoints || !onUpdateTask) return;
    const newSubPoints = [...task.subPoints];
    newSubPoints[idx] = { ...newSubPoints[idx], text };
    onUpdateTask(task.id, { subPoints: newSubPoints });
  };

  const removeSubPoint = (idx: number) => {
    if (!task.subPoints || !onUpdateTask) return;
    const newSubPoints = task.subPoints.filter((_, i) => i !== idx);
    onUpdateTask(task.id, { subPoints: newSubPoints });
  };

  const addSubPoint = () => {
    if (!onUpdateTask) return;
    const newSubPoints = task.subPoints ? [...task.subPoints] : [];
    newSubPoints.push({ text: '', completed: false });
    onUpdateTask(task.id, { subPoints: newSubPoints });
  };

  return (
    <div 
      draggable={!isEditing && !isExporting}
      onDragStart={(e) => onDragStart && onDragStart(e, index)}
      onDragOver={handleDragOver}
      onDrop={(e) => onDrop && onDrop(e, index)}
      className={`group flex items-start space-x-3 p-4 rounded-xl transition-all duration-300 border mb-3 relative
        ${task.completed 
          ? 'bg-slate-50/50 border-slate-100 opacity-70 hover:opacity-100 grayscale-[0.5]' 
          : `bg-white border-slate-200 hover:border-${theme}-300 hover:shadow-lg shadow-sm hover:-translate-y-0.5`
        } ${isEditing ? `ring-2 ring-${theme}-200 border-${theme}-300 z-10 bg-white` : ''}`}
    >
      {/* Drag Handle */}
      {!isEditing && !isExporting && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 text-slate-300 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing p-1.5 bg-white rounded-full border shadow-sm z-10 transition-opacity">
           <GripVerticalIcon className="w-4 h-4" />
        </div>
      )}

      {/* Checkbox / Energy Picker Container */}
      <div className={`relative flex-shrink-0 pt-1 ${isEditing ? 'opacity-50 pointer-events-none' : ''}`}>
        <button 
          onClick={handleCheckboxClick}
          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300
            ${task.completed 
              ? `bg-${theme}-400 border-${theme}-400 shadow-sm scale-90` 
              : `border-slate-300 bg-slate-50 group-hover:border-${theme}-400 group-hover:bg-white`
            }`}
        >
          <CheckIcon className={`w-4 h-4 text-white transition-transform duration-300 ${task.completed ? 'scale-100' : 'scale-0'}`} />
        </button>

        {/* Energy Popover */}
        {showEnergyPicker && (
            <div className="absolute top-0 left-0 -ml-1 -mt-1 z-50 bg-white p-1.5 rounded-full shadow-xl border border-slate-100 flex gap-1 animate-[bounceIn_0.3s_cubic-bezier(0.175,0.885,0.32,1.275)] origin-top-left">
                <button 
                    onClick={() => handleEnergySelect('recharge')} 
                    className="p-1.5 hover:bg-emerald-50 rounded-full transition-colors group/e" title="Recharged 😊"
                >
                    <EnergyRechargeIcon className="w-6 h-6 text-emerald-400 group-hover/e:text-emerald-500" />
                </button>
                <button 
                    onClick={() => handleEnergySelect('neutral')} 
                    className="p-1.5 hover:bg-slate-50 rounded-full transition-colors group/e" title="Neutral 😐"
                >
                    <EnergyNeutralIcon className="w-6 h-6 text-slate-400 group-hover/e:text-slate-600" />
                </button>
                <button 
                    onClick={() => handleEnergySelect('drain')} 
                    className="p-1.5 hover:bg-rose-50 rounded-full transition-colors group/e" title="Drained 😫"
                >
                    <EnergyDrainIcon className="w-6 h-6 text-rose-400 group-hover/e:text-rose-500" />
                </button>
            </div>
        )}
        
        {/* Click outside backdrop for picker */}
        {showEnergyPicker && (
            <div className="fixed inset-0 z-40" onClick={() => setShowEnergyPicker(false)}></div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        {isEditing ? (
          // EDIT MODE (Keep same)
          <div className="space-y-4">
             {/* Edit Header: Category, Urgency, Reminder */}
             <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <input 
                      type="text" 
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className={`text-xs font-bold px-2 py-1 rounded border border-slate-200 bg-slate-50 text-slate-700 w-32 focus:outline-none focus:border-${theme}-300`}
                      placeholder="Category"
                    />

                    <select 
                      value={editUrgency}
                      onChange={(e) => setEditUrgency(e.target.value as Urgency)}
                      className={`text-xs font-bold border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-${theme}-200 cursor-pointer h-[26px]
                        ${editUrgency === 'high' ? 'bg-red-50 text-red-600 border-red-200' : 
                          editUrgency === 'medium' ? 'bg-orange-50 text-orange-600 border-orange-200' : 
                          'bg-slate-50 text-slate-600 border-slate-200'}`}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 flex flex-wrap items-center gap-3">
                    <label className="flex items-center text-sm text-slate-700 font-medium cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={editReminderEnabled} 
                        onChange={(e) => setEditReminderEnabled(e.target.checked)}
                        className={`mr-2 rounded text-${theme}-500 focus:ring-${theme}-400 w-4 h-4`}
                      />
                      Remind me
                    </label>
                    
                    {editReminderEnabled && (
                      <div className="flex items-center gap-2 animate-[fadeIn_0.2s_ease-out]">
                        <input 
                          type="time" 
                          value={editReminderTime}
                          onChange={(e) => setEditReminderTime(e.target.value)}
                          className={`text-sm border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none focus:border-${theme}-300`}
                        />
                        <select
                          value={editReminderMethod}
                          onChange={(e) => setEditReminderMethod(e.target.value as ReminderMethod)}
                          className={`text-sm border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none focus:border-${theme}-300`}
                        >
                          <option value="alert">Alert</option>
                          <option value="notification">Notify</option>
                        </select>
                      </div>
                    )}
                </div>
             </div>

             <div className="space-y-3">
                <input 
                    type="text" 
                    value={editTitle} 
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={`w-full font-bold text-lg text-slate-800 border-b border-slate-200 focus:border-${theme}-400 focus:outline-none pb-1`}
                    placeholder="Task Title"
                />
                <textarea 
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className={`w-full text-base text-slate-600 border border-slate-200 rounded-lg p-3 focus:border-${theme}-400 focus:outline-none resize-none h-24 bg-white`}
                    placeholder="Description..."
                />
             </div>

             <div className="flex justify-between items-center pt-2 border-t border-slate-100">
               <button 
                  onClick={handleDelete}
                  className="px-3 py-1.5 text-sm font-medium text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors flex items-center"
                  title="Delete Task"
               >
                 <TrashIcon className="w-4 h-4 mr-1.5" />
                 Delete
               </button>
               <div className="flex space-x-2">
                 <button onClick={handleCancel} className="px-3 py-1.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 rounded text-slate-600 transition-colors">
                   Cancel
                 </button>
                 <button onClick={handleSave} className={`px-3 py-1.5 text-sm font-medium bg-${theme}-500 hover:bg-${theme}-600 rounded text-white shadow-sm transition-colors flex items-center`}>
                   <SaveIcon className="w-4 h-4 mr-1.5" />
                   Save
                 </button>
               </div>
             </div>
          </div>
        ) : (
          // VIEW MODE
          <>
            <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border flex items-center transition-opacity ${task.completed ? 'opacity-60' : ''} ${getCategoryStyle(task.category)}`}>
                      {getCategoryIcon(task.category)}
                      {task.category}
                  </span>
                  
                  {/* Indicators */}
                  <div className="flex items-center space-x-3 ml-1">
                      {/* Energy Icon (If completed) */}
                      {task.completed && task.energy && (
                          <div className="animate-[popIn_0.3s_ease-out]" title={`Energy: ${task.energy}`}>
                              {getEnergyIcon(task.energy)}
                          </div>
                      )}

                      {!task.completed && (
                        <div className="flex items-center" title={`Urgency: ${task.urgency || 'Low'}`}>
                            <FlagIcon className={`w-4 h-4 ${getUrgencyColor(task.urgency)}`} />
                        </div>
                      )}
                      
                      {task.reminder?.enabled && !task.completed && (
                        <div className={`flex items-center text-${theme}-500`} title={`Reminder: ${task.reminder.time}`}>
                          <BellIcon className="w-4 h-4" />
                          <span className="text-xs ml-1 font-bold">{task.reminder.time}</span>
                        </div>
                      )}
                  </div>
                </div>
                
                {!isExporting && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-${theme}-500`}
                    aria-label="Edit"
                  >
                    <PencilIcon className="w-4 h-4" />
                  </button>
                )}
            </div>

            <h3 className={`text-lg font-bold text-slate-800 leading-snug transition-all ${task.completed ? 'line-through text-slate-400' : ''}`}>
              {task.title}
            </h3>
            
            {task.description && (
                <p className={`text-base text-slate-600 mt-1.5 leading-relaxed transition-all ${task.completed ? 'line-through text-slate-400' : ''}`}>
                {task.description}
                </p>
            )}

            {/* Sub-points section */}
            {task.subPoints && task.subPoints.length > 0 && (
              <div className={`mt-3 pl-1 space-y-1.5 ${task.completed ? 'opacity-50' : ''}`}>
                {task.subPoints.map((point, idx) => (
                  <div key={idx} className="flex items-center space-x-3 group/sub">
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleSubPoint(idx); }}
                      className={`w-4 h-4 flex-shrink-0 rounded border flex items-center justify-center transition-colors 
                        ${point.completed ? `bg-${theme}-400 border-${theme}-400` : `border-${theme}-200 hover:border-${theme}-300 bg-white`}`}
                    >
                       {point.completed && <CheckIcon className="w-3 h-3 text-white" />}
                    </button>
                    
                    {isExporting ? (
                      <div className={`flex-1 text-sm py-0.5 leading-relaxed ${task.completed ? 'text-slate-400 line-through' : 'text-slate-600'} ${point.completed ? 'line-through text-slate-400' : ''}`}>
                          {point.text || "Empty sub-task"}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={point.text}
                        onClick={(e) => e.stopPropagation()} 
                        onChange={(e) => updateSubPointText(idx, e.target.value)}
                        placeholder={`Sub-task...`}
                        disabled={task.completed}
                        className={`flex-1 bg-transparent border-b border-transparent text-sm py-0.5 transition-colors focus:outline-none focus:border-${theme}-200
                          ${task.completed ? 'text-slate-400' : 'text-slate-600 hover:border-slate-100' } 
                          ${point.completed ? 'line-through text-slate-400' : ''}`}
                      />
                    )}

                    {!task.completed && !isExporting && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); removeSubPoint(idx); }}
                            className={`opacity-0 group-hover/sub:opacity-100 p-1 text-slate-300 hover:text-${theme}-500 transition-opacity`}
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    )}
                  </div>
                ))}
                
                {!task.completed && !isExporting && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); addSubPoint(); }}
                        className={`flex items-center text-xs text-${theme}-500 hover:text-${theme}-700 font-bold mt-2 px-1.5 py-1 rounded hover:bg-${theme}-50 transition-colors`}
                    >
                        <PlusIcon className="w-3.5 h-3.5 mr-1.5" />
                        Add item
                    </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
