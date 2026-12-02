// StudyClub — Simple Project Guide Data (Plain English)

export const PROJECT_METADATA = {
  name: 'StudyClub',
  tagline: 'All-in-One Study Platform for Students',
  summary:
    'StudyClub brings study clubs, a focus timer, AI study tools, and a task planner together in one simple web app.'
}

export const MODULES_BREAKDOWN = [
  {
    id: 'auth',
    number: '01',
    name: 'Sign In & Profile',
    shortSummary: 'Create a student account with a unique @username, sign in safely, and edit your profile.',
    features: [
      'Student sign up and sign in with email or username.',
      'Live @username check so every user has a unique handle.',
      'Separate Admin Portal tab for administrators.'
    ],
    tryItLink: '/profile',
    tryItLabel: 'Open Profile'
  },
  {
    id: 'dashboard',
    number: '02',
    name: 'Student Dashboard',
    shortSummary: 'Your home page showing your study streak, level, today’s tasks, and quick flashcards.',
    features: [
      'Shows your daily streak, scholar level, and goal progress.',
      'Add or check off tasks directly from the home screen.',
      'Flip a quick flashcard anytime for fast revision.'
    ],
    tryItLink: '/dashboard',
    tryItLabel: 'Open Dashboard'
  },
  {
    id: 'clubs',
    number: '03',
    name: 'Study Clubs & Rooms',
    shortSummary: 'Study together with classmates in virtual rooms, chat in real time, and track club rankings.',
    features: [
      'Create a club or join one using a 6-character code.',
      'Virtual study room with mic/camera toggles and focus tags.',
      'Group chat and club leaderboard for weekly study hours.'
    ],
    tryItLink: '/clubs',
    tryItLabel: 'Open Study Clubs'
  },
  {
    id: 'pomodoro',
    number: '04',
    name: 'Pomodoro Focus Timer',
    shortSummary: 'A 25-minute focus and 5-minute break timer that stays in the top bar across all pages.',
    features: [
      'Runs in the top header so it never resets when you switch pages.',
      'Includes optional rain, lo-fi, and cafe background sounds.',
      'Automatically logs your completed focus sessions.'
    ],
    tryItLink: '/dashboard',
    tryItLabel: 'Try Timer'
  },
  {
    id: 'ai',
    number: '05',
    name: 'AI Study Assistant',
    shortSummary: 'Get simple explanations, 3D flashcards, practice quizzes, and short note summaries.',
    features: [
      'AI Tutor: Ask any study question in plain English.',
      '3D Flashcards: Enter a topic to generate flipping study cards.',
      'Quiz & Summarizer: Take 5-question quizzes or summarize long notes.'
    ],
    tryItLink: '/ai',
    tryItLabel: 'Open AI Assistant'
  },
  {
    id: 'planner',
    number: '06',
    name: 'Planner, Calendar & Notes',
    shortSummary: 'Organize homework on a task board, track exam dates, and save Markdown study notes.',
    features: [
      'Task board with To Do, In Progress, and Completed columns.',
      'Study calendar to track exams, deadlines, and events.',
      'Notes hub to save and search your study notes.'
    ],
    tryItLink: '/planner',
    tryItLabel: 'Open Planner'
  },
  {
    id: 'gamification',
    number: '07',
    name: 'Streaks & Badges',
    shortSummary: 'Stay motivated by earning daily streaks, XP points, and achievement badges.',
    features: [
      'Daily streak counter displayed in the top bar.',
      'Earn XP and level up as you finish tasks and study sessions.',
      'Unlock badges for study milestones.'
    ],
    tryItLink: '/dashboard',
    tryItLabel: 'View Badges'
  },
  {
    id: 'admin',
    number: '08',
    name: 'Admin Console',
    shortSummary: 'Admin-only control panel to manage users, moderate study clubs, and check activity logs.',
    features: [
      'Manage users: promote, suspend, activate, or remove accounts.',
      'Moderate study clubs and post platform announcements.',
      'View security audit logs and platform analytics.'
    ],
    tryItLink: '/admin',
    tryItLabel: 'Open Admin Console'
  }
]

export const USER_GUIDES = [
  {
    role: 'Student',
    steps: [
      'Sign up or sign in on the Login page.',
      'Join a study club with a code or create your own on Study Clubs.',
      'Start the Pomodoro timer in the top bar when you begin studying.',
      'Use AI Assistant for flashcards/quizzes and Planner for your tasks.'
    ]
  },
  {
    role: 'Admin',
    steps: [
      'Open the Admin Portal tab on the Login page and sign in.',
      'Manage student and admin accounts in the Users tab.',
      'Review, approve, or suspend clubs in the Clubs tab.',
      'Create new admins or check activity in Audit Logs.'
    ]
  }
]

export const TECH_STACK_EXPLAINED = [
  {
    title: 'Frontend',
    tech: 'React + Vite',
    simpleExplanation: 'Builds fast, interactive pages that update smoothly without reloading.'
  },
  {
    title: 'Backend',
    tech: 'Node.js + Express',
    simpleExplanation: 'Handles login, user roles, study clubs, tasks, notes, and admin APIs.'
  },
  {
    title: 'Database',
    tech: 'SQLite (sql.js)',
    simpleExplanation: 'Stores users, clubs, tasks, notes, announcements, and audit logs.'
  },
  {
    title: 'Security & AI',
    tech: 'JWT + Gemini AI',
    simpleExplanation: 'JWT protects user sessions and admin routes; Gemini AI (with local fallback) powers study tools.'
  }
]

export const FAQS = [
  {
    question: 'What is StudyClub?',
    answer: 'StudyClub is a web app where students can study together in clubs, use a focus timer, get AI help, and manage their tasks.'
  },
  {
    question: 'Can a student open the Admin Console?',
    answer: 'No. Both the frontend and backend block student accounts from accessing admin pages or admin APIs.'
  },
  {
    question: 'How are new admins added?',
    answer: 'Public admin signup is disabled. Only an existing signed-in admin can register a new admin inside the Admin Console.'
  },
  {
    question: 'Does the AI Assistant work without an API key?',
    answer: 'Yes. If no Gemini API key is set, a built-in fallback still generates explanations, flashcards, quizzes, and summaries.'
  }
]
