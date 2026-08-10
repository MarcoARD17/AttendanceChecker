import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getSchedules, deleteSchedule, Schedule } from '../services/schedule';

const DAY_LABELS: Record<string, string> = {
  '1': 'Lun', '2': 'Mar', '3': 'Mié', '4': 'Jue', '5': 'Vie', '6': 'Sáb', '7': 'Dom',
};

const formatDays = (daysStr: string) =>
  daysStr.split(',').map((d) => DAY_LABELS[d.trim()] || d.trim()).join(', ');

export default function ScheduleListScreen({ navigation }: any) {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      const response = await getSchedules();
      setSchedules(response.data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los horarios.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadSchedules(); }, []));

  const handleDelete = (schedule: Schedule) => {
    Alert.alert('Eliminar horario', `¿Eliminar el horario de ${formatDays(schedule.days_of_week)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSchedule(schedule.id);
            setSchedules((prev) => prev.filter((s) => s.id !== schedule.id));
          } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar el horario.');
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header con botón Agregar */}
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">🕒 Horarios</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Jornadas laborales</Text>
          </View>
          <View className="flex-row items-center">

            {/* Botón CERRAR */}
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full"
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Icon name="close" size={24} color="#27E6CE" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <TouchableOpacity
        className="p-5 rounded-2xl m-2 flex-row items-center justify-center"
        onPress={()=>navigation.navigate('ScheduleForm')}
        activeOpacity={0.8}
      >
        <Text className="text-white text-center font-bold text-lg ml-3">
          Registrar un Horario
        </Text>
      </TouchableOpacity>
      {/* Lista */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#27E6CE" />
        </View>
      ) : (
        <FlatList
          data={schedules}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center mt-20">
              <Icon name="schedule" size={64} color="#2D2D3D" />
              <Text className="text-[#888888] text-center mt-4 text-base">
                No hay horarios registrados
              </Text>
              <Text className="text-[#666666] text-center mt-1 text-sm">
                Presiona el botón ➕ para agregar uno
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="bg-[#6366F1]/20 p-3 rounded-xl mr-3">
                    <Icon name="schedule" size={22} color="#6366F1" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-semibold text-base">
                      {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
                    </Text>
                    <Text className="text-[#AAAAAA] text-sm mt-1">{formatDays(item.days_of_week)}</Text>
                  </View>
                </View>
                <View className="flex-row">
                  <TouchableOpacity
                    className="bg-[#2D2D3D] p-2 rounded-full mr-2"
                    onPress={() => navigation.navigate('ScheduleForm', { schedule: item })}
                    activeOpacity={0.7}
                  >
                    <Icon name="edit" size={20} color="#27E6CE" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="bg-[#2D2D3D] p-2 rounded-full"
                    onPress={() => handleDelete(item)}
                    activeOpacity={0.7}
                  >
                    <Icon name="delete" size={20} color="#F87171" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}