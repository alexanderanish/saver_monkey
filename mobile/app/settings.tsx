import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/authStore";
import { router } from "expo-router";

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-4 pt-4">
        {/* Profile */}
        <View className="items-center mb-8">
          <Text className="text-5xl mb-2">{user?.avatar_emoji ?? "🐵"}</Text>
          <Text className="text-xl font-bold text-gray-900">{user?.name}</Text>
          <Text className="text-sm text-gray-500">{user?.email}</Text>
        </View>

        {/* Settings Sections */}
        {[
          {
            title: "Data Import",
            items: [
              { label: "Connect Gmail", icon: "📧", desc: "Auto-import bank transaction emails" },
              { label: "Test SMS Parser", icon: "📱", desc: "Paste a sample SMS to test parsing" },
            ],
          },
          {
            title: "Budget",
            items: [
              { label: "Categories", icon: "📂", desc: "Manage spending categories & budgets" },
              { label: "Budget Split", icon: "📊", desc: "Adjust 40/20/40 ratios" },
            ],
          },
          {
            title: "Goals",
            items: [
              { label: "Emergency Fund", icon: "🚨", desc: "Target: ₹12,00,000" },
              { label: "Investment Goals", icon: "📈", desc: "FIRE portfolio targets" },
            ],
          },
        ].map((section) => (
          <View key={section.title} className="mb-6">
            <Text className="text-xs font-semibold text-gray-400 uppercase mb-2">
              {section.title}
            </Text>
            {section.items.map((item) => (
              <TouchableOpacity
                key={item.label}
                className="flex-row items-center py-3 border-b border-gray-100"
              >
                <Text className="text-xl mr-3">{item.icon}</Text>
                <View className="flex-1">
                  <Text className="text-base text-gray-900">{item.label}</Text>
                  <Text className="text-xs text-gray-500">{item.desc}</Text>
                </View>
                <Text className="text-gray-400">›</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity
          className="bg-red-50 rounded-xl py-3.5 items-center mt-4 mb-8"
          onPress={handleLogout}
        >
          <Text className="text-red-500 font-semibold">Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
