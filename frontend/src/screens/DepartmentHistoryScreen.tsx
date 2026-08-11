import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getDepartmentHistory, Attendance } from '../services/attendance';
import { getAreas, Area } from '../services/area';

interface DepartmentUser {
  id: number;
  name: string;
  email: string;
  attendances: Attendance[];
  summary: {
    total: number;
    check_ins: number;
    check_outs: number;
  };
}

export default function DepartmentHistoryScreen({ navigation }: any) {
  const [areas, setAreas] = useState<Area[]>([]);
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);
  const [users, setUsers] = useState<DepartmentUser[]>([]);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);

  const loadAreas = async () => {
    try {
      const response = await getAreas();
      setAreas(response.data);
      if (response.data.length > 0) {
        setSelectedAreaId(response.data[0].id);
        setSelectedArea(response.data[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las áreas');
    }
  };

  const loadHistory = async (areaId: number, periodType: 'week' | 'month' | 'year') => {
    if (!areaId) return;

    try {
      setLoading(true);
      const response = await getDepartmentHistory(areaId, periodType);
      const data = response.data;

      setUsers(data.users || []);
      const area = areas.find(a => a.id === areaId);
      if (area) {
        setSelectedArea(area);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el historial del área');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const init = async () => {
        await loadAreas();
        if (selectedAreaId) {
          await loadHistory(selectedAreaId, period);
        }
      };
      init();
    }, [])
  );

  const handleAreaChange = (areaId: number) => {
    setSelectedAreaId(areaId);
    loadHistory(areaId, period);
  };

  const handlePeriodChange = (newPeriod: 'week' | 'month' | 'year') => {
    setPeriod(newPeriod);
    if (selectedAreaId) {
      loadHistory(selectedAreaId, newPeriod);
    }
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

  const getTotalSummary = () => {
    let total = 0,
      check_ins = 0,
      check_outs = 0;
    users.forEach((user) => {
      total += user.summary.total;
      check_ins += user.summary.check_ins;
      check_outs += user.summary.check_outs;
    });
    return { total, check_ins, check_outs };
  };

  const summary = getTotalSummary();

  const renderUserItem = ({ item }: { item: DepartmentUser }) => (
    <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3">
      {/* Cabecera del usuario */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-full bg-[#4db891]/20 items-center justify-center mr-3">
            <Text className="text-[#4db891] font-bold text-lg">
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-white font-semibold text-base" numberOfLines={1}>
              {item.name}
            </Text>
            <Text className="text-[#888888] text-xs" numberOfLines={1}>
              {item.email}
            </Text>
          </View>
        </View>
        <View className="flex-row gap-2">
          <View className="px-2 py-0.5 rounded-full bg-green-500/20">
            <Text className="text-green-400 text-xs font-semibold">
              🟢 {item.summary.check_ins}
            </Text>
          </View>
          <View className="px-2 py-0.5 rounded-full bg-blue-500/20">
            <Text className="text-blue-400 text-xs font-semibold">
              🔵 {item.summary.check_outs}
            </Text>
          </View>
          <View className="px-2 py-0.5 rounded-full bg-[#2D2D3D]">
            <Text className="text-[#888888] text-xs font-semibold">
              📊 {item.summary.total}
            </Text>
          </View>
        </View>
      </View>

      {/* Detalle de asistencias */}
      <View className="border-t border-[#2D2D3D] pt-2">
        {item.attendances.length === 0 ? (
          <Text className="text-[#666666] text-xs text-center">Sin registros en este período</Text>
        ) : (
          item.attendances.slice(0, 5).map((att, idx) => (
            <View
              key={idx}
              className="flex-row items-center justify-between py-1.5 border-b border-[#2D2D3D]/50 last:border-0"
            >
              <Text className="text-[#888888] text-xs">{formatDate(att.timestamp)}</Text>
              <View className="flex-row items-center">
                <Icon
                  name={att.type === 'check-in' ? 'login' : 'logout'}
                  size={14}
                  color={att.type === 'check-in' ? '#4ade80' : '#60a5fa'}
                />
                <Text className="text-[#AAAAAA] text-xs ml-1">{formatTime(att.timestamp)}</Text>
                {att.verified && (
                  <Icon name="check-circle" size={12} color="#4ade80" style={{ marginLeft: 4 }} />
                )}
              </View>
            </View>
          ))
        )}
        {item.attendances.length > 5 && (
          <Text className="text-[#666666] text-xs text-center mt-1">
            + {item.attendances.length - 5} registros más
          </Text>
        )}
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando historial del área...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📊 Historial por Área</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {selectedArea?.name || 'Selecciona un área'}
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

      {/* Filtros */}
      <View className="p-4">
        {/* Selector de área */}
        <View className="bg-[#1A1A2E] rounded-xl overflow-hidden mb-3">
          <Picker
            selectedValue={selectedAreaId}
            onValueChange={(value) => handleAreaChange(Number(value))}
            dropdownIconColor="#4db891"
            style={{ color: '#FFFFFF' }}
          >
            {areas.map((area) => (
              <Picker.Item
                key={area.id}
                label={area.name}
                value={area.id}
              />
            ))}
          </Picker>
        </View>

        {/* Selector de período */}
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

      {/* Resumen del área */}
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
          <View className="bg-[#1A1A2E] rounded-2xl px-4 py-2 min-w-[70px] items-center border border-[#4db891]/30">
            <Text className="text-[#4db891] text-xs">Usuarios</Text>
            <Text className="text-[#4db891] text-xl font-bold">{users.length}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Lista de usuarios con sus asistencias */}
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              if (selectedAreaId) {
                setRefreshing(true);
                loadHistory(selectedAreaId, period);
              }
            }}
            tintColor="#4db891"
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center mt-20">
            <Icon name="business" size={64} color="#2D2D3D" />
            <Text className="text-[#888888] text-center mt-4 text-base">
              No hay usuarios en esta área
            </Text>
            <Text className="text-[#666666] text-center mt-1 text-sm">
              Asigna usuarios a esta área para ver su historial
            </Text>
          </View>
        }
        renderItem={renderUserItem}
      />
    </View>
  );
}