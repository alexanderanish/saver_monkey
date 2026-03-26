import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { login, register } from "@/api/auth";
import { useAuthStore } from "@/store/authStore";

export default function LoginScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async () => {
    if (!email || !password || (isRegister && !name)) {
      Alert.alert("Missing fields", "Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const result = isRegister
        ? await register(name, email, password)
        : await login(email, password);
      setAuth(result.access_token, result.user);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch (err: any) {
      const msg = err.response?.data?.detail ?? "Something went wrong";
      Alert.alert("Error", msg);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <View className="flex-1 justify-center px-8">
        <Text className="text-5xl text-center mb-2">🐵</Text>
        <Text className="text-3xl font-bold text-center text-gray-900 mb-1">
          Saver Monkey
        </Text>
        <Text className="text-base text-center text-gray-500 mb-10">
          Gamify your finances. Beat your partner.
        </Text>

        {isRegister && (
          <TextInput
            className="border border-gray-300 rounded-xl px-4 py-3.5 mb-3 text-base bg-gray-50"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        )}

        <TextInput
          className="border border-gray-300 rounded-xl px-4 py-3.5 mb-3 text-base bg-gray-50"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          className="border border-gray-300 rounded-xl px-4 py-3.5 mb-6 text-base bg-gray-50"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          className={`rounded-xl py-4 items-center mb-4 ${loading ? "bg-gray-400" : "bg-primary"}`}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text className="text-white font-semibold text-base">
            {loading ? "..." : isRegister ? "Create Account" : "Log In"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
          <Text className="text-center text-primary text-sm">
            {isRegister
              ? "Already have an account? Log in"
              : "New here? Create an account"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
