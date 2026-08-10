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

  const MenuCard = ({ icon, title, description, onPress, color = '#27E6CE' }: any) => (
    <TouchableOpacity
      className="bg-white p-4 rounded-2xl shadow-sm mb-3 flex-row items-center"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View className={`p-3 rounded-full mr-4`} style={{ backgroundColor: `${color}20` }}>
        <Icon name={icon} size={28} color={color} />
      </View>
      <View className="flex-1">
        <Text className="text-lg font-semibold text-[#1A1A2E]">{title}</Text>
        <Text className="text-gray-500 text-sm">{description}</Text>
      </View>
      <Icon name="chevron-right" size={24} color="#D1D5DB" />
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-[#F5F7FA]">
      <View className="bg-[#27E6CE] p-6 pt-12 pb-6">
        <Text className="text-white text-2xl font-bold">Panel Administrador</Text>
        <Text className="text-white/80 mt-1">Control de asistencia biométrica</Text>
      </View>

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        <MenuCard
          icon="people"
          title="Usuarios"
          description="Gestionar empleados y administradores"
          onPress={() => navigation.navigate('UserList')}
          color="#27E6CE"
        />

        <MenuCard
          icon="qr-code-scanner"
          title="Asistencia"
          description="Registrar entrada/salida"
          onPress={() => navigation.navigate('Attendance')}
          color="#6366F1"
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
          icon="business"
          title="Historial por área"
          description="Consultar historial por departamento"
          onPress={() => navigation.navigate('DepartmentHistory')}
          color="#EC4899"
        />

        <MenuCard
          icon="schedule"
          title="Horarios"
          description="Gestionar horarios de trabajo"
          onPress={() => navigation.navigate('ScheduleList')}
          color="#14B8A6"
        />

        <MenuCard
          icon="beach-access"
          title="Vacaciones"
          description="Gestionar permisos y vacaciones"
          onPress={() => navigation.navigate('PermissionList')}
          color="#F472B6"
        />

        <TouchableOpacity
          className="bg-red-500 py-4 rounded-2xl mt-4 mb-8"
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Text className="text-white text-center font-bold text-lg">Cerrar Sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}