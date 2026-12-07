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
      'Simulate your next attempt on a question with repetition 1, interval 1 — compare how Solved (6d) and Missed (1d) reschedule the review.',
    summary: 'Try Solved vs Missed · SM-2'
  },
  {
    id: 'peer-mocks',
    number: '03',
    title: 'Peer Mock Sessions',
    eyebrow: 'Step 03 · Practice',
    accent: 'slate',
    description:
      'Select an available peer slot on the weekly schedule and confirm a mock session locally without touching any real account.',
    summary: 'Try booking a peer slot'
  }
];

export const DEMO_STARTING_QUESTION = {
  id: 'demo-two-sum',
  topic: 'Two Sum',
  category: 'Arrays & Hashing',
  tag: 'DSA',
  difficulty: 'easy',
  easeFactor: 2.6,
  interval: 1,
  repetition: 1,
  timeTaken: 18
};

export const DEMO_SCHEDULE_SLOTS = [
  {
    id: 'demo-slot-mon',
    day: 'Mon',
    time: '17:00',
    duration: 45,
    hostName: 'You',
    topic: 'Arrays & Two Pointers',
    isMine: true,
    isBooked: false
  },
  {
    id: 'demo-slot-wed',
    day: 'Wed',
    time: '19:00',
    duration: 60,
    hostName: 'Aarav M.',
    topic: 'Two Sum → K-Sum & Hashing',
    isMine: false,
    isBooked: false
  },
  {
    id: 'demo-slot-thu',
    day: 'Thu',
    time: '18:30',
    duration: 45,
    hostName: 'Neha K.',
    topic: 'Sliding Window & Trees',
    isMine: false,
    isBooked: false
  },
  {
    id: 'demo-slot-fri',
    day: 'Fri',
    time: '20:00',
    duration: 45,
    hostName: 'Riya S.',
    topic: 'Graph BFS & Topo Sort',
    isMine: false,
    isBooked: true,
    bookedWith: 'Karan P.'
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
    repetition: 1
  }
};
