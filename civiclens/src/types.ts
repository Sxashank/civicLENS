export type IssueStatus = 'reported' | 'verified' | 'assigned' | 'in-progress' | 'completed';
export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';
export type IssueCategory = 'infrastructure' | 'sanitation' | 'safety' | 'water' | 'lighting' | 'other';
export type WorkerType = 'engineer' | 'sweeper' | 'police';

export interface AIAnalysis {
  confidenceScore: number;
  priorityScore: number;
  detectedCategory: IssueCategory;
  crossModalVerification: {
    status: 'verified' | 'mismatch' | 'uncertain';
    warning?: string;
  };
  prediction: {
    growthTrend: 'stable' | 'increasing' | 'exponential';
    estimatedImpact: string;
    correlation?: string; // e.g., "Leads to flooding"
  };
  hotspotProbability: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userRole: 'citizen' | 'admin' | 'worker';
  text: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string; // Use string for multi-modal flexibility
  status: any; // Allow the various casing/strings from DB
  priority: IssuePriority;
  address: string;
  lat: number;
  lng: number;
  location?: { // Backend sometimes nests this in UI
    address: string;
    lat: number;
    lng: number;
  };
  reporter_id?: string;
  reporter_name?: string;
  reporter_trust?: number;
  ml_severity_score: number;
  ml_category?: string;
  ml_notes?: string;
  image_path?: string;
  mismatch_detected?: number;
  match_probability?: number;
  created_at: string;
  updated_at: string;
  upvote_count?: number;
  assigned_leader_id?: string;
  leader_name?: string;
  leader_phone?: string;
  sla_deadline?: string;
  is_super_issue?: number;
  recurrenceCount?: number;
  petitionId?: string;
}

export interface Petition {
  id: string;
  issueId: string;
  title: string;
  description: string;
  creatorId: string;
  creatorName: string;
  signatures: number;
  goal: number;
  status: 'active' | 'closed' | 'successful';
  createdAt: string;
}

export interface Worker {
  id: string;
  name: string;
  type: WorkerType;
  availability: 'available' | 'busy' | 'offline';
  rating: number;
  currentLocation: {
    lat: number;
    lng: number;
  };
  activeTasks: number;
  currentTask?: {
    id: string;
    title: string;
    status: IssueStatus;
    location: string;
    slaDeadline: string;
  };
  assignedRoute?: {
    stops: string[];
    estimatedCompletion: string;
  };
  performanceHistory: {
    date: string;
    tasksCompleted: number;
    avgResolutionTime: string;
    rating: number;
  }[];
}

export interface ZoneCluster {
  id: string;
  name: string;
  center: { lat: number; lng: number };
  radius: number;
  issueCount: number;
  primaryCategory: IssueCategory;
  label: string; // e.g., "Critical Sanitation Zone"
  priority: IssuePriority;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'citizen' | 'admin';
  avatar?: string;
  trustScore: number;
  contributionStats: {
    reports: number;
    verifications: number;
    resolvedCount: number;
  };
}
