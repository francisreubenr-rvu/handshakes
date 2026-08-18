// In-browser mock data store mirroring the Firestore schema in the PRD.
// Used by api.js when no backend is reachable, so the MVP runs standalone.
// Real Firebase wiring can replace this layer without touching components.

const now = Date.now()
const day = 86_400_000

export const seedUsers = [
  {
    userId: 'u_admin',
    name: 'Admin',
    email: 'admin@handshakes.app',
    role: 'admin',
    industry: 'Platform',
    bio: 'Handshakes platform administrator.',
    tags: ['Operations'],
    reputationScore: 100,
    linkedInUrl: 'https://linkedin.com/in/handshakes-admin',
    isVerified: true,
    introLimitPerMonth: 0,
    introsUsedThisMonth: 0,
    createdAt: now - 60 * day,
    lastActiveAt: now,
  },
  {
    userId: 'u_a1',
    name: 'Dr. Aisha Rahman',
    email: 'aisha@handshakes.app',
    role: 'introducer',
    industry: 'AI Research',
    bio: 'AI research lead. Happy to connect serious builders with scientists.',
    tags: ['AI Researcher', 'ML', 'Mentor'],
    reputationScore: 92,
    linkedInUrl: 'https://linkedin.com/in/aisha-rahman',
    isVerified: true,
    introLimitPerMonth: 999,
    introsUsedThisMonth: 4,
    createdAt: now - 40 * day,
    lastActiveAt: now - 1 * day,
  },
  {
    userId: 'u_b1',
    name: 'Ben Carter',
    email: 'ben@handshakes.app',
    role: 'target',
    industry: 'Biotech',
    bio: 'Founder building diagnostics tools. Open to intros from high-rep connectors.',
    tags: ['Biotech', 'Founder', 'Diagnostics'],
    reputationScore: 78,
    linkedInUrl: 'https://linkedin.com/in/ben-carter',
    isVerified: true,
    introLimitPerMonth: 3,
    introsUsedThisMonth: 1,
    createdAt: now - 30 * day,
    lastActiveAt: now - 2 * day,
  },
  {
    userId: 'u_c1',
    name: 'Chloe Nguyen',
    email: 'chloe@handshakes.app',
    role: 'seeker',
    industry: 'Climate Tech',
    bio: 'Building carbon accounting software. Looking for advisors.',
    tags: ['Climate Tech', 'Founder', 'Carbon'],
    reputationScore: 61,
    linkedInUrl: 'https://linkedin.com/in/chloe-nguyen',
    isVerified: true,
    introLimitPerMonth: 3,
    introsUsedThisMonth: 1,
    createdAt: now - 20 * day,
    lastActiveAt: now - 3 * day,
  },
  {
    userId: 'u_a2',
    name: 'Daniel Osei',
    email: 'daniel@handshakes.app',
    role: 'introducer',
    industry: 'Venture Capital',
    bio: 'Seed investor. Connects mission-driven founders with operators.',
    tags: ['Seed Investor', 'VC', 'Go-to-market'],
    reputationScore: 88,
    linkedInUrl: 'https://linkedin.com/in/daniel-osei',
    isVerified: true,
    introLimitPerMonth: 999,
    introsUsedThisMonth: 7,
    createdAt: now - 50 * day,
    lastActiveAt: now - 4 * day,
  },
  {
    userId: 'u_b2',
    name: 'Dr. Elena Voss',
    email: 'elena@handshakes.app',
    role: 'target',
    industry: 'Cancer Research',
    bio: 'Oncology researcher. Accepts intros only from connectors with reputation > 80.',
    tags: ['Cancer Research', 'Oncology', 'Principal Investigator'],
    reputationScore: 84,
    linkedInUrl: 'https://linkedin.com/in/elena-voss',
    isVerified: true,
    introLimitPerMonth: 3,
    introsUsedThisMonth: 0,
    createdAt: now - 25 * day,
    lastActiveAt: now - 5 * day,
  },
]

export const seedIntroductions = [
  {
    introId: 'i_1',
    seekerId: 'u_c1',
    introducerId: 'u_a1',
    targetId: 'u_b1',
    message:
      "Hi Ben, I'm building carbon accounting software and would love your perspective on the biotech diagnostics angle. Aisha suggested you'd be a great sounding board.",
    reason: 'Looking for a technical co-founder with diagnostics experience.',
    status: 'pending_A',
    createdAt: now - 2 * day,
    resolvedAt: null,
    tipAmount: 0,
  },
  {
    introId: 'i_2',
    seekerId: 'u_c1',
    introducerId: 'u_a2',
    targetId: 'u_b2',
    message:
      "Dr. Voss, I'm exploring climate-oncology intersections and would value 20 minutes of your time.",
    reason: 'Researching environmental drivers of cancer for a new venture.',
    status: 'approved_A',
    createdAt: now - 5 * day,
    resolvedAt: null,
    tipAmount: 0,
  },
]

export const seedVerificationRequests = [
  {
    requestId: 'vr_1',
    userId: 'u_c1',
    linkedInUrl: 'https://linkedin.com/in/chloe-nguyen',
    status: 'pending',
    createdAt: now - 1 * day,
  },
]

export const reputationHistory = {
  u_a1: [
    { action: 'approved_intro', delta: 5, timestamp: now - 2 * day },
    { action: 'rejected_intro', delta: -10, timestamp: now - 10 * day },
  ],
  u_c1: [
    { action: 'accepted_intro', delta: 5, timestamp: now - 6 * day },
  ],
}
