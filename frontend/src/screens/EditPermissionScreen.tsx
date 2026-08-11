import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getPermission, updatePermission } from '../services/permission';

export default function EditPermissionScreen({ navigation, route }: any) {
  const { permissionId } = route.params;
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [type, setType] = useState('vacation');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    loadPermission();
  }, []);

  const loadPermission = async () => {
    try {
      setLoading(true);
      const response = await getPermission(permissionId);
      const data = response.data;
      setType(data.type);
      setStartDate(new Date(data.start_date));
      setEndDate(new Date(data.end_date));
      setReason(data.reason || '');
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la solicitud');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!reason.trim()) {
      Alert.alert('Error', 'El motivo es obligatorio');
      return;
    }
    if (startDate > endDate) {
      Alert.alert('Error', 'La fecha de inicio debe ser anterior a la fecha de fin');
      return;
    }

    setUpdating(true);
    try {
      await updatePermission(permissionId, {
        type,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        reason: reason.trim(),
      });
      Alert.alert('✅ Éxito', 'Solicitud actualizada correctamente');
      navigation.goBack();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Error al actualizar';
      Alert.alert('Error', msg);
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando solicitud...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-[#0F0F1A] text-2xl font-bold">✏️ Editar solicitud</Text>
          <TouchableOpacity
            className="bg-[#0F0F1A] p-2.5 rounded-full"
            onPress={() => navigation.goBack()}
          >
            <Icon name="close" size={24} color="#4db891" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 p-4">
        <View className="bg-[#1A1A2E] rounded-2xl p-4">
          <Text className="text-[#AAAAAA] font-semibold mb-1">Tipo de permiso *</Text>
          <View className="bg-[#2D2D3D] rounded-xl overflow-hidden mb-4">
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

          <Text className="text-[#AAAAAA] font-semibold mb-1">Fecha de inicio *</Text>
          <TouchableOpacity
            className="bg-[#2D2D3D] rounded-xl px-4 py-3 flex-row items-center justify-between mb-4"
            onPress={() => setShowStartPicker(true)}
          >
            <Text className="text-white">{formatDate(startDate)}</Text>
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

          <Text className="text-[#AAAAAA] font-semibold mb-1">Fecha de fin *</Text>
          <TouchableOpacity
            className="bg-[#2D2D3D] rounded-xl px-4 py-3 flex-row items-center justify-between mb-4"
            onPress={() => setShowEndPicker(true)}
          >
            <Text className="text-white">{formatDate(endDate)}</Text>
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

          <Text className="text-[#AAAAAA] font-semibold mb-1">Motivo *</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
            placeholder="Describe el motivo..."
            placeholderTextColor="#666666"
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          className="py-4 rounded-2xl flex-row items-center justify-center mt-4"
          style={{ backgroundColor: '#4db891' }}
          onPress={handleUpdate}
          disabled={updating}
        >
          {updating ? (
            <ActivityIndicator color="#0F0F1A" />
          ) : (
            <>
              <Icon name="save" size={22} color="#0F0F1A" />
              <Text className="text-[#0F0F1A] font-bold text-lg ml-2">
                Actualizar solicitud
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}