export type TaskStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export type TaskPriority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'URGENT';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  companyId: number | null;
  companyName: string | null;
  contactId: number | null;
  contactName: string | null;
  opportunityId: number | null;
  opportunityTitle: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export type TaskRequest = Omit<
  Task,
  | 'id'
  | 'companyName'
  | 'contactName'
  | 'opportunityTitle'
  | 'createdAt'
  | 'updatedAt'
  | 'completedAt'
>;
