import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "@/api/client";
import type { Challenge } from "@/types";

export default function ChallengesScreen() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");

  useEffect(() => {
    api
      .get<Challenge[]>("/challenges", { params: { status: activeTab } })
      .then((r) => setChallenges(r.data))
      .catch(() => {});
  }, [activeTab]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">⚔️ Challenge Arena</Text>
      </View>

      {/* Tab Toggle */}
      <View className="flex-row bg-gray-100 rounded-xl p-1 mx-4 mb-4">
        {(["active", "completed"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            className={`flex-1 py-2.5 rounded-lg items-center ${activeTab === tab ? "bg-white shadow-sm" : ""}`}
            onPress={() => setActiveTab(tab)}
          >
            <Text className={`font-medium capitalize ${activeTab === tab ? "text-gray-900" : "text-gray-500"}`}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView className="flex-1 px-4">
        {challenges.length === 0 ? (
          <View className="py-16 items-center">
            <Text className="text-4xl mb-3">⚔️</Text>
            <Text className="text-base text-gray-500 font-medium">
              {activeTab === "active" ? "No active challenges" : "No completed challenges yet"}
            </Text>
            <Text className="text-sm text-gray-400 mt-1">
              Challenges are auto-generated weekly!
            </Text>
          </View>
        ) : (
          challenges.map((c) => (
            <View
              key={c.id}
              className={`rounded-2xl p-4 mb-3 ${c.is_coop ? "bg-blue-50 border border-blue-200" : "bg-amber-50 border border-amber-200"}`}
            >
              <View className="flex-row items-center mb-1">
                <Text className="text-xs font-semibold uppercase text-gray-500 mr-2">
                  {c.is_coop ? "🤝 Co-op" : "⚔️ VS"}
                </Text>
                <Text className="text-xs text-gray-400">
                  {c.start_date} → {c.end_date}
                </Text>
              </View>
              <Text className="text-base font-bold text-gray-900">{c.title}</Text>
              {c.description && (
                <Text className="text-sm text-gray-600 mt-1">{c.description}</Text>
              )}

              {/* Participant Scores */}
              {c.participants && c.participants.length === 2 && (
                <View className="flex-row gap-3 mt-3">
                  {c.participants.map((p) => (
                    <View
                      key={p.user_id}
                      className={`flex-1 rounded-xl p-3 items-center ${p.is_winner ? "bg-emerald-100" : "bg-white"}`}
                    >
                      {p.is_winner && <Text className="text-xs">👑</Text>}
                      <Text className="text-sm text-gray-600">{p.user_name}</Text>
                      <Text className="text-xl font-bold text-gray-900">
                        {p.score.toLocaleString()}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
