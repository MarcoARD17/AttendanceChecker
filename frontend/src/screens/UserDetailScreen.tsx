import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { getUser, updateUser } from '../services/user';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function UserDetailScreen({ route, navigation }: any) {
  const { userId } = route.params;
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('employee');
  const [state, setState] = useState('active');
  const [areaId, setAreaId] = useState('1');
  const [scheduleId, setScheduleId] = useState('1');

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setLoading(true);
      const userData = await getUser(userId);
      setName(userData.name);
      setEmail(userData.email);
      setRole(userData.role);
      setState(userData.state);
      setAreaId(userData.area_id?.toString() || '1');
      setScheduleId(userData.schedule_id?.toString() || '1');
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el usuario');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await updateUser(userId, {
        name,
        email,
        role,
        state,
        area_id: parseInt(areaId),
        schedule_id: parseInt(scheduleId),
      });
      Alert.alert('Éxito', 'Usuario actualizado correctamente');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el usuario');
    } finally {
      setUpdating(false);
    }
  };

  const FormField = ({ label, children }: any) => (
    <View className="mb-4">
      <Text className="font-semibold text-[#1A1A2E] mb-1">{label}</Text>
      {children}
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-[#F5F7FA]">
        <View className="w-12 h-12 border-4 border-[#27E6CE] border-t-transparent rounded-full animate-spin" />
        <Text className="mt-4 text-gray-500">Cargando usuario...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-[#F5F7FA]" showsVerticalScrollIndicator={false}>
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <Text className="text-white text-2xl font-bold">Editar Usuario</Text>
        <Text className="text-white/80 mt-1">Actualizar información del empleado</Text>
      </View>

      <View className="p-4">
        <View className="bg-white rounded-2xl p-4 shadow-sm">
          <FormField label="Nombre">
            <TextInput
              className="border border-gray-200 rounded-xl p-3 bg-gray-50 text-gray-800"
              value={name}
              onChangeText={setName}
            />
          </FormField>

          <FormField label="Email">
            <TextInput
              className="border border-gray-200 rounded-xl p-3 bg-gray-50 text-gray-800"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </FormField>

          <FormField label="Rol">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={role} onValueChange={setRole}>
                <Picker.Item label="Empleado" value="employee" />
                <Picker.Item label="Administrador" value="admin" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Estado">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={state} onValueChange={setState}>
                <Picker.Item label="Activo" value="active" />
                <Picker.Item label="Inactivo" value="inactive" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Área">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={areaId} onValueChange={setAreaId}>
                <Picker.Item label="Área 1" value="1" />
                <Picker.Item label="Área 2" value="2" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Horario">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={scheduleId} onValueChange={setScheduleId}>
                <Picker.Item label="Horario 1" value="1" />
                <Picker.Item label="Horario 2" value="2" />
              </Picker>
            </View>
          </FormField>
        </View>

        <TouchableOpacity
          className={`bg-[#27E6CE] py-4 rounded-2xl mt-4 ${updating ? 'opacity-50' : ''}`}
          onPress={handleUpdate}
          disabled={updating}
          activeOpacity={0.7}
        >
          <Text className="text-white text-center font-bold text-lg">
            {updating ? 'Actualizando...' : 'Actualizar Usuario'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-200 py-4 rounded-2xl mt-2"
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text className="text-gray-600 text-center font-bold">Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}