export interface MetricMeta {
  key: string;
  label: string;
  unit: string;
  direction: "higher_is_better" | "lower_is_better";
  description: string;
}

export interface DayMetrics {
  [key: string]: number;
}

export interface DayData {
  date: string;
  metrics: DayMetrics;
}

export interface DatasetMetadata {
  start_date: string;
  end_date: string;
  days: number;
  metrics: MetricMeta[];
}

export interface Dataset {
  metadata: DatasetMetadata;
  days: DayData[];
}

export interface MetricsData {
  [key: string]: Dataset;
}

export type MetricKey =
  | "traffic"
  | "leads_created"
  | "leads_qualified"
  | "deals_created"
  | "deals_won"
  | "deals_lost"
  | "avg_response_time_min"
  | "avg_deal_cycle_days"
  | "stale_deals"
  | "support_tickets_opened"
  | "support_avg_resolution_hours";

export interface DailyTableRow {
  date: string;
  traffic: number;
  leads_created: number;
  leads_qualified: number;
  deals_created: number;
  deals_won: number;
  deals_lost: number;
  avg_response_time_min: number;
  avg_deal_cycle_days: number;
  stale_deals: number;
  support_tickets_opened: number;
  support_avg_resolution_hours: number;
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  author: string;
  authorRole: 'customer' | 'seller';
  message: string;
  createdAt: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Ticket {
  id: string;
  subject: string;
  customerName: string;
  customerEmail: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  createdAt: string;
  updatedAt: string;
  responses: TicketResponse[];
}
