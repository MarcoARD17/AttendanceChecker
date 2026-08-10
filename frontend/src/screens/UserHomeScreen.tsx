import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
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

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-[#F5F7FA]">
        <View className="w-12 h-12 border-4 border-[#27E6CE] border-t-transparent rounded-full animate-spin" />
        <Text className="mt-4 text-gray-500">Cargando...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F5F7FA]">
      <View className="bg-[#27E6CE] p-6 pt-12 pb-6">
        <Text className="text-white text-2xl font-bold">¡Hola, {userName}!</Text>
        <Text className="text-white/80 mt-1">Sistema de asistencia biométrica</Text>
      </View>

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        <View className="bg-gradient-to-r from-[#27E6CE] to-[#27E6CE]/80 p-4 rounded-2xl mb-4">
          <Text className="text-white text-center font-medium">
            📱 Escanea tu rostro para registrar tu asistencia
          </Text>
        </View>

        <MenuCard
          icon="qr-code-scanner"
          title="Marcar asistencia"
          description="Registrar entrada o salida"
          onPress={() => navigation.navigate('Attendance')}
          color="#6366F1"
        />

        <MenuCard
          icon="history"
          title="Mi historial"
          description="Ver mis registros de asistencia"
          onPress={() => navigation.navigate('MyHistory')}
          color="#8B5CF6"
        />

        <MenuCard
          icon="beach-access"
          title="Mis vacaciones"
          description="Solicitar y ver permisos"
          onPress={() => navigation.navigate('MyPermissions')}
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