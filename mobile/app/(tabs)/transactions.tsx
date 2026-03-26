import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { formatINR } from "@/utils/formatCurrency";
import api from "@/api/client";
import type { Transaction, ParsedSms } from "@/types";

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [smsText, setSmsText] = useState("");
  const [parsedResults, setParsedResults] = useState<ParsedSms[]>([]);

  // Manual add form
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [txnType, setTxnType] = useState<"expense" | "income">("expense");

  const handleParseSms = async () => {
    if (!smsText.trim()) return;
    try {
      const messages = smsText.split("\n\n").filter((m) => m.trim());
      const { data } = await api.post("/sms/parse", { messages });
      setParsedResults(data.parsed);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      Alert.alert("Parse Error", "Could not parse SMS messages");
    }
  };

  const handleImportParsed = async () => {
    try {
      await api.post("/sms/import", { transactions: parsedResults });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowSmsModal(false);
      setSmsText("");
      setParsedResults([]);
    } catch {
      Alert.alert("Import Error", "Could not import transactions");
    }
  };

  const handleAddManual = async () => {
    if (!amount) return;
    try {
      await api.post("/transactions", {
        amount: Math.round(parseFloat(amount) * 100),
        type: txnType,
        description,
        transaction_date: new Date().toISOString().split("T")[0],
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowAddModal(false);
      setAmount("");
      setDescription("");
    } catch {
      Alert.alert("Error", "Could not add transaction");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Transactions</Text>
      </View>

      {/* Action Buttons */}
      <View className="flex-row gap-2 px-4 mb-4">
        <TouchableOpacity
          className="flex-1 bg-primary rounded-xl py-3 items-center"
          onPress={() => setShowAddModal(true)}
        >
          <Text className="text-white font-semibold">+ Add</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-amber-500 rounded-xl py-3 items-center"
          onPress={() => setShowSmsModal(true)}
        >
          <Text className="text-white font-semibold">📋 Paste SMS</Text>
        </TouchableOpacity>
      </View>

      {/* Transaction List */}
      <ScrollView className="flex-1 px-4">
        {transactions.length === 0 ? (
          <View className="py-16 items-center">
            <Text className="text-4xl mb-3">📭</Text>
            <Text className="text-base text-gray-500 font-medium">No transactions yet</Text>
            <Text className="text-sm text-gray-400 mt-1 text-center">
              Paste a bank SMS or add a transaction manually to get started
            </Text>
          </View>
        ) : (
          transactions.map((txn) => (
            <View key={txn.id} className="flex-row items-center py-3 border-b border-gray-100">
              <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-3">
                <Text>{txn.type === "expense" ? "📤" : "📥"}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-900">
                  {txn.merchant ?? txn.description ?? "Transaction"}
                </Text>
                <Text className="text-xs text-gray-500">{txn.transaction_date}</Text>
              </View>
              <Text className={`font-semibold ${txn.type === "expense" ? "text-red-500" : "text-emerald-600"}`}>
                {txn.type === "expense" ? "-" : "+"}₹{formatINR(txn.amount)}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* SMS Paste Modal */}
      <Modal visible={showSmsModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200">
            <TouchableOpacity onPress={() => { setShowSmsModal(false); setParsedResults([]); setSmsText(""); }}>
              <Text className="text-primary text-base">Cancel</Text>
            </TouchableOpacity>
            <Text className="text-base font-semibold">Paste Bank SMS</Text>
            <View className="w-14" />
          </View>

          <ScrollView className="flex-1 px-4 pt-4">
            <Text className="text-sm text-gray-600 mb-2">
              Copy bank SMS messages from your Messages app and paste below.
              Separate multiple messages with a blank line.
            </Text>
            <TextInput
              className="border border-gray-300 rounded-xl p-4 text-base bg-gray-50 min-h-[150px]"
              placeholder="Paste bank SMS here..."
              value={smsText}
              onChangeText={setSmsText}
              multiline
              textAlignVertical="top"
            />
            <TouchableOpacity
              className="bg-primary rounded-xl py-3 items-center mt-3"
              onPress={handleParseSms}
            >
              <Text className="text-white font-semibold">Parse Messages</Text>
            </TouchableOpacity>

            {parsedResults.length > 0 && (
              <View className="mt-4">
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  Found {parsedResults.length} transaction(s):
                </Text>
                {parsedResults.map((p, i) => (
                  <View key={i} className="bg-emerald-50 rounded-xl p-3 mb-2">
                    <View className="flex-row justify-between">
                      <Text className="text-sm font-medium">
                        {p.merchant ?? "Unknown"}
                      </Text>
                      <Text className={`font-bold ${p.type === "expense" ? "text-red-500" : "text-emerald-600"}`}>
                        {p.type === "expense" ? "-" : "+"}₹{formatINR(p.amount)}
                      </Text>
                    </View>
                    <Text className="text-xs text-gray-500 mt-1">
                      {p.bank} · {p.date}
                    </Text>
                  </View>
                ))}
                <TouchableOpacity
                  className="bg-emerald-600 rounded-xl py-3 items-center mt-2 mb-8"
                  onPress={handleImportParsed}
                >
                  <Text className="text-white font-semibold">
                    Import {parsedResults.length} Transaction(s)
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Manual Add Modal */}
      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text className="text-primary text-base">Cancel</Text>
            </TouchableOpacity>
            <Text className="text-base font-semibold">Add Transaction</Text>
            <TouchableOpacity onPress={handleAddManual}>
              <Text className="text-primary text-base font-semibold">Save</Text>
            </TouchableOpacity>
          </View>

          <View className="px-4 pt-6">
            {/* Type Toggle */}
            <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6">
              {(["expense", "income"] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  className={`flex-1 py-2.5 rounded-lg items-center ${txnType === t ? "bg-white shadow-sm" : ""}`}
                  onPress={() => setTxnType(t)}
                >
                  <Text className={`font-medium ${txnType === t ? "text-gray-900" : "text-gray-500"}`}>
                    {t === "expense" ? "📤 Expense" : "📥 Income"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-sm text-gray-600 mb-1">Amount (₹)</Text>
            <TextInput
              className="border border-gray-300 rounded-xl px-4 py-3.5 text-2xl font-bold mb-4 bg-gray-50"
              placeholder="0"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            <Text className="text-sm text-gray-600 mb-1">Description</Text>
            <TextInput
              className="border border-gray-300 rounded-xl px-4 py-3.5 text-base mb-4 bg-gray-50"
              placeholder="What was this for?"
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
