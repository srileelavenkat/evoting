// ═══════════════════════════════════════════
//  data.js — Shared application state & data
// ═══════════════════════════════════════════

const APP = {
  currentUser: null,
  currentElectionId: null,
  selectedCandidateId: null,
  lastConfirmedElectionId: null,

  users: [
    {
      id: 'u1', name: 'Admin User',  email: 'admin@vote.com',
      password: 'admin123', role: 'admin',
      registered: '2025-01-01', active: true
    },
    {
      id: 'u2', name: 'Priya Reddy', email: 'priya@vote.com',
      password: 'pass123', role: 'voter',
      registered: '2025-03-10', active: true
    },
    {
      id: 'u3', name: 'Ravi Kumar',  email: 'ravi@vote.com',
      password: 'pass123', role: 'voter',
      registered: '2025-03-12', active: true
    },
    {
      id: 'u4', name: 'Sanjana Rao', email: 'sanjana@vote.com',
      password: 'pass123', role: 'voter',
      registered: '2025-03-14', active: true
    }
  ],

  elections: [
    {
      id: 'e1',
      title: 'Student Council President 2025',
      desc:  'Elect your student council president for the academic year 2025–26.',
      status: 'active',
      candidates: [
        { id: 'c1', name: 'Ananya Singh',  party: 'Progressive Students Front', color: '#00d4ff', votes: 0 },
        { id: 'c2', name: 'Kiran Naidu',   party: 'Student Unity Alliance',     color: '#8b5cf6', votes: 0 },
        { id: 'c3', name: 'Divya Mehta',   party: 'Campus Voices Party',        color: '#10b981', votes: 0 }
      ],
      voted: []
    },
    {
      id: 'e2',
      title: 'Best Tech Project Award 2025',
      desc:  'Vote for the most innovative technical project of the academic year.',
      status: 'active',
      candidates: [
        { id: 'c4', name: 'Smart Traffic AI', party: 'Team Alpha', color: '#f59e0b', votes: 0 },
        { id: 'c5', name: 'MediBot Assistant', party: 'Team Beta', color: '#ef4444', votes: 0 },
        { id: 'c6', name: 'EcoTrack App',      party: 'Team Gamma', color: '#10b981', votes: 0 }
      ],
      voted: []
    },
    {
      id: 'e3',
      title: 'Cultural Fest Theme — 2025',
      desc:  'Choose the theme for this year\'s annual cultural festival.',
      status: 'closed',
      candidates: [
        { id: 'c7', name: 'Mythology & Legends', party: '', color: '#f59e0b', votes: 142 },
        { id: 'c8', name: 'Futuristic Vision',   party: '', color: '#00d4ff', votes: 98  },
        { id: 'c9', name: 'Global Fusion',        party: '', color: '#8b5cf6', votes: 67  }
      ],
      voted: []
    }
  ],

  auditLog: [
    { time: '2025-01-01 09:00', action: 'USER_REGISTER', user: 'admin@vote.com',   detail: 'Admin account created' },
    { time: '2025-03-10 11:20', action: 'USER_REGISTER', user: 'priya@vote.com',   detail: 'New voter registered'  },
    { time: '2025-03-12 14:05', action: 'USER_REGISTER', user: 'ravi@vote.com',    detail: 'New voter registered'  },
    { time: '2025-03-14 10:30', action: 'USER_REGISTER', user: 'sanjana@vote.com', detail: 'New voter registered'  },
    { time: '2025-03-15 09:00', action: 'ELECTION_CREATED', user: 'admin@vote.com', detail: 'Student Council President 2025' },
    { time: '2025-03-15 09:05', action: 'ELECTION_CREATED', user: 'admin@vote.com', detail: 'Best Tech Project Award 2025'    },
    { time: '2025-03-16 18:00', action: 'ELECTION_CLOSED',  user: 'admin@vote.com', detail: 'Cultural Fest Theme — 2025'      }
  ]
};

// ── Helpers ──────────────────────────────────
function addLog(action, user, detail) {
  const now  = new Date();
  const date = now.toISOString().slice(0,10);
  const time = now.toTimeString().slice(0,5);
  APP.auditLog.push({ time: `${date} ${time}`, action, user, detail });
}

function genHash() {
  return 'TX' + Array.from(
    { length: 40 },
    () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]
  ).join('');
}
