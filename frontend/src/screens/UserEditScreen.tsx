// screens/UserEditScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getUser, updateUser } from '../services/user';
import { getAreas, Area } from '../services/area';
import { getSchedules, Schedule } from '../services/schedule';

export default function UserEditScreen({ navigation, route }: any) {
  const userId: number = route.params.userId;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'employee'>('employee');
  const [state, setState] = useState<'active' | 'inactive'>('active');
  const [areaId, setAreaId] = useState<number | null>(null);
  const [scheduleId, setScheduleId] = useState<number | null>(null);

  const [areas, setAreas] = useState<Area[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [user, areasRes, schedulesRes] = await Promise.all([
          getUser(userId),
          getAreas(),
          getSchedules(),
        ]);

        setName(user.name);
        setEmail(user.email);
        setRole(user.role);
        setState(user.state);
        setAreaId(user.area_id);
        setScheduleId(user.schedule_id);
        setAreas(areasRes.data);
        setSchedules(schedulesRes.data);
      } catch (error) {
        Alert.alert('Error', 'No se pudo cargar la información del usuario.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [userId]);

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('⚠️ Campos requeridos', 'Nombre y email son obligatorios.');
      return;
    }
    if (!areaId || !scheduleId) {
      Alert.alert('⚠️ Campos requeridos', 'Selecciona un área y un horario.');
      return;
    }

    const payload: any = {
      name: name.trim(),
      email: email.trim(),
      role,
      state,
      area_id: areaId,
      schedule_id: scheduleId,
    };

    if (password.trim()) {
      payload.password = password.trim();
    }

    setSaving(true);
    try {
      await updateUser(userId, payload);
      Alert.alert('✅ Éxito', 'Usuario actualizado correctamente.');
      navigation.goBack();
    } catch (error: any) {
      const msg = error.response?.data?.msg || error.response?.data?.error || 'No se pudo actualizar el usuario.';
      Alert.alert('Error', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-[#0F0F1A] text-2xl font-bold">✏️ Editar usuario</Text>
          <TouchableOpacity className="bg-[#0F0F1A] p-2 rounded-full" onPress={() => navigation.goBack()}>
            <Icon name="close" size={24} color="#4db891" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 p-4">
        <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-4">
          <Text className="text-[#AAAAAA] font-semibold mb-2">Nombre completo</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 mb-4"
            placeholderTextColor="#666666"
            value={name}
            onChangeText={setName}
          />

          <Text className="text-[#AAAAAA] font-semibold mb-2">Email</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 mb-4"
            placeholderTextColor="#666666"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text className="text-[#AAAAAA] font-semibold mb-2">Nueva contraseña (opcional)</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3"
            placeholder="Dejar en blanco para no cambiarla"
            placeholderTextColor="#666666"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-4">
          <Text className="text-[#AAAAAA] font-semibold mb-3">Rol</Text>
          <View className="flex-row gap-2 mb-4">
            {(['employee', 'admin'] as const).map((r) => (
              <TouchableOpacity
                key={r}
                className={`flex-1 py-3 rounded-xl ${role === r ? 'bg-[#4db891]' : 'bg-[#2D2D3D]'}`}
                onPress={() => setRole(r)}
              >
                <Text className={`text-center font-semibold ${role === r ? 'text-[#0F0F1A]' : 'text-[#AAAAAA]'}`}>
                  {r === 'admin' ? '👑 Admin' : '👤 Empleado'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-[#AAAAAA] font-semibold mb-3">Estado</Text>
          <View className="flex-row gap-2">
            {(['active', 'inactive'] as const).map((s) => (
              <TouchableOpacity
                key={s}
                className={`flex-1 py-3 rounded-xl ${state === s ? 'bg-[#4db891]' : 'bg-[#2D2D3D]'}`}
                onPress={() => setState(s)}
              >
                <Text className={`text-center font-semibold ${state === s ? 'text-[#0F0F1A]' : 'text-[#AAAAAA]'}`}>
                  {s === 'active' ? '🟢 Activo' : '🔴 Inactivo'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-4">
          <Text className="text-[#AAAAAA] font-semibold mb-3">Área</Text>
          <View className="flex-row flex-wrap mb-4">
            {areas.map((area) => (
              <TouchableOpacity
                key={area.id}
                className={`px-4 py-2 rounded-full mr-2 mb-2 ${areaId === area.id ? 'bg-[#6366F1]' : 'bg-[#2D2D3D]'}`}
                onPress={() => setAreaId(area.id)}
              >
                <Text className={`font-semibold ${areaId === area.id ? 'text-white' : 'text-[#AAAAAA]'}`}>
                  {area.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-[#AAAAAA] font-semibold mb-3">Horario</Text>
          <View className="flex-row flex-wrap">
            {schedules.map((sch) => (
              <TouchableOpacity
                key={sch.id}
                className={`px-4 py-2 rounded-full mr-2 mb-2 ${scheduleId === sch.id ? 'bg-[#6366F1]' : 'bg-[#2D2D3D]'}`}
                onPress={() => setScheduleId(sch.id)}
              >
                <Text className={`font-semibold ${scheduleId === sch.id ? 'text-white' : 'text-[#AAAAAA]'}`}>
                  {sch.start_time.slice(0, 5)}-{sch.end_time.slice(0, 5)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          className="bg-[#4db891] py-4 rounded-2xl flex-row items-center justify-center mb-6"
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#0F0F1A" />
          ) : (
            <>
              <Icon name="save" size={22} color="#0F0F1A" />
              <Text className="text-[#0F0F1A] font-bold text-lg ml-2">Guardar cambios</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}