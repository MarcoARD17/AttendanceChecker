import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function AdminHomeScreen({ navigation }: any) {
  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('role');
    navigation.replace('Login');
  };

  const MenuCard = ({ icon, title, description, onPress, color = '#4db891' }: any) => (
    <TouchableOpacity
      className="bg-[#1A1A2E] p-4 rounded-2xl mb-3 flex-row items-center"
      onPress={onPress}
      activeOpacity={0.7}
      style={{ borderWidth: 0 }}
    >
      <View className={`p-3 rounded-full mr-4`} style={{ backgroundColor: `${color}20` }}>
        <Icon name={icon} size={28} color={color} />
      </View>
      <View className="flex-1">
        <Text className="text-white text-lg font-semibold">{title}</Text>
        <Text className="text-[#888888] text-sm">{description}</Text>
      </View>
      <Icon name="chevron-right" size={24} color="#4db891" />
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header con color #4db891 */}
      <View className="bg-[#4db891] p-6 pt-12 pb-6">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">👑 Panel Admin</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Control de asistencia biométrica</Text>
          </View>
          {/* Botón de cerrar sesión en el header (opcional) */}
          <TouchableOpacity
            className="bg-[#0F0F1A] p-2.5 rounded-full"
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Icon name="logout" size={24} color="#4db891" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        <MenuCard
          icon="people"
          title="Usuarios"
          description="Gestionar empleados y administradores"
          onPress={() => navigation.navigate('UserList')}
          color="#4db891"
        />

        <MenuCard
          icon="qr-code-scanner"
          title="Asistencia"
          description="Registrar entrada/salida"
          onPress={() => navigation.navigate('Attendance')}
          color="#6366F1"
        />

        <MenuCard
          icon="business"
          title="Áreas"
          description="Gestionar departamentos"
          onPress={() => navigation.navigate('AreaList')}
          color="#EC4899"
        />

        <MenuCard
          icon="schedule"
          title="Horarios"
          description="Gestionar jornadas laborales"
          onPress={() => navigation.navigate('ScheduleList')}
          color="#14B8A6"
        />

        <MenuCard
          icon="calendar-today"
          title="Asistencias del día"
          description="Ver registros del día actual"
          onPress={() => navigation.navigate('TodayAttendance')}
          color="#F59E0B"
        />

        <MenuCard
          icon="history"
          title="Historial de usuario"
          description="Consultar historial por empleado"
          onPress={() => navigation.navigate('UserHistory')}
          color="#8B5CF6"
        />

        <MenuCard
          icon="beach-access"
          title="Vacaciones"
          description="Gestionar permisos y vacaciones"
          onPress={() => navigation.navigate('PermissionList')}
          color="#F472B6"
        />

        {/* Botón de cerrar sesión (estilo consistente con la app) */}
        <TouchableOpacity
          className="py-4 rounded-2xl mt-4 mb-8 flex-row items-center justify-center"
          style={{ backgroundColor: '#EF4444' }} // Rojo
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Icon name="logout" size={22} color="white" />
          <Text className="text-white text-center font-bold text-lg ml-2">
            Cerrar Sesión
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}