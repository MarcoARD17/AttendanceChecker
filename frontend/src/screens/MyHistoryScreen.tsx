import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getUserHistory, Attendance } from '../services/attendance';
import { getCurrentUser } from '../services/auth';

export default function MyHistoryScreen({ navigation }: any) {
  const [userId, setUserId] = useState<number | null>(null);
  const [userName, setUserName] = useState('');
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    total: 0,
    check_ins: 0,
    check_outs: 0,
    days: 0,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Obtener usuario actual
      const userData = await getCurrentUser();
      setUserId(userData.id);
      setUserName(userData.name);

      // Obtener historial
      const response = await getUserHistory(userData.id, period);
      const data = response.data;

      setAttendances(data.attendances || []);
      setSummary({
        total: data.summary?.total || 0,
        check_ins: data.summary?.check_ins || 0,
        check_outs: data.summary?.check_outs || 0,
        days: data.summary?.days || 0,
      });
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handlePeriodChange = (newPeriod: 'week' | 'month' | 'year') => {
    setPeriod(newPeriod);
    // Recargar con el nuevo período
    setTimeout(() => loadData(), 100);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const groupByDate = () => {
    const groups: { [key: string]: Attendance[] } = {};
    attendances.forEach((att) => {
      const date = formatDate(att.timestamp);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(att);
    });
    return groups;
  };

  const groupedAttendances = groupByDate();
  const dates = Object.keys(groupedAttendances).sort((a, b) => {
    const [dA, mA, yA] = a.split('/').map(Number);
    const [dB, mB, yB] = b.split('/').map(Number);
    return new Date(yA, mA - 1, dA).getTime() - new Date(yB, mB - 1, dB).getTime();
  });

  const renderDateGroup = ({ item: date }: { item: string }) => {
    const items = groupedAttendances[date];
    const checkIns = items.filter((a) => a.type === 'check-in');
    const checkOuts = items.filter((a) => a.type === 'check-out');

    return (
      <View className="mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-[#4db891] font-bold text-base">{date}</Text>
          <View className="flex-row ml-3 gap-2">
            <Text className="text-green-400 text-xs">
              ✅ {checkIns.length}
            </Text>
            <Text className="text-blue-400 text-xs">
              📤 {checkOuts.length}
            </Text>
          </View>
        </View>

        {items.map((att, idx) => (
          <View
            key={idx}
            className="bg-[#1A1A2E] rounded-xl p-3 mb-2 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
                  att.type === 'check-in' ? 'bg-green-500/20' : 'bg-blue-500/20'
                }`}
              >
                <Icon
                  name={att.type === 'check-in' ? 'login' : 'logout'}
                  size={16}
                  color={att.type === 'check-in' ? '#4ade80' : '#60a5fa'}
                />
              </View>
              <View>
                <Text className="text-white font-semibold text-sm">
                  {att.type === 'check-in' ? '📥 Entrada' : '📤 Salida'}
                </Text>
                <Text className="text-[#888888] text-xs">
                  {formatTime(att.timestamp)}
                </Text>
              </View>
            </View>
            <View
              className={`px-2 py-0.5 rounded-full ${
                att.verified ? 'bg-green-500/20' : 'bg-yellow-500/20'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  att.verified ? 'text-green-400' : 'text-yellow-400'
                }`}
              >
                {att.verified ? '✅ Verificado' : '⏳ Pendiente'}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando tu historial...</Text>
      </View>
    );
  }

  const currentDate = new Date().toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📊 Mi Historial</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {userName || 'Usuario'}
            </Text>
          </View>
          <TouchableOpacity
            className="bg-[#0F0F1A] p-2.5 rounded-full"
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Icon name="close" size={24} color="#4db891" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filtros de período */}
      <View className="p-4">
        <View className="flex-row gap-2">
          {(['week', 'month', 'year'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              className={`flex-1 py-2.5 rounded-full ${
                period === p ? 'bg-[#4db891]' : 'bg-[#1A1A2E]'
              }`}
              onPress={() => handlePeriodChange(p)}
              activeOpacity={0.7}
            >
              <Text
                className={`text-center font-semibold text-sm ${
                  period === p ? 'text-[#0F0F1A]' : 'text-[#888888]'
                }`}
              >
                {p === 'week' ? '📅 Semana' : p === 'month' ? '📆 Mes' : '📅 Año'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Resumen */}
      <ScrollView horizontal className="px-4 pb-2" showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-3">
          <View className="bg-[#1A1A2E] rounded-2xl px-4 py-2 min-w-[70px] items-center">
            <Text className="text-[#888888] text-xs">Total</Text>
            <Text className="text-white text-xl font-bold">{summary.total}</Text>
          </View>
          <View className="bg-[#1A1A2E] rounded-2xl px-4 py-2 min-w-[70px] items-center border border-green-500/30">
            <Text className="text-[#4ade80] text-xs">Entradas</Text>
            <Text className="text-green-400 text-xl font-bold">{summary.check_ins}</Text>
          </View>
          <View className="bg-[#1A1A2E] rounded-2xl px-4 py-2 min-w-[70px] items-center border border-blue-500/30">
            <Text className="text-[#60a5fa] text-xs">Salidas</Text>
            <Text className="text-blue-400 text-xl font-bold">{summary.check_outs}</Text>
          </View>
          <View className="bg-[#1A1A2E] rounded-2xl px-4 py-2 min-w-[70px] items-center border border-yellow-500/30">
            <Text className="text-[#f59e0b] text-xs">Días</Text>
            <Text className="text-yellow-400 text-xl font-bold">{summary.days}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Lista de asistencias agrupadas por fecha */}
      <FlatList
        data={dates}
        keyExtractor={(item) => item}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor="#4db891"
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center mt-20">
            <Icon name="history" size={64} color="#2D2D3D" />
            <Text className="text-[#888888] text-center mt-4 text-base">
              No tienes registros en este período
            </Text>
            <Text className="text-[#666666] text-center mt-1 text-sm">
              Marca tu asistencia para empezar a ver tu historial
            </Text>
          </View>
        }
        renderItem={renderDateGroup}
      />
    </View>
  );
}