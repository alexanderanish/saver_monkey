import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WeeklyReviewScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 pt-4">
        <Text className="text-3xl text-center mb-2">📊</Text>
        <Text className="text-xl font-bold text-center text-gray-900 mb-1">
          Weekly Review
        </Text>
        <Text className="text-sm text-center text-gray-500 mb-8">
          Your Sunday money date
        </Text>

        {/* Placeholder - will be populated with weekly review endpoint data */}
        <View className="bg-gray-50 rounded-2xl p-6 items-center">
          <Text className="text-base text-gray-500">
            Weekly review data will appear here once you have transactions logged.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
