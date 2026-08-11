// screens/TodayAttendanceScreen.tsx
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getTodayAttendances } from '../services/attendance';
import api from '../api/client';

interface AttendanceRow {
  id: number;
  user_id: number;
  user_name?: string;
  check_in: string | null;
  check_out: string | null;
}

const formatTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '—';

export default function TodayAttendanceScreen({ navigation }: any) {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [attendanceRes, usersRes] = await Promise.all([
        getTodayAttendances(),
        api.get('/users/get-all'),
      ]);

      const userMap: Record<number, string> = {};
      usersRes.data.forEach((u: any) => { userMap[u.id] = u.name; });

      const enriched = attendanceRes.data.map((a: any) => ({
        ...a,
        user_name: userMap[a.user_id] || `Usuario #${a.user_id}`,
      }));

      setRows(enriched);
    } catch (error) {
      console.error('Error cargando asistencias del día:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📅 Asistencias de hoy</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
            </Text>
          </View>
          <TouchableOpacity className="bg-[#0F0F1A] p-2 rounded-full" onPress={() => navigation.goBack()}>
            <Icon name="close" size={24} color="#27E6CE" />
          </TouchableOpacity>
        </View>
      </View>

      {loading && !refreshing ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#27E6CE" />
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#27E6CE" />}
          ListEmptyComponent={
            <View className="items-center justify-center mt-20">
              <Icon name="event-busy" size={64} color="#2D2D3D" />
              <Text className="text-[#888888] text-center mt-4">Aún no hay asistencias registradas hoy.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3 flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="w-10 h-10 rounded-full bg-[#6366F1]/20 items-center justify-center mr-3">
                  <Text className="text-[#6366F1] font-bold">
                    {item.user_name?.charAt(0).toUpperCase() || 'U'}
                  </Text>
                </View>
                <Text className="text-white font-semibold flex-1" numberOfLines={1}>{item.user_name}</Text>
              </View>
              <View className="items-end">
                <View className="flex-row items-center mb-1">
                  <Icon name="login" size={14} color="#4ade80" />
                  <Text className="text-[#4ade80] text-sm ml-1">{formatTime(item.check_in)}</Text>
                </View>
                <View className="flex-row items-center">
                  <Icon name="logout" size={14} color={item.check_out ? '#f87171' : '#555555'} />
                  <Text className={`text-sm ml-1 ${item.check_out ? 'text-[#f87171]' : 'text-[#555555]'}`}>
                    {formatTime(item.check_out)}
                  </Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}