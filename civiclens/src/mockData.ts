import { Issue, User, Worker, ZoneCluster, Petition } from './types';

export const MOCK_USER: User = {
  id: 'user-1',
  name: 'Alex Johnson',
  email: 'alex@example.com',
  role: 'citizen',
  avatar: 'https://picsum.photos/seed/alex/100/100',
  trustScore: 85,
  contributionStats: {
    reports: 12,
    verifications: 45,
    resolvedCount: 8
  }
};

export const MOCK_ADMIN: User = {
  id: 'admin-1',
  name: 'Sarah Miller',
  email: 'sarah.admin@city.gov',
  role: 'admin',
  avatar: 'https://picsum.photos/seed/sarah/100/100',
  trustScore: 100,
  contributionStats: {
    reports: 0,
    verifications: 1200,
    resolvedCount: 950
  }
};

export const MOCK_WORKERS: Worker[] = [
  {
    id: 'worker-1',
    name: 'Officer David Chen',
    type: 'police',
    availability: 'available',
    rating: 4.8,
    currentLocation: { lat: 40.7128, lng: -74.0060 },
    activeTasks: 0,
    performanceHistory: [
      { date: '2026-04-10', tasksCompleted: 5, avgResolutionTime: '45m', rating: 4.9 },
      { date: '2026-04-09', tasksCompleted: 8, avgResolutionTime: '38m', rating: 4.7 }
    ]
  },
  {
    id: 'worker-2',
    name: 'Engineer Maria Garcia',
    type: 'engineer',
    availability: 'busy',
    rating: 4.9,
    currentLocation: { lat: 40.7150, lng: -74.0080 },
    activeTasks: 2,
    currentTask: {
      id: 'issue-1',
      title: 'Severe Pothole on Main St',
      status: 'verified',
      location: '123 Main St, Downtown',
      slaDeadline: '2026-04-13T10:00:00Z'
    },
    assignedRoute: {
      stops: ['123 Main St', '456 Broadway', '789 Park Ave'],
      estimatedCompletion: '17:30'
    },
    performanceHistory: [
      { date: '2026-04-10', tasksCompleted: 3, avgResolutionTime: '2.5h', rating: 5.0 },
      { date: '2026-04-09', tasksCompleted: 4, avgResolutionTime: '2.1h', rating: 4.8 }
    ]
  },
  {
    id: 'worker-3',
    name: 'Robert Wilson',
    type: 'sweeper',
    availability: 'available',
    rating: 4.5,
    currentLocation: { lat: 40.7110, lng: -74.0040 },
    activeTasks: 1,
    currentTask: {
      id: 'issue-2',
      title: 'Illegal Dumping Site',
      status: 'assigned',
      location: '456 Alley Way',
      slaDeadline: '2026-04-12T08:00:00Z'
    },
    assignedRoute: {
      stops: ['456 Alley Way', '101 River Rd'],
      estimatedCompletion: '16:00'
    },
    performanceHistory: [
      { date: '2026-04-10', tasksCompleted: 12, avgResolutionTime: '15m', rating: 4.6 },
      { date: '2026-04-09', tasksCompleted: 10, avgResolutionTime: '18m', rating: 4.4 }
    ]
  }
];

export const MOCK_CLUSTERS: ZoneCluster[] = [
  {
    id: 'cluster-1',
    name: 'Downtown Infrastructure Hub',
    center: { lat: 40.7128, lng: -74.0060 },
    radius: 500,
    issueCount: 15,
    primaryCategory: 'infrastructure',
    label: 'Moderate Road Damage Zone',
    priority: 'medium'
  },
  {
    id: 'cluster-2',
    name: 'East Side Sanitation Hotspot',
    center: { lat: 40.7180, lng: -73.9950 },
    radius: 300,
    issueCount: 28,
    primaryCategory: 'sanitation',
    label: 'Critical Sanitation Zone',
    priority: 'high'
  }
];

