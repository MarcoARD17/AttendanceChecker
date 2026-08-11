// screens/AreaAttendanceHistoryScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getAreaHistory } from '../services/attendance';
import { getAreas, Area } from '../services/area';
import api from '../api/client';

type Period = 'week' | 'month' | 'year';

const formatDateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

export default function AreaAttendanceHistoryScreen({ navigation }: any) {
  const [areas, setAreas] = useState<Area[]>([]);
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);
  const [period, setPeriod] = useState<Period>('month');
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAreas().then((res) => {
      setAreas(res.data);
      if (res.data.length > 0) setSelectedAreaId(res.data[0].id);
    });
  }, []);

  const loadHistory = async () => {
    if (!selectedAreaId) return;
    try {
      setLoading(true);
      const [historyRes, usersRes] = await Promise.all([
        getAreaHistory(selectedAreaId, period),
        api.get('/users/get-all'),
      ]);

      const userMap: Record<number, string> = {};
      usersRes.data.forEach((u: any) => { userMap[u.id] = u.name; });

      setRecords(historyRes.data.map((r: any) => ({
        ...r,
        user_name: userMap[r.user_id] || `Usuario #${r.user_id}`,
      })));
    } catch (error) {
      console.error('Error cargando historial de área:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadHistory(); }, [selectedAreaId, period]));

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-[#0F0F1A] text-2xl font-bold">🏢 Historial por área</Text>
          <TouchableOpacity className="bg-[#0F0F1A] p-2 rounded-full" onPress={() => navigation.goBack()}>
            <Icon name="close" size={24} color="#27E6CE" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 pt-4" style={{ maxHeight: 50 }}>
        {areas.map((area) => (
          <TouchableOpacity
            key={area.id}
            className={`px-4 py-2 rounded-full mr-2 ${selectedAreaId === area.id ? 'bg-[#6366F1]' : 'bg-[#1A1A2E]'}`}
            onPress={() => setSelectedAreaId(area.id)}
          >
            <Text className={`font-semibold ${selectedAreaId === area.id ? 'text-white' : 'text-[#888888]'}`}>
              {area.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View className="flex-row p-4 gap-2">
        {(['week', 'month', 'year'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            className={`flex-1 py-2.5 rounded-full ${period === p ? 'bg-[#27E6CE]' : 'bg-[#1A1A2E]'}`}
            onPress={() => setPeriod(p)}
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
            <Text className="text-[#888888] text-center mt-10">No hay registros para esta área en este periodo.</Text>
          }
          renderItem={({ item }) => (
            <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3">
              <Text className="text-white font-semibold mb-1">{item.user_name}</Text>
              <View className="flex-row items-center justify-between">
                <Text className="text-[#4ade80] text-sm">{formatDateTime(item.check_in)}</Text>
                <Icon name="arrow-forward" size={14} color="#555555" />
                <Text className="text-[#f87171] text-sm">{formatDateTime(item.check_out)}</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}