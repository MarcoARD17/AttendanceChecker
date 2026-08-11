// screens/UserAttendanceHistoryScreen.tsx
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getUserHistory } from '../services/attendance';

type Period = 'week' | 'month' | 'year';

const formatDateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

export default function UserAttendanceHistoryScreen({ navigation, route }: any) {
  const userId: number = route.params.userId;
  const userName: string = route.params.userName || `Usuario #${userId}`;

  const [period, setPeriod] = useState<Period>('month');
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async (selectedPeriod: Period) => {
    try {
      setLoading(true);
      const response = await getUserHistory(userId, selectedPeriod);
      setRecords(response.data);
    } catch (error) {
      console.error('Error cargando historial:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadHistory(period); }, [period]));

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📊 Historial</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold" numberOfLines={1}>{userName}</Text>
          </View>
          <TouchableOpacity className="bg-[#0F0F1A] p-2 rounded-full" onPress={() => navigation.goBack()}>
            <Icon name="close" size={24} color="#27E6CE" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-row p-4 gap-2">
        {(['week', 'month', 'year'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            className={`flex-1 py-2.5 rounded-full ${period === p ? 'bg-[#27E6CE]' : 'bg-[#1A1A2E]'}`}
            onPress={() => setPeriod(p)}
            activeOpacity={0.7}
          >
            <Text className={`text-center font-semibold text-sm ${period === p ? 'text-[#0F0F1A]' : 'text-[#888888]'}`}>
              {p === 'week' ? 'Semana' : p === 'month' ? 'Mes' : 'Año'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#27E6CE" />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <Text className="text-[#888888] text-center mt-10">No hay registros en este periodo.</Text>
          }
          renderItem={({ item }) => (
            <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Icon name="login" size={16} color="#4ade80" />
                <Text className="text-white text-sm ml-1">{formatDateTime(item.check_in)}</Text>
              </View>
              <Icon name="arrow-forward" size={16} color="#555555" />
              <View className="flex-row items-center">
                <Icon name="logout" size={16} color="#f87171" />
                <Text className="text-white text-sm ml-1">{formatDateTime(item.check_out)}</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}