export const MOCK_ISSUES: Issue[] = [
  {
    id: 'issue-1',
    title: 'Severe Pothole on Main St',
    description: 'Large pothole near the intersection of Main and 5th. It is causing cars to swerve and is dangerous for cyclists.',
    category: 'infrastructure',
    status: 'verified',
    priority: 'high',
    location: {
      address: '123 Main St, Downtown',
      lat: 40.7128,
      lng: -74.0060
    },
    reporterId: 'user-1',
    reporterName: 'Alex Johnson',
    reporterTrustScore: 85,
    createdAt: '2026-04-10T10:00:00Z',
    updatedAt: '2026-04-10T11:30:00Z',
    imageUrl: 'https://picsum.photos/seed/pothole/800/600',
    confirmations: 12,
    aiAnalysis: {
      confidenceScore: 0.94,
      priorityScore: 88,
      detectedCategory: 'infrastructure',
      crossModalVerification: {
        status: 'verified'
      },
      prediction: {
        growthTrend: 'increasing',
        estimatedImpact: 'Structural damage to vehicles, potential accidents.',
        correlation: 'Leads to road surface degradation and water pooling.'
      },
      hotspotProbability: 0.75
    },
    comments: [
      {
        id: 'c-1',
        userId: 'admin-1',
        userName: 'Sarah Miller',
        userRole: 'admin',
        text: 'AI verification complete. Mapped to Downtown Infrastructure Hub.',
        createdAt: '2026-04-10T11:00:00Z'
      }
    ]
  },
  {
    id: 'issue-2',
    title: 'Illegal Dumping Site',
    description: 'Large amount of construction waste dumped in the alleyway.',
    category: 'sanitation',
    status: 'assigned',
    priority: 'medium',
    location: {
      address: '456 Alley Way',
      lat: 40.7180,
      lng: -73.9950
    },
    reporterId: 'user-2',
    reporterName: 'Jamie Smith',
    reporterTrustScore: 60,
    createdAt: '2026-04-11T08:00:00Z',
    updatedAt: '2026-04-11T09:00:00Z',
    imageUrl: 'https://picsum.photos/seed/trash/800/600',
    assignedWorkerId: 'worker-3',
    eta: '2026-04-11T14:00:00Z',
    confirmations: 5,
    aiAnalysis: {
      confidenceScore: 0.88,
      priorityScore: 65,
      detectedCategory: 'sanitation',
      crossModalVerification: {
        status: 'verified'
      },
      prediction: {
        growthTrend: 'stable',
        estimatedImpact: 'Environmental hazard, pest attraction.',
        correlation: 'Often occurs in low-lit areas.'
      },
      hotspotProbability: 0.45
    },
    comments: []
  },
  {
    id: 'issue-3',
    title: 'Broken Street Light',
    description: 'The street light at the corner of 10th and 2nd is completely out, making the area very dark at night.',
    category: 'infrastructure',
    status: 'completed',
    priority: 'low',
    location: {
      address: '10th & 2nd Ave',
      lat: 40.7100,
      lng: -74.0020
    },
    reporterId: 'user-1',
    reporterName: 'Alex Johnson',
    reporterTrustScore: 85,
    createdAt: '2026-04-05T18:00:00Z',
    updatedAt: '2026-04-07T10:00:00Z',
    imageUrl: 'https://picsum.photos/seed/light/800/600',
    confirmations: 3,
    aiAnalysis: {
      confidenceScore: 0.99,
      priorityScore: 30,
      detectedCategory: 'infrastructure',
      crossModalVerification: { status: 'verified' },
      prediction: {
        growthTrend: 'stable',
        estimatedImpact: 'Reduced public safety at night.',
        correlation: 'Correlates with increased petty crime reports.'
      },
      hotspotProbability: 0.1
    },
    comments: [
      {
        id: 'c-2',
        userId: 'admin-1',
        userName: 'Sarah Miller',
        userRole: 'admin',
        text: 'Repair team dispatched and light replaced.',
        createdAt: '2026-04-07T09:30:00Z'
      }
    ]
  },
  {
    id: 'issue-4',
    title: 'Water Main Burst',
    description: 'Significant water flooding the street near the park entrance.',
    category: 'infrastructure',
    status: 'in-progress',
    priority: 'urgent',
    location: {
      address: 'Park Entrance, Sector 4',
      lat: 40.7140,
      lng: -74.0050
    },
    reporterId: 'user-3',
    reporterName: 'Mark Davis',
    reporterTrustScore: 92,
    createdAt: '2026-04-11T12:00:00Z',
    updatedAt: '2026-04-11T12:15:00Z',
    imageUrl: 'https://picsum.photos/seed/water/800/600',
    assignedWorkerId: 'worker-2',
    confirmations: 45,
    aiAnalysis: {
      confidenceScore: 0.97,
      priorityScore: 98,
      detectedCategory: 'infrastructure',
      crossModalVerification: { status: 'verified' },
      prediction: {
        growthTrend: 'exponential',
        estimatedImpact: 'Severe flooding, road closure, water supply disruption.',
        correlation: 'Leads to immediate structural risk to nearby buildings.'
      },
      hotspotProbability: 0.95
    },
    recurrenceCount: 3,
    comments: []
  }
];

export const MOCK_PETITIONS: Petition[] = [
  {
    id: 'pet-1',
    issueId: 'issue-1',
    title: 'Permanent Road Reconstruction for Main St',
    description: 'The pothole at Main St has been fixed 5 times in the last 6 months. We demand a full road resurfacing to ensure long-term safety.',
    creatorId: 'user-1',
    creatorName: 'Alex Johnson',
    signatures: 452,
    goal: 500,
    status: 'active',
    createdAt: '2026-04-01T10:00:00Z'
  }
];
