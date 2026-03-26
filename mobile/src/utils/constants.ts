import Constants from "expo-constants";

export const API_URL =
  Constants.expoConfig?.extra?.apiUrl ?? "http://localhost:8000";

export const RARITY_COLORS: Record<string, string> = {
  common: "#9CA3AF",
  uncommon: "#22C55E",
  rare: "#3B82F6",
  epic: "#A855F7",
  legendary: "#F59E0B",
};

export const BUDGET_TYPE_LABELS: Record<string, string> = {
  need: "Needs (40%)",
  want: "Wants (20%)",
  save: "Savings (40%)",
};

// Endowed progress: visual bar starts at this % even when actual is 0
export const ENDOWED_PROGRESS_PCT = 0.2;
