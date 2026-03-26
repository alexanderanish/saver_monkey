export interface User {
  id: string;
  name: string;
  email: string;
  avatar_emoji: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  budget_type: "need" | "want" | "save";
  monthly_budget: number; // paise
  is_system: boolean;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number; // paise
  type: "expense" | "income" | "transfer" | "saving";
  description: string | null;
  merchant: string | null;
  source: "email" | "sms" | "manual";
  transaction_date: string;
  bank_name: string | null;
  points_awarded: number;
  created_at: string;
}

export interface Goal {
  id: string;
  name: string;
  description: string | null;
  target_amount: number; // paise
  current_amount: number;
  goal_type: "emergency_fund" | "investment" | "custom";
  is_shared: boolean;
  is_active: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string | null;
  challenge_type: "weekly" | "monthly" | "one_off" | "custom";
  metric: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  is_coop: boolean;
  participants?: ChallengeParticipant[];
}

export interface ChallengeParticipant {
  user_id: string;
  user_name: string;
  score: number;
  is_winner: boolean;
}

export interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  points: number;
  unlocked_at: string | null; // null = locked
}

export interface Streak {
  streak_type: "daily_log" | "no_spend" | "under_budget" | "savings";
  current_count: number;
  longest_count: number;
  last_activity: string | null;
  freeze_tokens: number;
}

export interface DashboardData {
  emergency_fund: {
    target: number;
    current: number;
  };
  month_summary: {
    income: number;
    expenses: number;
    saved: number;
    needs_pct: number;
    wants_pct: number;
    savings_pct: number;
  };
  scores: {
    me: number;
    partner: number;
    month: string;
    me_name: string;
    partner_name: string;
  };
  active_streaks: Streak[];
  active_challenge: Challenge | null;
  recent_transactions: Transaction[];
  recent_achievements: Achievement[];
}

export interface ParsedSms {
  amount: number;
  type: "expense" | "income";
  merchant: string | null;
  bank: string | null;
  date: string;
  raw: string;
}
