import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { createSchedule, updateSchedule, Schedule } from '../services/schedule';

const DAYS = [
  { value: '1', label: 'Lun' }, { value: '2', label: 'Mar' }, { value: '3', label: 'Mié' },
  { value: '4', label: 'Jue' }, { value: '5', label: 'Vie' }, { value: '6', label: 'Sáb' },
  { value: '7', label: 'Dom' },
];

// Expresión regular más flexible
const TIME_REGEX = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;

// Función para formatear automáticamente la hora
const formatTimeInput = (text: string): string => {
  // Eliminar espacios y caracteres no numéricos (excepto :)
  let cleaned = text.replace(/[^0-9:]/g, '');
  
  // Si hay más de 2 números antes de los dos puntos, limitar
  if (cleaned.length > 2 && !cleaned.includes(':')) {
    cleaned = cleaned.slice(0, 2) + ':' + cleaned.slice(2);
  }
  
  // Si tiene dos puntos, limitar a 5 caracteres (HH:MM)
  if (cleaned.includes(':')) {
    const parts = cleaned.split(':');
    const hours = parts[0].slice(0, 2);
    const minutes = parts[1] ? parts[1].slice(0, 2) : '';
    cleaned = hours + ':' + minutes;
  }
  
  return cleaned.slice(0, 5);
};

export default function ScheduleFormScreen({ navigation, route }: any) {
  const existingSchedule: Schedule | undefined = route.params?.schedule;
  const isEditing = !!existingSchedule;

  const [selectedDays, setSelectedDays] = useState<string[]>(
    existingSchedule ? existingSchedule.days_of_week.split(',').map((d) => d.trim()) : []
  );
  const [startTime, setStartTime] = useState(
    existingSchedule ? existingSchedule.start_time.slice(0, 5) : ''
  );
  const [endTime, setEndTime] = useState(
    existingSchedule ? existingSchedule.end_time.slice(0, 5) : ''
  );
  const [loading, setLoading] = useState(false);

  const toggleDay = (value: string) => {
    setSelectedDays((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]
    );
  };

  // Función mejorada para validar la hora
  const isValidTime = (time: string): boolean => {
    // Limpiar y validar
    const cleanTime = time.trim();
    if (cleanTime.length !== 5) return false;
    
    // Verificar que tenga el formato HH:MM
    if (!TIME_REGEX.test(cleanTime)) return false;
    
    // Validar que las horas estén en rango
    const [hours, minutes] = cleanTime.split(':').map(Number);
    return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
  };

  const handleSave = async () => {
    // 1. Validar días seleccionados
    if (selectedDays.length === 0) {
      Alert.alert('⚠️ Campo requerido', 'Selecciona al menos un día.');
      return;
    }

    // 2. Limpiar y validar horas
    const cleanStart = startTime.trim();
    const cleanEnd = endTime.trim();

    if (!isValidTime(cleanStart) || !isValidTime(cleanEnd)) {
      Alert.alert(
        '⚠️ Formato inválido',
        'Ingresa las horas en formato HH:MM (ej. 08:00, 17:30).\n\n' +
        'Asegúrate de usar el formato: dos dígitos para hora, dos puntos, dos dígitos para minutos.'
      );
      return;
    }

    // 3. Validar que entrada sea antes que salida
    const [startH, startM] = cleanStart.split(':').map(Number);
    const [endH, endM] = cleanEnd.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (startMinutes >= endMinutes) {
      Alert.alert(
        '⚠️ Horario inválido',
        'La hora de entrada debe ser antes de la hora de salida.\n\n' +
        `Entrada: ${cleanStart} | Salida: ${cleanEnd}`
      );
      return;
    }

    // 4. Preparar payload
    const orderedDays = DAYS.filter((d) => selectedDays.includes(d.value)).map((d) => d.value);
    const payload = {
      days_of_week: orderedDays.join(','),
      start_time: `${cleanStart}:00`,
      end_time: `${cleanEnd}:00`,
    };

    setLoading(true);
    try {
      if (isEditing) {
        await updateSchedule(existingSchedule!.id, payload);
      } else {
        await createSchedule(payload);
      }
      navigation.goBack();
    } catch (error: any) {
      const msg = error.response?.data?.message || 
                  error.response?.data?.error || 
                  'No se pudo guardar el horario.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-[#0F0F1A] text-2xl font-bold">
            {isEditing ? '✏️ Editar horario' : '➕ Nuevo horario'}
          </Text>
          <TouchableOpacity
            className="bg-[#0F0F1A] p-2.5 rounded-full"
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Icon name="close" size={24} color="#27E6CE" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Formulario */}
      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        {/* Selección de días */}
        <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-4">
          <Text className="text-[#AAAAAA] font-semibold mb-3">Días de la semana *</Text>
          <View className="flex-row flex-wrap">
            {DAYS.map((day) => {
              const active = selectedDays.includes(day.value);
              return (
                <TouchableOpacity
                  key={day.value}
                  className={`w-12 h-12 rounded-xl items-center justify-center mr-2 mb-2 ${
                    active ? 'bg-[#27E6CE]' : 'bg-[#2D2D3D]'
                  }`}
                  onPress={() => toggleDay(day.value)}
                  activeOpacity={0.8}
                >
                  <Text className={`font-bold ${active ? 'text-[#0F0F1A]' : 'text-[#AAAAAA]'}`}>
                    {day.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text className="text-[#666666] text-xs mt-2">
            {selectedDays.length} día(s) seleccionado(s)
          </Text>
        </View>

        {/* Horas */}
        <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-4">
          <Text className="text-[#AAAAAA] font-semibold mb-2">Hora de entrada *</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
            placeholder="08:00"
            placeholderTextColor="#666666"
            value={startTime}
            onChangeText={(text) => setStartTime(formatTimeInput(text))}
            keyboardType="default"
            maxLength={5}
            autoCapitalize="none"
          />
          <Text className="text-[#666666] text-xs mt-1">
            Ejemplo: 08:00, 09:30
          </Text>

          <Text className="text-[#AAAAAA] font-semibold mt-4 mb-2">Hora de salida *</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
            placeholder="17:00"
            placeholderTextColor="#666666"
            value={endTime}
            onChangeText={(text) => setEndTime(formatTimeInput(text))}
            keyboardType="default"
            maxLength={5}
            autoCapitalize="none"
          />
          <Text className="text-[#666666] text-xs mt-1">
            Ejemplo: 17:00, 18:30
          </Text>

          {/* Indicador visual de formato válido */}
          <View className="flex-row items-center mt-3">
            <View className={`w-3 h-3 rounded-full mr-2 ${
              startTime.length === 5 && isValidTime(startTime) ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <Text className="text-[#888888] text-xs">
              Formato válido: HH:MM
            </Text>
          </View>
        </View>

        {/* Botón guardar */}
        <TouchableOpacity
          className="bg-[#27E6CE] py-4 rounded-2xl flex-row items-center justify-center mb-6"
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.8}
                    style={{backgroundColor:"#4db891"}}

        >
          {loading ? (
            <ActivityIndicator color="#0F0F1A" />
          ) : (
            <>
              <Icon name="save" size={22} color="#0F0F1A" />
              <Text className="text-[#0F0F1A] font-bold text-lg ml-2">
                {isEditing ? 'Guardar cambios' : 'Crear horario'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}