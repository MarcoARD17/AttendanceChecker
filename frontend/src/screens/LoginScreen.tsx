import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, getCurrentUser } from '../services/auth';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const loginData = await login(email, password);
      const token = loginData.access_token;
      await AsyncStorage.setItem('token', token);
      
      const userData = await getCurrentUser();
      const role = userData.role;
      await AsyncStorage.setItem('role', role);
      
      if (role === 'admin') {
        navigation.replace('AdminHome');
      } else {
        navigation.replace('UserHome');
      }
    } catch (error: any) {
      const message = error.response?.data?.msg || 'Error al iniciar sesión';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleFacialAttendance = () => {
    navigation.navigate('Attendance');
  };

  return (
    <View className="flex-1 bg-[#F5F7FA] justify-center p-6">
      {/* Logo */}
      <View className="items-center mb-6">
        <View className="w-24 h-24 bg-[#27E6CE] rounded-full items-center justify-center mb-4">
          <Text className="text-4xl text-white">📸</Text>
        </View>
        <Text className="text-3xl font-bold text-[#1A1A2E]">Checador</Text>
        <Text className="text-gray-500 text-base mt-1">Control de asistencia biométrica</Text>
      </View>



      <TouchableOpacity
        className="bg-gradient-to-r from-[#040669] to-[#8B5CF6] py-5 rounded-2xl mb-4 flex-row items-center justify-center"
        style={{ 
          shadowColor: '#6366A1', 
          shadowOffset: { width: 0, height: 6 }, 
          shadowOpacity: 0.4, 
          shadowRadius: 12,
          elevation: 8 
        }}
        onPress={()=>navigation.navigate('RegisterUser')}
        activeOpacity={0.8}
      >
        <Icon name="face" size={28} color="white" />
        <Text className="text-black text-center font-bold text-lg ml-3">
          Registrar Register user
        </Text>
      </TouchableOpacity>
            {/* Botón principal: Asistencia Facial */}
      <TouchableOpacity
        className="bg-gradient-to-r from-[#040669] to-[#8B5CF6] py-5 rounded-2xl mb-4 flex-row items-center justify-center"
        style={{ 
          shadowColor: '#6366A1', 
          shadowOffset: { width: 0, height: 6 }, 
          shadowOpacity: 0.4, 
          shadowRadius: 12,
          elevation: 8 
        }}
        onPress={()=>navigation.navigate('Attendance')}
        activeOpacity={0.8}
      >
        <Icon name="face" size={28} color="white" />
        <Text className="text-black text-center font-bold text-lg ml-3">
          Registrar asistencia
        </Text>
      </TouchableOpacity>


      {/* Separador con texto */}
      <View className="flex-row items-center my-4">
        <View className="flex-1 h-[1px] bg-gray-300" />
        <Text className="mx-4 text-gray-400 text-sm font-medium">O inicia sesión</Text>
        <View className="flex-1 h-[1px] bg-gray-300" />
      </View>

      {/* Tarjeta de Login */}
      <View className="bg-white rounded-2xl p-6 shadow-lg">
        <Text className="text-gray-700 font-semibold mb-1">Correo electrónico</Text>
        <TextInput
          className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50 text-gray-800"
          placeholder="correo@ejemplo.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholderTextColor="#9CA3AF"
        />

        <Text className="text-gray-700 font-semibold mb-1">Contraseña</Text>
        <TextInput
          className="border border-gray-200 rounded-xl p-4 mb-6 bg-gray-50 text-gray-800"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#9CA3AF"
        />

        <TouchableOpacity
          className={`bg-[#1A1A2E] py-4 rounded-xl ${loading ? 'opacity-50' : ''}`}
          style={{ 
            shadowColor: '#1A1A2E', 
            shadowOffset: { width: 0, height: 4 }, 
            shadowOpacity: 0.3, 
            shadowRadius: 8,
            elevation: 5 
          }}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text className="text-black text-center font-bold text-lg">
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="mt-4" onPress={() => {}}>
          <Text className="text-[#27E6CE] text-center text-sm font-medium">
            ¿Olvidaste tu contraseña?
          </Text>
        </TouchableOpacity>
      </View>

      <Text className="text-center text-gray-400 text-xs mt-8">
        © 2026 Checador Facial. Todos los derechos reservados.
      </Text>
    </View>
  );
}