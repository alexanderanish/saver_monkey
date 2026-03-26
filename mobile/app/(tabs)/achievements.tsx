import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { RARITY_COLORS } from "@/utils/constants";
import api from "@/api/client";
import type { Achievement } from "@/types";

export default function AchievementsScreen() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selected, setSelected] = useState<Achievement | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    api
      .get<Achievement[]>("/achievements")
      .then((r) => setAchievements(r.data))
      .catch(() => {});
  }, []);

  const filtered =
    filter === "all"
      ? achievements
      : filter === "unlocked"
        ? achievements.filter((a) => a.unlocked_at)
        : achievements.filter((a) => a.category === filter);

  const unlocked = achievements.filter((a) => a.unlocked_at).length;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">🏆 Achievements</Text>
        <Text className="text-sm text-gray-500">
          {unlocked} / {achievements.length} unlocked
        </Text>
      </View>

      {/* Filter Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mb-3">
        {["all", "unlocked", "saving", "frugal", "streak", "challenge", "milestone", "secret"].map(
          (f) => (
            <TouchableOpacity
              key={f}
              className={`mr-2 px-3 py-1.5 rounded-full ${filter === f ? "bg-primary" : "bg-gray-100"}`}
              onPress={() => setFilter(f)}
            >
              <Text
                className={`text-xs font-medium capitalize ${filter === f ? "text-white" : "text-gray-600"}`}
              >
                {f}
              </Text>
            </TouchableOpacity>
          )
        )}
      </ScrollView>

      {/* Badge Grid */}
      <ScrollView className="flex-1 px-4">
        <View className="flex-row flex-wrap">
          {filtered.map((a) => {
            const isLocked = !a.unlocked_at;
            return (
              <TouchableOpacity
                key={a.id}
                className="w-1/4 items-center mb-4"
                onPress={() => {
                  setSelected(a);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <View
                  className={`w-16 h-16 rounded-2xl items-center justify-center ${isLocked ? "bg-gray-200" : "bg-white"}`}
                  style={
                    !isLocked
                      ? {
                          borderWidth: 2,
                          borderColor: RARITY_COLORS[a.rarity] ?? "#9CA3AF",
                        }
                      : undefined
                  }
                >
                  <Text className={`text-2xl ${isLocked ? "opacity-30" : ""}`}>
                    {isLocked ? "❓" : a.icon}
                  </Text>
                </View>
                <Text
                  className={`text-[10px] mt-1 text-center ${isLocked ? "text-gray-400" : "text-gray-700"}`}
                  numberOfLines={1}
                >
                  {isLocked ? "???" : a.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Badge Detail Modal */}
      <Modal visible={!!selected} transparent animationType="fade">
        <TouchableOpacity
          className="flex-1 bg-black/40 justify-center items-center px-8"
          activeOpacity={1}
          onPress={() => setSelected(null)}
        >
          {selected && (
            <View className="bg-white rounded-3xl p-6 w-full items-center">
              <View
                className="w-20 h-20 rounded-2xl items-center justify-center mb-3"
                style={{
                  borderWidth: 3,
                  borderColor: RARITY_COLORS[selected.rarity] ?? "#9CA3AF",
                }}
              >
                <Text className="text-4xl">
                  {selected.unlocked_at ? selected.icon : "❓"}
                </Text>
              </View>
              <Text className="text-lg font-bold text-gray-900 mb-1">
                {selected.unlocked_at ? selected.name : "???"}
              </Text>
              <Text
                className="text-xs font-semibold uppercase mb-2"
                style={{ color: RARITY_COLORS[selected.rarity] }}
              >
                {selected.rarity}
              </Text>
              <Text className="text-sm text-gray-600 text-center mb-2">
                {selected.description}
              </Text>
              <Text className="text-xs text-gray-400">
                {selected.unlocked_at
                  ? `Unlocked: ${selected.unlocked_at}`
                  : "🔒 Not yet unlocked"}
              </Text>
              <Text className="text-sm font-semibold text-primary mt-2">
                +{selected.points} pts
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
