import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCurrentUser } from '../services/auth';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function UserHomeScreen({ navigation }: any) {
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await getCurrentUser();
      setUserName(userData.name);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('role');
    navigation.replace('Login');
  };

  const MenuCard = ({ icon, title, description, onPress, color = '#4db891', large = false }: any) => (
    <TouchableOpacity
      className={`bg-[#1A1A2E] p-4 rounded-2xl mb-3 flex-row items-center ${
        large ? 'border-2 border-[#4db891]' : ''
      }`}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View className={`p-3 rounded-full mr-4`} style={{ backgroundColor: `${color}20` }}>
        <Icon name={icon} size={large ? 32 : 28} color={color} />
      </View>
      <View className="flex-1">
        <Text className={`text-white font-semibold ${large ? 'text-lg' : 'text-base'}`}>
          {title}
        </Text>
        <Text className="text-[#888888] text-sm">{description}</Text>
      </View>
      <Icon name="chevron-right" size={24} color="#4db891" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-6">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">👋 ¡Hola, {userName}!</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Sistema de asistencia biométrica</Text>
          </View>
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
        {/* Tarjeta destacada: Asistencia */}
        <View className="bg-[#1A1A2E] rounded-2xl p-5 mb-4 border-2 border-[#4db891]">
          <Text className="text-[#888888] text-center text-sm font-medium mb-3">
            📱 Registra tu asistencia con reconocimiento facial
          </Text>
          <TouchableOpacity
            className="py-4 rounded-xl flex-row items-center justify-center"
            style={{ backgroundColor: '#4db891' }}
            onPress={() => navigation.navigate('Attendance')}
            activeOpacity={0.8}
          >
            <Icon name="qr-code-scanner" size={28} color="#0F0F1A" />
            <Text className="text-[#0F0F1A] font-bold text-lg ml-3">
              📸 Marcar Asistencia
            </Text>
          </TouchableOpacity>
        </View>

        {/* Menú de opciones */}


        <MenuCard
          icon="event-note"
          title="Mis solicitudes"
          description="Ver estado de mis permisos"
          onPress={() => navigation.navigate('MyPermissions')}
          color="#F472B6"
        />


<MenuCard
  icon="history"
  title="Mi historial"
  description="Ver mis registros de asistencia"
  onPress={() => navigation.navigate('MyHistory')}
  color="#8B5CF6"
/>

        <MenuCard
          icon="add-circle-outline"
          title="Solicitar permiso"
          description="Vacaciones, incapacidad, personal"
          onPress={() => navigation.navigate('RequestPermission')}
          color="#60A5FA"
        />






        {/* Botón de cerrar sesión */}
        <TouchableOpacity
          className="py-4 rounded-2xl mt-4 mb-8 flex-row items-center justify-center"
          style={{ backgroundColor: '#EF4444' }}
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