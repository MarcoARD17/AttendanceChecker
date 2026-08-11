import React, { useEffect, useState } from 'react';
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
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getUser, updateUser, User } from '../services/user';
import { getAreas, Area } from '../services/area';
import { getSchedules, Schedule } from '../services/schedule';

export default function UserDetailScreen({ route, navigation }: any) {
  const { userId } = route.params;
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Datos del usuario
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('employee');
  const [state, setState] = useState('active');
  const [areaId, setAreaId] = useState('');
  const [scheduleId, setScheduleId] = useState('');

  // Áreas y horarios
  const [areas, setAreas] = useState<Area[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const loadData = async () => {
    try {
      setLoading(true);
      setLoadingData(true);

      // Cargar usuario, áreas y horarios en paralelo
      const [userRes, areasRes, schedulesRes] = await Promise.all([
        getUser(userId),
        getAreas(),
        getSchedules(),
      ]);

      const userData = userRes.data || userRes;
      setUser(userData);
      setName(userData.name);
      setEmail(userData.email);
      setRole(userData.role);
      setState(userData.state);
      setAreaId(userData.area_id?.toString() || '');
      setScheduleId(userData.schedule_id?.toString() || '');

      setAreas(areasRes.data);
      setSchedules(schedulesRes.data);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la información del usuario');
      navigation.goBack();
    } finally {
      setLoading(false);
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'El correo electrónico es obligatorio');
      return;
    }
    if (!areaId) {
      Alert.alert('Error', 'Selecciona un área');
      return;
    }
    if (!scheduleId) {
      Alert.alert('Error', 'Selecciona un horario');
      return;
    }

    setUpdating(true);
    try {
      await updateUser(userId, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        state,
        area_id: parseInt(areaId),
        schedule_id: parseInt(scheduleId),
      });
      Alert.alert('✅ Éxito', 'Usuario actualizado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      const message = error.response?.data?.message || 'No se pudo actualizar el usuario';
      Alert.alert('Error', message);
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleStatus = async () => {
    const newState = state === 'active' ? 'inactive' : 'active';
    const action = newState === 'active' ? 'activar' : 'desactivar';
    
    Alert.alert(
      `¿${action} usuario?`,
      `¿Seguro que deseas ${action} a "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await updateUser(userId, { state: newState });
              setState(newState);
              Alert.alert('✅ Éxito', `Usuario ${action}do correctamente`);
            } catch (error) {
              Alert.alert('Error', 'No se pudo cambiar el estado');
            }
          },
        },
      ]
    );
  };

  const FormField = ({ label, children, required = true }: any) => (
    <View className="mb-4">
      <Text className="text-[#AAAAAA] font-semibold mb-1">
        {label} {required && <Text className="text-[#F87171]">*</Text>}
      </Text>
      {children}
    </View>
  );

  if (loading || loadingData) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando información...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">✏️ Editar Usuario</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {user?.name}
            </Text>
          </View>
          <View className="flex-row items-center">
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full mr-2"
              onPress={handleToggleStatus}
              activeOpacity={0.8}
            >
              <Icon
                name={state === 'active' ? 'block' : 'check-circle'}
                size={24}
                color={state === 'active' ? '#f87171' : '#4ade80'}
              />
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full"
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Icon name="close" size={24} color="#4db891" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Formulario */}
      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        <View className="bg-[#1A1A2E] rounded-2xl p-4">
          {/* Estado actual */}
          <View className="flex-row items-center bg-[#2D2D3D] rounded-xl p-3 mb-4">
            <View
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: state === 'active' ? '#4ade80' : '#f87171' }}
            />
            <Text className="text-white font-semibold">
              Estado: {state === 'active' ? '🟢 Activo' : '🔴 Inactivo'}
            </Text>
          </View>

          <FormField label="Nombre completo">
            <TextInput
              className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
              value={name}
              onChangeText={setName}
              placeholderTextColor="#666666"
            />
          </FormField>

          <FormField label="Correo electrónico">
            <TextInput
              className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor="#666666"
            />
          </FormField>

          <FormField label="Rol">
            <View className="bg-[#2D2D3D] rounded-xl overflow-hidden">
              <Picker
                selectedValue={role}
                onValueChange={setRole}
                dropdownIconColor="#4db891"
                style={{ color: '#FFFFFF' }}
              >
                <Picker.Item label="👤 Empleado" value="employee" />
                <Picker.Item label="👑 Administrador" value="admin" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Área">
            <View className="bg-[#2D2D3D] rounded-xl overflow-hidden">
              <Picker
                selectedValue={areaId}
                onValueChange={setAreaId}
                dropdownIconColor="#4db891"
                style={{ color: '#FFFFFF' }}
              >
                {areas.map((area) => (
                  <Picker.Item
                    key={area.id}
                    label={area.name}
                    value={area.id.toString()}
                  />
                ))}
              </Picker>
            </View>
          </FormField>

          <FormField label="Horario">
            <View className="bg-[#2D2D3D] rounded-xl overflow-hidden">
              <Picker
                selectedValue={scheduleId}
                onValueChange={setScheduleId}
                dropdownIconColor="#4db891"
                style={{ color: '#FFFFFF' }}
              >
                {schedules.map((schedule) => (
                  <Picker.Item
                    key={schedule.id}
                    label={`${schedule.start_time.slice(0, 5)} - ${schedule.end_time.slice(0, 5)}`}
                    value={schedule.id.toString()}
                  />
                ))}
              </Picker>
            </View>
          </FormField>
        </View>

        {/* Botones */}
        <TouchableOpacity
          className="py-4 rounded-2xl flex-row items-center justify-center mt-4"
          style={{ backgroundColor: '#4db891' }}
          onPress={handleUpdate}
          disabled={updating}
          activeOpacity={0.8}
        >
          {updating ? (
            <ActivityIndicator color="#0F0F1A" />
          ) : (
            <>
              <Icon name="save" size={22} color="#0F0F1A" />
              <Text className="text-[#0F0F1A] font-bold text-lg ml-2">
                Guardar cambios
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