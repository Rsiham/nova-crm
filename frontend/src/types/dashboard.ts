import type { TaskStatus, TaskPriority } from './task'

export interface RecentActivity {
  id: number
  type: 'CONTACT' | 'COMPANY' | 'OPPORTUNITY' | 'TASK'
  title: string
  createdAt: string
}

export interface UpcomingTask {
  id: number
  title: string
  dueDate: string
  status: TaskStatus
  priority: TaskPriority
}

import type { OpportunityStage } from './opportunity';

export interface PipelineStageStats {
  stage: OpportunityStage;
  count: number;
  amount: number;
}

export interface DashboardData {
  totalContacts: number;
  totalCompanies: number;
  totalOpportunities: number;
  openDeals: number;
  wonDeals: number;
  lostDeals: number;
  wonRevenue: number;
  pipelineValue: number;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  cancelledTasks: number;
  pipeline: PipelineStageStats[];
  recentActivities: RecentActivity[]
  upcomingTasks: UpcomingTask[]
}
