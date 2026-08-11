import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { createPermission, PermissionInput } from '../services/permission';
import { getCurrentUser } from '../services/auth';

export default function RequestPermissionScreen({ navigation }: any) {
  const [userId, setUserId] = useState<number | null>(null);
  const [type, setType] = useState('vacation');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await getCurrentUser();
      setUserId(userData.id);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la información del usuario');
    }
  };

  const handleSubmit = async () => {
    if (!userId) {
      Alert.alert('Error', 'Usuario no identificado');
      return;
    }

    if (!reason.trim()) {
      Alert.alert('Error', 'Por favor ingresa el motivo de la solicitud');
      return;
    }

    if (startDate > endDate) {
      Alert.alert('Error', 'La fecha de inicio debe ser anterior a la fecha de fin');
      return;
    }

    setLoading(true);
    try {
      const data: PermissionInput = {
        user_id: userId,
        type,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        reason: reason.trim(),
      };

      await createPermission(data);
      Alert.alert(
        '✅ Solicitud enviada',
        'Tu solicitud de permiso ha sido enviada correctamente. Espera la aprobación del administrador.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al enviar la solicitud';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getTypeLabel = (type: string) => {
    const types = {
      vacation: '🏖️ Vacaciones',
      sick_leave: '🤒 Incapacidad',
      personal: '👤 Personal',
      other: '📋 Otro',
    };
    return types[type as keyof typeof types] || type;
  };

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📋 Solicitar Permiso</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Vacaciones, incapacidad, etc.</Text>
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

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        <View className="bg-[#1A1A2E] rounded-2xl p-4">
          {/* Tipo de permiso */}
          <View className="mb-4">
            <Text className="text-[#AAAAAA] font-semibold mb-1">Tipo de permiso *</Text>
            <View className="bg-[#2D2D3D] rounded-xl overflow-hidden">
              <Picker
                selectedValue={type}
                onValueChange={setType}
                dropdownIconColor="#4db891"
                style={{ color: '#FFFFFF' }}
              >
                <Picker.Item label="🏖️ Vacaciones" value="vacation" />
                <Picker.Item label="🤒 Incapacidad" value="sick_leave" />
                <Picker.Item label="👤 Personal" value="personal" />
                <Picker.Item label="📋 Otro" value="other" />
              </Picker>
            </View>
          </View>

          {/* Fecha de inicio */}
          <View className="mb-4">
            <Text className="text-[#AAAAAA] font-semibold mb-1">Fecha de inicio *</Text>
            <TouchableOpacity
              className="bg-[#2D2D3D] rounded-xl px-4 py-3 flex-row items-center justify-between"
              onPress={() => setShowStartPicker(true)}
            >
              <Text className="text-white text-base">{formatDate(startDate)}</Text>
              <Icon name="calendar-today" size={24} color="#4db891" />
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowStartPicker(false);
                  if (selectedDate) setStartDate(selectedDate);
                }}
              />
            )}
          </View>

          {/* Fecha de fin */}
          <View className="mb-4">
            <Text className="text-[#AAAAAA] font-semibold mb-1">Fecha de fin *</Text>
            <TouchableOpacity
              className="bg-[#2D2D3D] rounded-xl px-4 py-3 flex-row items-center justify-between"
              onPress={() => setShowEndPicker(true)}
            >
              <Text className="text-white text-base">{formatDate(endDate)}</Text>
              <Icon name="calendar-today" size={24} color="#4db891" />
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={endDate}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowEndPicker(false);
                  if (selectedDate) setEndDate(selectedDate);
                }}
              />
            )}
          </View>

          {/* Motivo */}
          <View className="mb-2">
            <Text className="text-[#AAAAAA] font-semibold mb-1">Motivo *</Text>
            <TextInput
              className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
              placeholder="Describe el motivo de tu solicitud..."
              placeholderTextColor="#666666"
              value={reason}
              onChangeText={setReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Botones */}
        <TouchableOpacity
          className="py-4 rounded-2xl flex-row items-center justify-center mt-4"
          style={{ backgroundColor: '#4db891' }}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#0F0F1A" />
          ) : (
            <>
              <Icon name="send" size={22} color="#0F0F1A" />
              <Text className="text-[#0F0F1A] font-bold text-lg ml-2">
                Enviar solicitud
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-[#2D2D3D] py-4 rounded-2xl mt-2"
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text className="text-[#888888] text-center font-bold text-base">
            Cancelar
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}