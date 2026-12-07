export const WALKTHROUGH_STEPS = [
  {
    id: 'log-attempt',
    number: '01',
    title: 'Log Attempts',
    eyebrow: 'Step 01 · Capture',
    accent: 'teal',
    description:
      'Record DSA or CS Core questions with difficulty, time taken, and outcome. Matching topics update SM-2 intervals in place.',
    summary: 'Two Sum · Solved in 18m'
  },
  {
    id: 'review-queue',
    number: '02',
    title: 'Smart Review Queue',
    eyebrow: 'Step 02 · Retain',
    accent: 'amber',
    description:
      'Let SM-2 schedule that exact problem on your review calendar right before your brain forgets the pattern.',
    summary: 'Two Sum · Scheduled Tue (+1d)'
  },
  {
    id: 'peer-mocks',
    number: '03',
    title: 'Peer Mock Sessions',
    eyebrow: 'Step 03 · Practice',
    accent: 'slate',
    description:
      'Pick an available interview slot on the weekly schedule, run a timed mock session, and exchange structured rubric feedback.',
    summary: 'Wed 7:00 PM · Available Slot'
  }
];

export const INITIAL_SAMPLE_DATA = {
  attempt: {
    topic: 'Two Sum',
    category: 'Arrays & Hashing',
    tag: 'DSA',
    difficulty: 'easy',
    timeTaken: 18,
    outcome: 'solved',
    easeFactor: 2.6,
    intervalDays: 1,
    scheduledDay: 'Tue'
  },
  calendarDays: [
    { day: 'Mon', count: 1, items: ['Valid Anagram'] },
    {
      day: 'Tue',
      count: 3,
      items: ['Two Sum', 'Binary Search', 'Deadlocks'],
      isTarget: true
    },
    { day: 'Wed', count: 2, items: ['3Sum', 'ACID Txns'] },
    { day: 'Thu', count: 1, items: ['LRU Cache'] },
    { day: 'Fri', count: 2, items: ['Merge Intervals', 'TCP Handshake'] },
    { day: 'Sat', count: 1, items: ['Top K Frequent'] },
    { day: 'Sun', count: 0, items: [] }
  ],
  scheduleSlots: [
    {
      id: 'slot-mon',
      day: 'Mon',
      time: '5:00 PM',
      duration: 45,
      host: 'You',
      topic: 'Arrays & Two Pointers',
      status: 'mine'
    },
    {
      id: 'slot-wed',
      day: 'Wed',
      time: '7:00 PM',
      duration: 60,
      host: 'Aarav M.',
      topic: 'Two Sum → K-Sum & Hashing',
      status: 'open'
    },
    {
      id: 'slot-fri',
      day: 'Fri',
      time: '8:00 PM',
      duration: 45,
      host: 'Riya S.',
      topic: 'Trees & BFS',
      status: 'booked'
    }
  ]
};
