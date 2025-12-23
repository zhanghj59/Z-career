
import React, { useState, useEffect, useMemo, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { GoogleGenAI } from "@google/genai";
import { INITIAL_DAILY_TASKS, INITIAL_WEEKLY_TASKS, INITIAL_HEALTH_TASKS, INITIAL_HAPPINESS_TASKS, INITIAL_PAIN_TASKS } from './constants';
import { Task, SectionType, ThemeColor, EnergyLevel } from './types';
import { MentorWidget } from './components/MentorWidget';
import { TaskItem } from './components/TaskItem';
import { NotesArea } from './components/NotesArea';
import { SummaryModal } from './components/SummaryModal';
import { SOSModal } from './components/SOSModal';
import { TargetIcon, RefreshIcon, FileImageIcon, FilePdfIcon, PlusIcon, HeartIcon, PaletteIcon, SmileIcon, CloudRainIcon, SparklesIcon, CoffeeIcon } from './components/Icons';

type FilterType = 'all' | 'active' | 'completed';

function App() {
  const [dailyTasks, setDailyTasks] = useState<Task[]>(INITIAL_DAILY_TASKS);
  const [weeklyTasks, setWeeklyTasks] = useState<Task[]>(INITIAL_WEEKLY_TASKS);
  const [healthTasks, setHealthTasks] = useState<Task[]>(INITIAL_HEALTH_TASKS);
  const [happinessTasks, setHappinessTasks] = useState<Task[]>(INITIAL_HAPPINESS_TASKS);
  const [painTasks, setPainTasks] = useState<Task[]>(INITIAL_PAIN_TASKS);
  const [notes, setNotes] = useState<string>('');
  const [happinessNotes, setHappinessNotes] = useState<string>('');
  const [painNotes, setPainNotes] = useState<string>('');
  const [theme, setTheme] = useState<ThemeColor>('rose');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  
  // AI Summary State
  const [showSummary, setShowSummary] = useState(false);
  const [summaryContent, setSummaryContent] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  // SOS Mode State
  const [showSOS, setShowSOS] = useState(false);

  // Quick Add State
  const [quickAddDaily, setQuickAddDaily] = useState('');
  
  const lastAlertMinute = useRef<string>('');
  const dragItem = useRef<{index: number, type: SectionType} | null>(null);

  const dateString = useMemo(() => {
    return new Date().toLocaleDateString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  }, []);

  // Update Body Class for Theme
  useEffect(() => {
    document.body.className = `bg-${theme}-50 text-slate-800 min-h-screen selection:bg-${theme}-100 transition-colors duration-500`;
  }, [theme]);

  // Check Reminders Interval
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentMinute = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

      if (currentMinute === lastAlertMinute.current) return;
      
      const allTasks = [...dailyTasks, ...weeklyTasks, ...healthTasks, ...happinessTasks, ...painTasks];
      const tasksToRemind = allTasks.filter(t => 
        !t.completed && 
        t.reminder?.enabled && 
        t.reminder.time === currentMinute
      );

      if (tasksToRemind.length > 0) {
        lastAlertMinute.current = currentMinute;
        
        tasksToRemind.forEach(task => {
          if (task.reminder?.method === 'notification') {
            if (Notification.permission === 'granted') {
              new Notification(`Reminder: ${task.title}`, {
                body: task.description || 'Time to focus!',
                icon: '/vite.svg'
              });
            } else if (Notification.permission !== 'denied') {
              Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                   new Notification(`Reminder: ${task.title}`, { body: task.description });
                }
              });
            } else {
               alert(`⏰ Reminder: ${task.title}\n${task.description}`);
            }
          } else {
            alert(`⏰ Reminder: ${task.title}\n${task.description}`);
          }
        });
      }
    };

    const intervalId = setInterval(checkReminders, 10000); 
    return () => clearInterval(intervalId);
  }, [dailyTasks, weeklyTasks, healthTasks, happinessTasks, painTasks]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  // Load / Save Logic
  useEffect(() => {
    const savedDaily = localStorage.getItem('z_career_daily');
    const savedWeekly = localStorage.getItem('z_career_weekly');
    const savedHealth = localStorage.getItem('z_career_health');
    const savedHappiness = localStorage.getItem('z_career_happiness');
    const savedPain = localStorage.getItem('z_career_pain');
    const savedNotes = localStorage.getItem('z_career_notes');
    const savedHappinessNotes = localStorage.getItem('z_career_happiness_notes');
    const savedPainNotes = localStorage.getItem('z_career_pain_notes');
    const savedTheme = localStorage.getItem('z_career_theme');
    const lastVisit = localStorage.getItem('z_career_last_visit');

    const today = new Date().toDateString();

    if (lastVisit !== today) {
      setDailyTasks(INITIAL_DAILY_TASKS);
      setHealthTasks(INITIAL_HEALTH_TASKS);
      setHappinessTasks(INITIAL_HAPPINESS_TASKS);
      setPainTasks(INITIAL_PAIN_TASKS);
      
      localStorage.setItem('z_career_last_visit', today);
    } else {
       if (savedDaily) {
          const parsed = JSON.parse(savedDaily);
          const migrated = parsed.map((t: Task) => {
             if (t.subPoints && t.subPoints.length > 0 && typeof t.subPoints[0] === 'string') {
                 return {...t, subPoints: (t.subPoints as unknown as string[]).map(s => ({text: s, completed: false}))};
             }
             return t;
          });
          setDailyTasks(migrated);
       }
       if (savedHealth) setHealthTasks(JSON.parse(savedHealth));
       if (savedHappiness) setHappinessTasks(JSON.parse(savedHappiness));
       if (savedPain) setPainTasks(JSON.parse(savedPain));
    }

    if (savedWeekly) setWeeklyTasks(JSON.parse(savedWeekly));
    if (savedNotes) setNotes(savedNotes);
    if (savedHappinessNotes) setHappinessNotes(savedHappinessNotes);
    if (savedPainNotes) setPainNotes(savedPainNotes);
    if (savedTheme) setTheme(savedTheme as ThemeColor);
    
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('z_career_daily', JSON.stringify(dailyTasks));
    localStorage.setItem('z_career_weekly', JSON.stringify(weeklyTasks));
    localStorage.setItem('z_career_health', JSON.stringify(healthTasks));
    localStorage.setItem('z_career_happiness', JSON.stringify(happinessTasks));
    localStorage.setItem('z_career_pain', JSON.stringify(painTasks));
    localStorage.setItem('z_career_notes', notes);
    localStorage.setItem('z_career_happiness_notes', happinessNotes);
    localStorage.setItem('z_career_pain_notes', painNotes);
    localStorage.setItem('z_career_theme', theme);
    localStorage.setItem('z_career_last_visit', new Date().toDateString());
  }, [dailyTasks, weeklyTasks, healthTasks, happinessTasks, painTasks, notes, happinessNotes, painNotes, theme, isInitialized]);

  // V2.0 Energy Toggle Logic
  const toggleTask = (id: string, section: SectionType, energy?: EnergyLevel) => {
    const updater = (prev: Task[]) => prev.map(t => t.id === id ? { ...t, completed: !t.completed, energy: energy } : t);
    if (section === 'daily') setDailyTasks(updater);
    else if (section === 'weekly') setWeeklyTasks(updater);
    else if (section === 'health') setHealthTasks(updater);
    else if (section === 'happiness') setHappinessTasks(updater);
    else if (section === 'pain') setPainTasks(updater);
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>, section: SectionType) => {
    const updater = (prev: Task[]) => prev.map(t => t.id === id ? { ...t, ...updates } : t);
    if (section === 'daily') setDailyTasks(updater);
    else if (section === 'weekly') setWeeklyTasks(updater);
    else if (section === 'health') setHealthTasks(updater);
    else if (section === 'happiness') setHappinessTasks(updater);
    else if (section === 'pain') setPainTasks(updater);
  };

  const handleAddTask = (section: SectionType) => {
    const newTask: Task = {
      id: Date.now().toString(),
      category: section === 'weekly' ? 'Goal' : (section === 'health' ? 'Health' : (section === 'happiness' ? 'Gratitude' : (section === 'pain' ? 'Challenge' : 'New'))),
      title: section === 'weekly' ? 'New Weekly Goal' : (section === 'health' ? 'New Habit' : (section === 'happiness' ? 'New Joy' : (section === 'pain' ? 'New Challenge' : 'New Daily Task'))),
      description: 'Click the pencil to edit details.',
      completed: false,
      urgency: 'medium',
      isWeekly: section === 'weekly'
    };
    if (section === 'daily') setDailyTasks(prev => [...prev, newTask]);
    else if (section === 'weekly') setWeeklyTasks(prev => [...prev, newTask]);
    else if (section === 'health') setHealthTasks(prev => [...prev, newTask]);
    else if (section === 'happiness') setHappinessTasks(prev => [...prev, newTask]);
    else if (section === 'pain') setPainTasks(prev => [...prev, newTask]);
  };

  const handleQuickAdd = (e: React.KeyboardEvent<HTMLInputElement>, section: SectionType) => {
      if (e.key === 'Enter' && quickAddDaily.trim()) {
          const newTask: Task = {
              id: Date.now().toString(),
              category: 'Sudden',
              title: quickAddDaily,
              description: '',
              completed: false,
              urgency: 'medium'
          };
          if (section === 'daily') setDailyTasks(prev => [newTask, ...prev]);
          setQuickAddDaily('');
      }
  };

  const handleDeleteTask = (id: string, section: SectionType) => {
     if (section === 'daily') setDailyTasks(prev => prev.filter(t => t.id !== id));
     else if (section === 'weekly') setWeeklyTasks(prev => prev.filter(t => t.id !== id));
     else if (section === 'health') setHealthTasks(prev => prev.filter(t => t.id !== id));
     else if (section === 'happiness') setHappinessTasks(prev => prev.filter(t => t.id !== id));
     else if (section === 'pain') setPainTasks(prev => prev.filter(t => t.id !== id));
  };

  const manualResetDaily = () => {
    if (window.confirm("Start a new day?")) {
        setDailyTasks(INITIAL_DAILY_TASKS);
        setHealthTasks(INITIAL_HEALTH_TASKS);
        setHappinessTasks(INITIAL_HAPPINESS_TASKS);
        setPainTasks(INITIAL_PAIN_TASKS);
    }
  };

  const generateSummary = async () => {
    setIsGeneratingSummary(true);
    setSummaryContent('');
    setShowSummary(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const formatTasks = (tasks: Task[]) => tasks.map(t => `- ${t.title} (${t.completed ? 'Completed' : 'Pending'}) ${t.energy ? `[Energy: ${t.energy}]` : ''}`).join('\n');
      
      const prompt = `You are 'Mentor O', a wise and strategic career mentor for a PhD student transitioning to industry.
      Analyze the user's daily data below:

      ### Daily Routine
      ${formatTasks(dailyTasks)}

      ### Weekly Goals
      ${formatTasks(weeklyTasks)}

      ### Health Habits
      ${formatTasks(healthTasks)}

      ### Happiness Log & Notes
      ${formatTasks(happinessTasks)}
      Journal: ${happinessNotes}

      ### Pain/Anxiety Log & Notes
      ${formatTasks(painTasks)}
      Journal: ${painNotes}

      ### General Intelligence Log
      ${notes}

      Provide a 'Daily Strategic Debrief' in the following format:
      1. **Executive Summary**: 1 sentence on today's overall performance.
      2. **Wins & Resilience**: Acknowledge completed high-priority tasks, happiness moments, or good health habits. Pay attention to their Energy levels if marked.
      3. **Strategic Pivot**: Address any pain points, anxiety, or pending tasks with actionable advice (be specific, not just 'try harder').
      4. **Tomorrow's Focus**: One clear, single instruction for the next day.

      Tone: Professional, empathetic, sophisticated, slightly gamified. Use bolding for key points.`;
      
      const response = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      for await (const chunk of response) {
        setSummaryContent(prev => prev + chunk.text);
      }
    } catch (error) {
      console.error(error);
      setSummaryContent("Mentor O is currently unavailable (Connection Error). Please check your internet connection or API key and try again.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleExport = async (type: 'png' | 'pdf') => {
    const element = document.getElementById('dashboard-container');
    if (!element) return;
    
    // Save scroll position
    const scrollPos = window.scrollY;
    
    setIsExporting(true);
    document.documentElement.classList.add('export-mode');
    
    // Allow React to re-render (expand textareas to divs)
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      const canvas = await html2canvas(element, { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: '#ffffff', // Force white background
        logging: false,
        height: element.scrollHeight + 100, // Add some padding
        windowHeight: element.scrollHeight + 100,
        scrollY: -window.scrollY // Correct scroll offset if needed, or 0
      });
      
      const fileName = `career-hub-${new Date().toISOString().split('T')[0]}`;
      if (type === 'png') {
        const link = document.createElement('a');
        link.download = `${fileName}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } else {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${fileName}.pdf`);
      }
    } catch (err) {
      console.error(err);
      alert("Export failed.");
    } finally {
      setIsExporting(false);
      document.documentElement.classList.remove('export-mode');
      // Restore scroll is handled by browser usually, but good to ensure
    }
  };

  const onDragStart = (e: React.DragEvent, index: number, type: SectionType) => {
    dragItem.current = { index, type };
    e.dataTransfer.effectAllowed = "move"; 
    e.dataTransfer.setData("text/plain", `${type}-${index}`);
  };

  const onDrop = (e: React.DragEvent, dropIndex: number, type: SectionType) => {
    e.preventDefault();
    const dragInfo = dragItem.current;
    if (!dragInfo || dragInfo.type !== type) return;
    const dragIndex = dragInfo.index;
    if (dragIndex === dropIndex) return;

    const reorder = (list: Task[]) => {
      const newList = [...list];
      const [removed] = newList.splice(dragIndex, 1);
      newList.splice(dropIndex, 0, removed);
      return newList;
    };
    if (type === 'daily') setDailyTasks(prev => reorder(prev));
    else if (type === 'weekly') setWeeklyTasks(prev => reorder(prev));
    else if (type === 'health') setHealthTasks(prev => reorder(prev));
    else if (type === 'happiness') setHappinessTasks(prev => reorder(prev));
    else if (type === 'pain') setPainTasks(prev => reorder(prev));
    dragItem.current = null;
  };

  const filterTasks = (tasks: Task[]) => {
    // V2.0 Change: Completed tasks are always shown but "sunk" to the bottom visually via Sort, 
    // unless explicitly filtered out.
    let filtered = tasks;
    if (filter === 'active') filtered = tasks.filter(t => !t.completed);
    if (filter === 'completed') filtered = tasks.filter(t => t.completed);
    
    // Sort: Active first, Completed last
    return [...filtered].sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1));
  };

  const visibleDailyTasks = filterTasks(dailyTasks);
  const visibleWeeklyTasks = filterTasks(weeklyTasks);
  const visibleHealthTasks = filterTasks(healthTasks);
  const visibleHappinessTasks = filterTasks(happinessTasks);
  const visiblePainTasks = filterTasks(painTasks);

  const completionPercentage = useMemo(() => {
    const allTasks = [...dailyTasks, ...weeklyTasks, ...healthTasks, ...happinessTasks, ...painTasks];
    const completed = allTasks.filter(t => t.completed).length;
    return allTasks.length > 0 ? (completed / allTasks.length) * 100 : 0;
  }, [dailyTasks, weeklyTasks, healthTasks, happinessTasks, painTasks]);

  const totalWins = useMemo(() => {
     const allTasks = [...dailyTasks, ...weeklyTasks, ...healthTasks, ...happinessTasks, ...painTasks];
     return allTasks.filter(t => t.completed).length;
  }, [dailyTasks, weeklyTasks, healthTasks, happinessTasks, painTasks]);

  if (!isInitialized) return null;

  return (
    <div id="dashboard-container" className="min-h-screen w-full flex flex-col font-sans pb-12">
      <SummaryModal 
        isOpen={showSummary} 
        onClose={() => setShowSummary(false)} 
        content={summaryContent} 
        isLoading={isGeneratingSummary}
        theme={theme}
      />
      
      <SOSModal 
        isOpen={showSOS}
        onClose={() => setShowSOS(false)}
        theme={theme}
      />

      {/* Hidden dummy classes to force Tailwind JIT to include them */}
      <div className="hidden">
        <div className="bg-rose-50 text-rose-500 border-rose-100 hover:bg-rose-50 hover:text-rose-600 focus:border-rose-300 ring-rose-200 from-rose-400 to-rose-500 bg-rose-400 border-rose-400 border-rose-200 border-rose-300 hover:border-rose-300 shadow-rose-100/50 hover:bg-rose-600 bg-rose-500 border-rose-500 hover:text-rose-500 hover:text-rose-700 bg-rose-600"></div>
        <div className="bg-sky-50 text-sky-500 border-sky-100 hover:bg-sky-50 hover:text-sky-600 focus:border-sky-300 ring-sky-200 from-sky-400 to-sky-500 bg-sky-400 border-sky-400 border-sky-200 border-sky-300 hover:border-sky-300 shadow-sky-100/50 hover:bg-sky-600 bg-sky-500 border-sky-500 hover:text-sky-500 hover:text-sky-700 bg-sky-600"></div>
        <div className="bg-emerald-50 text-emerald-500 border-emerald-100 hover:bg-emerald-50 hover:text-emerald-600 focus:border-emerald-300 ring-emerald-200 from-emerald-400 to-emerald-500 bg-emerald-400 border-emerald-400 border-emerald-200 border-emerald-300 hover:border-emerald-300 shadow-emerald-100/50 hover:bg-emerald-600 bg-emerald-500 border-emerald-500 hover:text-emerald-500 hover:text-emerald-700 bg-emerald-600"></div>
        <div className="bg-violet-50 text-violet-500 border-violet-100 hover:bg-violet-50 hover:text-violet-600 focus:border-violet-300 ring-violet-200 from-violet-400 to-violet-500 bg-violet-400 border-violet-400 border-violet-200 border-violet-300 hover:border-violet-300 shadow-violet-100/50 hover:bg-violet-600 bg-violet-500 border-violet-500 hover:text-violet-500 hover:text-violet-700 bg-violet-600"></div>
        <div className="bg-amber-50 text-amber-500 border-amber-100 hover:bg-amber-50 hover:text-amber-600 focus:border-amber-300 ring-amber-200 from-amber-400 to-amber-500 bg-amber-400 border-amber-400 border-amber-200 border-amber-300 hover:border-amber-300 shadow-amber-100/50 hover:bg-amber-600 bg-amber-500 border-amber-500 hover:text-amber-500 hover:text-amber-700 bg-amber-600"></div>
      </div>
      
      {/* Header */}
      <header className={`px-6 py-4 flex flex-col md:flex-row justify-between items-center bg-white/60 backdrop-blur-md border-b border-${theme}-100 z-20 sticky top-0 transition-colors duration-500 shadow-sm`}>
        <div className="flex items-center gap-6 mb-4 md:mb-0">
           <div>
             <h1 className="text-3xl font-bold text-slate-800 tracking-tight leading-none">Career<span className={`text-${theme}-500 transition-colors`}>Hub</span></h1>
             <div className="flex flex-col">
                <span className="text-sm text-slate-500 font-bold uppercase tracking-wide">Transforming Science to Strategy</span>
                <span className={`text-xs font-bold text-${theme}-400 mt-0.5`}>{dateString}</span>
             </div>
           </div>
           
           <div className="hidden md:flex flex-col items-center border-l border-slate-200 pl-6 ml-2">
               <span className={`text-2xl font-bold text-${theme}-600 leading-none`}>{totalWins}</span>
               <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Wins</span>
           </div>
        </div>

        <div className="flex items-center space-x-3 no-export">
            <button 
                onClick={() => setShowSOS(true)} 
                className={`p-2 bg-${theme}-100 text-${theme}-600 rounded-full hover:bg-${theme}-200 transition-colors shadow-sm`}
                title="SOS Panic Mode"
            >
                <CoffeeIcon className="w-6 h-6" />
            </button>

            {/* Theme Selector */}
            <div className="relative">
                <button 
                  onClick={() => setShowThemeSelector(!showThemeSelector)}
                  className={`p-2 text-slate-400 hover:text-${theme}-500 hover:bg-${theme}-50 rounded-lg transition-colors`}
                >
                    <PaletteIcon className="w-5 h-5" />
                </button>
                
                {showThemeSelector && (
                    <div className="absolute top-full right-0 mt-2 p-2 bg-white border border-slate-200 rounded-lg shadow-lg flex flex-col gap-2 z-50 min-w-[120px]">
                        <div className="text-xs font-bold text-slate-400 px-1">Select Theme</div>
                        <div className="grid grid-cols-5 gap-1">
                            {(['rose', 'sky', 'emerald', 'violet', 'amber'] as ThemeColor[]).map((c) => (
                                <button
                                    key={c}
                                    onClick={() => { setTheme(c); setShowThemeSelector(false); }}
                                    className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${c === 'rose' ? 'bg-rose-500 border-rose-200' : c === 'sky' ? 'bg-sky-500 border-sky-200' : c === 'emerald' ? 'bg-emerald-500 border-emerald-200' : c === 'violet' ? 'bg-violet-500 border-violet-200' : 'bg-amber-500 border-amber-200' }`}
                                    title={c.charAt(0).toUpperCase() + c.slice(1)}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Filter */}
            <div className="flex items-center bg-white rounded-lg p-1 border border-slate-200 shadow-sm mr-2">
                {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
                  <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-colors ${filter === f ? `bg-${theme}-500 text-white shadow-sm` : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {f}
                  </button>
                ))}
            </div>

            <div className="flex items-center space-x-2 border-l border-slate-200 pl-4">
              <button 
                onClick={generateSummary} 
                disabled={isGeneratingSummary} 
                className={`flex items-center space-x-2 px-4 py-2 bg-${theme}-500 hover:bg-${theme}-600 text-white rounded-lg transition-colors font-bold text-sm shadow-sm`} 
                title="Generate Daily Summary"
              >
                <SparklesIcon className="w-4 h-4" />
                <span className="hidden md:inline">Debrief</span>
              </button>
              
              <button onClick={() => handleExport('png')} disabled={isExporting} className={`p-2 text-slate-400 hover:text-${theme}-500 hover:bg-${theme}-50 rounded-lg transition-colors`} title="Export PNG">
                <FileImageIcon className="w-5 h-5" />
              </button>
              <button onClick={() => handleExport('pdf')} disabled={isExporting} className={`p-2 text-slate-400 hover:text-${theme}-500 hover:bg-${theme}-50 rounded-lg transition-colors`} title="Export PDF">
                <FilePdfIcon className="w-5 h-5" />
              </button>
              <button onClick={manualResetDaily} disabled={isExporting} className={`p-2 text-slate-400 hover:text-${theme}-500 hover:bg-${theme}-50 rounded-lg transition-colors`} title="Reset">
                <RefreshIcon className="w-5 h-5" />
              </button>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-[1920px] mx-auto w-full gap-6 flex flex-col">
        
        {/* Top Widget */}
        <div className="">
          <MentorWidget percentage={completionPercentage} theme={theme} />
        </div>

        {/* Grid Layout: 1 col (mobile) -> 2 cols (md) -> 3 cols (xl) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
            
            {/* Col 1 (Left): Healthcare */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
               <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center rounded-t-xl">
                 <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <HeartIcon className={`w-5 h-5 text-${theme}-500 mr-3`} />
                    Healthcare
                 </h2>
                 <span className="text-xs font-bold text-slate-500 bg-white border border-slate-100 px-2.5 py-1 rounded-full">{visibleHealthTasks.length}</span>
               </div>
               
               <div className="p-4">
                  {visibleHealthTasks.map((task, index) => (
                    <TaskItem 
                      key={task.id} task={task} index={index}
                      section="health" theme={theme}
                      onToggle={toggleTask} 
                      onUpdateTask={(id, updates) => handleUpdateTask(id, updates, 'health')}
                      onDelete={(id) => handleDeleteTask(id, 'health')}
                      onDragStart={(e, idx) => onDragStart(e, idx, 'health')} onDrop={(e, idx) => onDrop(e, idx, 'health')}
                      isExporting={isExporting}
                    />
                  ))}
                  {visibleHealthTasks.length === 0 && <div className="text-center py-10 text-sm text-slate-400 italic">No tasks found</div>}
               </div>

               {/* Add Button */}
               {!isExporting && (
                 <div className="p-4 pt-0">
                   <button 
                     onClick={() => handleAddTask('health')}
                     className={`w-full py-3 rounded-lg border-2 border-dashed border-${theme}-200 text-${theme}-400 hover:bg-${theme}-50 hover:border-${theme}-300 hover:text-${theme}-600 transition-colors flex items-center justify-center font-bold text-sm`}
                   >
                     <PlusIcon className="w-4 h-4 mr-2" />
                     Add Habit
                   </button>
                 </div>
               )}
            </div>

            {/* Col 2 (Middle): Daily */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
               <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col rounded-t-xl gap-3">
                 <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center">
                        <span className={`w-3 h-3 bg-${theme}-500 rounded-full mr-3`}></span>
                        Daily Routine
                    </h2>
                    <span className="text-xs font-bold text-slate-500 bg-white border border-slate-100 px-2.5 py-1 rounded-full">{visibleDailyTasks.length}</span>
                 </div>
                 {/* Quick Add Input */}
                 {!isExporting && (
                  <div className="relative">
                      <input 
                          type="text" 
                          value={quickAddDaily}
                          onChange={(e) => setQuickAddDaily(e.target.value)}
                          onKeyDown={(e) => handleQuickAdd(e, 'daily')}
                          placeholder="+ Quick add sudden task..."
                          className={`w-full text-sm px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-${theme}-300 bg-white`}
                      />
                  </div>
                 )}
               </div>
               
               <div className="p-4 flex-1">
                  {visibleDailyTasks.map((task, index) => (
                    <TaskItem 
                      key={task.id} task={task} index={index}
                      section="daily" theme={theme}
                      onToggle={toggleTask} 
                      onUpdateTask={(id, updates) => handleUpdateTask(id, updates, 'daily')}
                      onDelete={(id) => handleDeleteTask(id, 'daily')}
                      onDragStart={(e, idx) => onDragStart(e, idx, 'daily')} onDrop={(e, idx) => onDrop(e, idx, 'daily')}
                      isExporting={isExporting}
                    />
                  ))}
                  {visibleDailyTasks.length === 0 && <div className="text-center py-10 text-sm text-slate-400 italic">No tasks found</div>}
               </div>

               {/* Add Button */}
               {!isExporting && (
                 <div className="p-4 pt-0 border-t border-slate-50 bg-white rounded-b-xl">
                   <button 
                     onClick={() => handleAddTask('daily')}
                     className={`w-full py-3 mt-4 rounded-lg border-2 border-dashed border-${theme}-200 text-${theme}-400 hover:bg-${theme}-50 hover:border-${theme}-300 hover:text-${theme}-600 transition-colors flex items-center justify-center font-bold text-sm`}
                   >
                     <PlusIcon className="w-4 h-4 mr-2" />
                     Add Task
                   </button>
                 </div>
               )}
            </div>

            {/* Col 3 (Right): Weekly */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
               <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center rounded-t-xl">
                 <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <TargetIcon className={`w-5 h-5 text-${theme}-500 mr-3`} />
                    Weekly Goals
                 </h2>
                 <span className="text-xs font-bold text-slate-500 bg-white border border-slate-100 px-2.5 py-1 rounded-full">{visibleWeeklyTasks.length}</span>
               </div>
               
               <div className="p-4">
                  {visibleWeeklyTasks.map((task, index) => (
                    <TaskItem 
                      key={task.id} task={task} index={index}
                      section="weekly" theme={theme}
                      onToggle={toggleTask} 
                      onUpdateTask={(id, updates) => handleUpdateTask(id, updates, 'weekly')}
                      onDelete={(id) => handleDeleteTask(id, 'weekly')}
                      onDragStart={(e, idx) => onDragStart(e, idx, 'weekly')} onDrop={(e, idx) => onDrop(e, idx, 'weekly')}
                      isExporting={isExporting}
                    />
                  ))}
                  {visibleWeeklyTasks.length === 0 && <div className="text-center py-10 text-sm text-slate-400 italic">No tasks found</div>}
               </div>

               {/* Add Button */}
               {!isExporting && (
                 <div className="p-4 pt-0">
                   <button 
                     onClick={() => handleAddTask('weekly')}
                     className={`w-full py-3 rounded-lg border-2 border-dashed border-${theme}-200 text-${theme}-400 hover:bg-${theme}-50 hover:border-${theme}-300 hover:text-${theme}-600 transition-colors flex items-center justify-center font-bold text-sm`}
                   >
                     <PlusIcon className="w-4 h-4 mr-2" />
                     Add Goal
                   </button>
                 </div>
               )}
            </div>

            {/* Col 4: Happiness */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
               <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center rounded-t-xl">
                 <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <SmileIcon className={`w-5 h-5 text-${theme}-500 mr-3`} />
                    Happiness Log
                 </h2>
                 <span className="text-xs font-bold text-slate-500 bg-white border border-slate-100 px-2.5 py-1 rounded-full">{visibleHappinessTasks.length}</span>
               </div>
               
               <div className="p-4 flex-1">
                  {visibleHappinessTasks.map((task, index) => (
                    <TaskItem 
                      key={task.id} task={task} index={index}
                      section="happiness" theme={theme}
                      onToggle={toggleTask} 
                      onUpdateTask={(id, updates) => handleUpdateTask(id, updates, 'happiness')}
                      onDelete={(id) => handleDeleteTask(id, 'happiness')}
                      onDragStart={(e, idx) => onDragStart(e, idx, 'happiness')} onDrop={(e, idx) => onDrop(e, idx, 'happiness')}
                      isExporting={isExporting}
                    />
                  ))}
                  {visibleHappinessTasks.length === 0 && <div className="text-center py-10 text-sm text-slate-400 italic">No happiness recorded</div>}
               </div>

               {/* Add Button */}
               {!isExporting && (
                 <div className="p-4 pt-0">
                   <button 
                     onClick={() => handleAddTask('happiness')}
                     className={`w-full py-3 rounded-lg border-2 border-dashed border-${theme}-200 text-${theme}-400 hover:bg-${theme}-50 hover:border-${theme}-300 hover:text-${theme}-600 transition-colors flex items-center justify-center font-bold text-sm mb-4`}
                   >
                     <PlusIcon className="w-4 h-4 mr-2" />
                     Add Joy
                   </button>

                   {/* Mood Diary Input */}
                   <div className="pt-4 border-t border-slate-100">
                      <label className={`block text-xs font-bold text-${theme}-500 uppercase tracking-wide mb-2 flex items-center`}>
                          <span className="text-lg mr-2">🥰</span> Mood Diary
                      </label>
                      <textarea
                          value={happinessNotes}
                          onChange={(e) => setHappinessNotes(e.target.value)}
                          placeholder="Captured moments of joy 🌻 🌞 ✨ ..."
                          className={`w-full p-3 text-sm rounded-lg border border-${theme}-100 bg-${theme}-50/30 focus:bg-white focus:border-${theme}-300 focus:outline-none resize-none h-32 placeholder:text-slate-400 transition-colors`}
                      />
                   </div>
                 </div>
               )}
               {/* Export view for happiness notes */}
               {isExporting && (
                   <div className="p-4 pt-0">
                     <div className="pt-4 border-t border-slate-100">
                        <label className={`block text-xs font-bold text-${theme}-500 uppercase tracking-wide mb-2 flex items-center`}>
                            <span className="text-lg mr-2">🥰</span> Mood Diary
                        </label>
                        <div className={`w-full p-3 text-sm rounded-lg border border-${theme}-100 bg-${theme}-50/30 whitespace-pre-wrap min-h-[128px]`}>
                          {happinessNotes || "No happiness notes..."}
                        </div>
                     </div>
                   </div>
               )}
            </div>

            {/* Col 5: Pain */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
               <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center rounded-t-xl">
                 <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <CloudRainIcon className={`w-5 h-5 text-${theme}-500 mr-3`} />
                    Pain Processing
                 </h2>
                 <span className="text-xs font-bold text-slate-500 bg-white border border-slate-100 px-2.5 py-1 rounded-full">{visiblePainTasks.length}</span>
               </div>
               
               <div className="p-4 flex-1">
                  {visiblePainTasks.map((task, index) => (
                    <TaskItem 
                      key={task.id} task={task} index={index}
                      section="pain" theme={theme}
                      onToggle={toggleTask} 
                      onUpdateTask={(id, updates) => handleUpdateTask(id, updates, 'pain')}
                      onDelete={(id) => handleDeleteTask(id, 'pain')}
                      onDragStart={(e, idx) => onDragStart(e, idx, 'pain')} onDrop={(e, idx) => onDrop(e, idx, 'pain')}
                      isExporting={isExporting}
                    />
                  ))}
                  {visiblePainTasks.length === 0 && <div className="text-center py-10 text-sm text-slate-400 italic">No challenges recorded</div>}
               </div>

               {/* Add Button */}
               {!isExporting && (
                 <div className="p-4 pt-0">
                   <button 
                     onClick={() => handleAddTask('pain')}
                     className={`w-full py-3 rounded-lg border-2 border-dashed border-${theme}-200 text-${theme}-400 hover:bg-${theme}-50 hover:border-${theme}-300 hover:text-${theme}-600 transition-colors flex items-center justify-center font-bold text-sm mb-4`}
                   >
                     <PlusIcon className="w-4 h-4 mr-2" />
                     Add Challenge
                   </button>

                   {/* Mood Diary Input */}
                   <div className="pt-4 border-t border-slate-100">
                      <label className={`block text-xs font-bold text-${theme}-500 uppercase tracking-wide mb-2 flex items-center`}>
                          <span className="text-lg mr-2">⛈️</span> Vent Space
                      </label>
                      <textarea
                          value={painNotes}
                          onChange={(e) => setPainNotes(e.target.value)}
                          placeholder="Release your stress here 🌧️ 🥀 💧 ..."
                          className={`w-full p-3 text-sm rounded-lg border border-${theme}-100 bg-${theme}-50/30 focus:bg-white focus:border-${theme}-300 focus:outline-none resize-none h-32 placeholder:text-slate-400 transition-colors`}
                      />
                   </div>
                 </div>
               )}
               {/* Export view for pain notes */}
               {isExporting && (
                   <div className="p-4 pt-0">
                     <div className="pt-4 border-t border-slate-100">
                        <label className={`block text-xs font-bold text-${theme}-500 uppercase tracking-wide mb-2 flex items-center`}>
                            <span className="text-lg mr-2">⛈️</span> Vent Space
                        </label>
                        <div className={`w-full p-3 text-sm rounded-lg border border-${theme}-100 bg-${theme}-50/30 whitespace-pre-wrap min-h-[128px]`}>
                          {painNotes || "No pain notes..."}
                        </div>
                     </div>
                   </div>
               )}
            </div>

            {/* Col 6: Notes */}
            <div className="">
               <NotesArea value={notes} onChange={setNotes} theme={theme} isExporting={isExporting} />
            </div>

        </div>
      </main>
    </div>
  );
}

export default App;
