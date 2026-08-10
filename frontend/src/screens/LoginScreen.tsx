import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, getCurrentUser } from '../services/auth';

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

  return (
    <View className="flex-1 bg-[#F5F7FA] justify-center p-6">
      {/* Logo o icono */}
      <View className="items-center mb-10">
        <View className="w-24 h-24 bg-[#27E6CE] rounded-full items-center justify-center mb-4">
          <Text className="text-4xl text-white">📸</Text>
        </View>
        <Text className="text-3xl font-bold text-[#1A1A2E]">Checador</Text>
        <Text className="text-gray-500 text-base mt-1">Control de asistencia biométrica</Text>
      </View>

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
          className={`bg-[#27E6CE] py-4 rounded-xl ${loading ? 'opacity-50' : ''}`}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text className="text-white text-center font-bold text-lg">
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="mt-4" onPress={() => {}}>
          <Text className="text-[#27E6CE] text-center text-sm">¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-center text-gray-400 text-xs mt-8">
        © 2026 Checador Facial. Todos los derechos reservados.
      </Text>
    </View>
  );
}