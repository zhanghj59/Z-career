
import { Task } from './types';

export const INITIAL_DAILY_TASKS: Task[] = [
  {
    id: 'd1',
    category: 'Morning 09:00',
    title: '商业嗅觉唤醒',
    description: '刷行业号(深究科学/医药魔方)，记一条动态。',
    completed: false,
    urgency: 'medium'
  },
  {
    id: 'd2',
    category: 'Daytime 09:00-18:00',
    title: '实验间隙磨耳朵',
    description: '听 Podcast (FierceBiotech/STAT News)。',
    completed: false,
    urgency: 'low'
  },
  {
    id: 'd3',
    category: 'Anytime',
    title: '脑内英语剧场',
    description: '用英语描述实验步骤或心情。',
    completed: false,
    urgency: 'low'
  },
  {
    id: 'd4',
    category: 'Evening 18:00',
    title: '本职数据结清',
    description: '',
    completed: false,
    subPoints: [
      { text: '', completed: false }, 
      { text: '', completed: false },
      { text: '', completed: false },
      { text: '', completed: false },
      { text: '', completed: false }
    ],
    urgency: 'high'
  },
  {
    id: 'd5',
    category: 'Night 20:00',
    title: '求职技能微雕',
    description: '修改简历一栏或练习面试口语。',
    completed: false,
    urgency: 'high'
  },
  {
    id: 'd6',
    category: 'Sleep 23:00',
    title: '强制关机',
    description: 'Say "I\'m calling it a day."',
    completed: false,
    urgency: 'medium'
  }
];

export const INITIAL_WEEKLY_TASKS: Task[] = [
  {
    id: 'w1',
    category: 'Search',
    title: '开放日/实习搜索',
    description: '扫荡罗氏/AZ/百济神州等大厂号。',
    completed: false,
    isWeekly: true,
    urgency: 'medium'
  },
  {
    id: 'w3',
    category: 'Review',
    title: '深度周复盘',
    description: '整理实验进度，总结职业心得。',
    completed: false,
    isWeekly: true,
    urgency: 'medium'
  }
];

export const INITIAL_HEALTH_TASKS: Task[] = [
  {
    id: 'h1',
    category: 'Hydration',
    title: '生命之源 (2L)',
    description: '喝够8杯水，代谢提升。',
    completed: false,
    subPoints: [
      { text: '10:00', completed: false },
      { text: '14:00', completed: false },
      { text: '18:00', completed: false },
      { text: '20:00', completed: false },
    ],
    urgency: 'high'
  },
  {
    id: 'h2',
    category: 'Movement',
    title: '肩颈拯救计划',
    description: '每2小时起身拉伸5分钟。',
    completed: false,
    urgency: 'medium'
  },
  {
    id: 'h3',
    category: 'Vision',
    title: '20-20-20 法则',
    description: '每20分钟眺望20英尺外20秒。',
    completed: false,
    urgency: 'medium'
  },
  {
    id: 'h4',
    category: 'Nutrition',
    title: '好好吃饭',
    description: '三餐规律，营养均衡，善待肠胃。',
    completed: false,
    urgency: 'low'
  }
];

export const INITIAL_HAPPINESS_TASKS: Task[] = [
  {
    id: 'hp1',
    category: 'Gratitude',
    title: '今日小确幸',
    description: '记录一件让你会心一笑的小事。',
    completed: false,
    urgency: 'low'
  },
  {
    id: 'hp2',
    category: 'Achievement',
    title: '高光时刻',
    description: '今天做对了什么？哪怕很小。',
    completed: false,
    urgency: 'medium'
  }
];

export const INITIAL_PAIN_TASKS: Task[] = [
  {
    id: 'p1',
    category: 'Anxiety',
    title: '焦虑粉碎机',
    description: '写下焦虑源，并列出一步可执行的对策。',
    completed: false,
    urgency: 'high'
  },
  {
    id: 'p2',
    category: 'Reflection',
    title: '情绪复盘',
    description: '今天哪里失控了？下次如何改进？',
    completed: false,
    urgency: 'medium'
  }
];

export const getMentorMessage = (percent: number): string => {
  if (percent === 0) return "Z博士，早安。今天也是离梦想更近的一天。";
  if (percent < 30) return "万事开头难。这一小步，是通往Consulting/MSL的关键积累。";
  if (percent < 60) return "节奏不错。保持专注，不要让焦虑干扰你的判断。";
  if (percent < 90) return "Momentum is building! 你的每一份坚持都在重塑未来。";
  return "Perfect execution! 今天的每一分努力，都会在面试场上闪光。好好休息。";
};
