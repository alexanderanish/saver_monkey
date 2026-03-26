import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { formatINR, formatINRShort } from "@/utils/formatCurrency";
import { ENDOWED_PROGRESS_PCT } from "@/utils/constants";
import type { DashboardData } from "@/types";
import api from "@/api/client";

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.get<DashboardData>("/dashboard");
      setData(res.data);
    } catch {
      // Will be implemented with dashboard endpoint
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
    setRefreshing(false);
  };

  const efProgress = data
    ? data.emergency_fund.current / data.emergency_fund.target
    : 0;
  // Endowed progress: visual bar shows at least 20%
  const visualProgress = Math.max(ENDOWED_PROGRESS_PCT, efProgress);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        className="flex-1 px-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between py-4">
          <View>
            <Text className="text-2xl font-bold text-gray-900">
              🐵 Saver Monkey
            </Text>
            <Text className="text-sm text-gray-500">
              Hey {user?.name ?? "there"}!
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/settings")}>
            <Text className="text-2xl">{user?.avatar_emoji ?? "🐵"}</Text>
          </TouchableOpacity>
        </View>

        {/* Emergency Fund Meter */}
        <View className="bg-gradient-to-r bg-emerald-50 rounded-2xl p-5 mb-4">
          <Text className="text-sm font-medium text-gray-600 mb-1">
            Emergency Fund
          </Text>
          <Text className="text-2xl font-bold text-gray-900 mb-3">
            ₹{formatINR(data?.emergency_fund.current ?? 0)} / ₹{formatINRShort(data?.emergency_fund.target ?? 1200000000)}
          </Text>
          <View className="h-4 bg-gray-200 rounded-full overflow-hidden">
            <View
              className={`h-full rounded-full ${efProgress >= 1 ? "bg-emerald-500" : efProgress >= 0.5 ? "bg-yellow-400" : "bg-orange-400"}`}
              style={{ width: `${Math.min(visualProgress * 100, 100)}%` }}
            />
          </View>
          <Text className="text-xs text-gray-500 mt-1 text-right">
            {(efProgress * 100).toFixed(1)}%
          </Text>
        </View>

        {/* VS Score Cards */}
        {data?.scores && (
          <View className="flex-row gap-3 mb-4">
            <View
              className={`flex-1 rounded-2xl p-4 ${
                data.scores.me >= data.scores.partner ? "bg-emerald-50 border-2 border-emerald-400" : "bg-gray-50"
              }`}
            >
              {data.scores.me >= data.scores.partner && (
                <Text className="text-xs mb-1">👑</Text>
              )}
              <Text className="text-sm text-gray-600">{data.scores.me_name}</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {data.scores.me.toLocaleString()}
              </Text>
              <Text className="text-xs text-gray-500">pts</Text>
            </View>
            <View className="justify-center">
              <Text className="text-lg font-bold text-gray-400">VS</Text>
            </View>
            <View
              className={`flex-1 rounded-2xl p-4 ${
                data.scores.partner > data.scores.me ? "bg-emerald-50 border-2 border-emerald-400" : "bg-gray-50"
              }`}
            >
              {data.scores.partner > data.scores.me && (
                <Text className="text-xs mb-1">👑</Text>
              )}
              <Text className="text-sm text-gray-600">{data.scores.partner_name}</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {data.scores.partner.toLocaleString()}
              </Text>
              <Text className="text-xs text-gray-500">pts</Text>
            </View>
          </View>
        )}

        {/* Active Challenge Banner */}
        {data?.active_challenge && (
          <TouchableOpacity
            className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4"
            onPress={() => router.push("/(tabs)/challenges")}
          >
            <Text className="text-xs font-semibold text-amber-600 mb-1">
              ⚔️ ACTIVE CHALLENGE
            </Text>
            <Text className="text-base font-bold text-gray-900">
              {data.active_challenge.title}
            </Text>
            <Text className="text-sm text-gray-600 mt-1">
              {data.active_challenge.description}
            </Text>
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View className="flex-row gap-2 mb-4">
          {[
            { label: "+ Expense", emoji: "💸", route: "/(tabs)/transactions" },
            { label: "Paste SMS", emoji: "📋", route: "/(tabs)/transactions" },
            { label: "+ Income", emoji: "💰", route: "/(tabs)/transactions" },
            { label: "Save to EF", emoji: "🚨", route: "/(tabs)/transactions" },
          ].map((action) => (
            <TouchableOpacity
              key={action.label}
              className="flex-1 bg-gray-50 rounded-xl py-3 items-center"
              onPress={() => router.push(action.route as any)}
            >
              <Text className="text-lg mb-1">{action.emoji}</Text>
              <Text className="text-xs text-gray-600">{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Monthly Budget Progress */}
        {data?.month_summary && (
          <View className="bg-gray-50 rounded-2xl p-4 mb-4">
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              This Month
            </Text>
            {[
              { label: "Needs (40%)", pct: data.month_summary.needs_pct, color: "bg-blue-400", target: 40 },
              { label: "Wants (20%)", pct: data.month_summary.wants_pct, color: "bg-purple-400", target: 20 },
              { label: "Savings (40%)", pct: data.month_summary.savings_pct, color: "bg-emerald-400", target: 40 },
            ].map((item) => (
              <View key={item.label} className="mb-2">
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs text-gray-600">{item.label}</Text>
                  <Text className={`text-xs font-medium ${item.pct > item.target ? "text-red-500" : "text-gray-600"}`}>
                    {item.pct.toFixed(0)}%
                  </Text>
                </View>
                <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <View
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${Math.min(item.pct, 100)}%` }}
                  />
                </View>
              </View>
            ))}
            <View className="flex-row justify-between mt-2 pt-2 border-t border-gray-200">
              <Text className="text-xs text-gray-500">
                Saved: ₹{formatINR(data.month_summary.saved)}
              </Text>
              <Text className="text-xs text-gray-500">
                Spent: ₹{formatINR(data.month_summary.expenses)}
              </Text>
            </View>
          </View>
        )}

        {/* Streaks */}
        {data?.active_streaks && data.active_streaks.length > 0 && (
          <View className="flex-row gap-2 mb-4">
            {data.active_streaks.map((streak) => (
              <View key={streak.streak_type} className="flex-1 bg-orange-50 rounded-xl p-3 items-center">
                <Text className="text-lg">
                  {streak.current_count >= 30 ? "🔥🔥🔥" : streak.current_count >= 7 ? "🔥🔥" : "🔥"}
                </Text>
                <Text className="text-lg font-bold text-gray-900">{streak.current_count}</Text>
                <Text className="text-[10px] text-gray-500">
                  {streak.streak_type.replace("_", " ")}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent Transactions */}
        <View className="mb-8">
          <Text className="text-sm font-semibold text-gray-700 mb-2">
            Recent Activity
          </Text>
          {data?.recent_transactions?.length ? (
            data.recent_transactions.map((txn) => (
              <View key={txn.id} className="flex-row items-center py-2.5 border-b border-gray-100">
                <Text className="text-base mr-3">
                  {txn.type === "expense" ? "📤" : "📥"}
                </Text>
                <View className="flex-1">
                  <Text className="text-sm text-gray-900">
                    {txn.merchant ?? txn.description ?? "Transaction"}
                  </Text>
                  <Text className="text-xs text-gray-500">{txn.transaction_date}</Text>
                </View>
                <Text
                  className={`text-sm font-semibold ${txn.type === "expense" ? "text-red-500" : "text-emerald-600"}`}
                >
                  {txn.type === "expense" ? "-" : "+"}₹{formatINR(txn.amount)}
                </Text>
              </View>
            ))
          ) : (
            <View className="py-8 items-center">
              <Text className="text-3xl mb-2">🐵</Text>
              <Text className="text-sm text-gray-400">No transactions yet</Text>
              <Text className="text-xs text-gray-400">Paste an SMS or add one manually!</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
