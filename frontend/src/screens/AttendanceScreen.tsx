// Versión con botón de cámara flotante y diseño más limpio
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { checkIn, checkOut } from '../services/attendance';

const { width } = Dimensions.get('window');

type AttendanceMode = 'check-in' | 'check-out';

export default function AttendanceScreen({ navigation }: any) {
  const [mode, setMode] = useState<AttendanceMode>('check-in');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    user?: string;
    time?: string;
  } | null>(null);

  // Abrir cámara directamente
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a la cámara para tomar tu foto');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0]);
      setResult(null);
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a la galería');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0]);
      setResult(null);
    }
  };

// src/screens/AttendanceScreen.tsx - Versión con diagnóstico

const handleRegister = async () => {
  if (!image) {
    Alert.alert('⚠️ Error', 'Por favor toma una foto primero');
    return;
  }

  setLoading(true);
  setResult(null);

  try {
    // 🔍 DIAGNÓSTICO 1: Verificar que la imagen existe
    console.log('📸 URI de la imagen:', image.uri);
    console.log('📸 Tamaño de la imagen:', image.fileSize || 'desconocido');

    const formData = new FormData();
    const uri = image.uri;
    const filename = uri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    // 🔍 DIAGNÓSTICO 2: Verificar el FormData
    console.log('📤 Enviando FormData:', {
      uri: uri,
      name: filename,
      type: type
    });

    // @ts-ignore - FormData en React Native
    formData.append('image', {
      uri: uri,
      name: filename,
      type: type,
    });

    // 🔍 DIAGNÓSTICO 3: Probar la conexión primero
    try {
      const testResponse = await fetch('https://gv30rqlp-5000.usw3.devtunnels.ms/');
      console.log('🌐 Servidor accesible:', testResponse.status);
    } catch (fetchError) {
      console.error('❌ No se puede conectar al servidor:', fetchError);
      throw new Error('No se puede conectar al servidor. Verifica que el backend esté corriendo.');
    }

    // 🔍 DIAGNÓSTICO 4: Enviar la solicitud
    console.log('📤 Enviando solicitud al endpoint...');
    let response;
    if (mode === 'check-in') {
      console.log('📍 Endpoint: /attendance/register/check-in');
      response = await checkIn(formData);
    } else {
      console.log('📍 Endpoint: /attendance/register/check-out');
      response = await checkOut(formData);
    }

    console.log('✅ Respuesta recibida:', response.data);
    console.log('✅ Status:', response.status);

    setResult({
      success: true,
      message: response.data.message || '✅ Asistencia registrada correctamente',
      user: response.data.user_name || response.data.user?.name || 'Usuario',
      time: response.data.time || new Date().toLocaleTimeString(),
    });

    setTimeout(() => {
      setImage(null);
    }, 3000);

  } catch (error: any) {
    // 🔍 DIAGNÓSTICO COMPLETO DEL ERROR
    console.error('❌ ERROR COMPLETO:');
    console.error('❌ Mensaje:', error.message);
    console.error('❌ Código:', error.code);
    console.error('❌ Respuesta del servidor:', error.response?.data);
    console.error('❌ Status:', error.response?.status);
    console.error('❌ Headers:', error.response?.headers);
    console.error('❌ Config:', error.config);
    
    let errorMessage = 'Error al registrar asistencia';
    
    if (error.response?.data) {
      // Intentar extraer el mensaje de error del backend
      if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else {
        errorMessage = error.response.data.error || 
                       error.response.data.message || 
                       error.response.data.msg ||
                       JSON.stringify(error.response.data);
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Si es error de conexión
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      errorMessage = 'No se puede conectar al servidor. Verifica que el backend esté corriendo.';
    }
    
    setResult({
      success: false,
      message: `❌ ${errorMessage}`,
    });
    
    Alert.alert(
      'Error', 
      `No se pudo registrar la asistencia:\n\n${errorMessage}`,
      [{ text: 'Entendido' }]
    );
  } finally {
    setLoading(false);
  }
};

  const resetAll = () => {
    setImage(null);
    setResult(null);
    setMode('check-in');
  };

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📸 Asistencia</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Registro biométrico</Text>
          </View>
          <TouchableOpacity
            className="bg-[#0F0F1A] p-2 rounded-full"
            onPress={() => navigation.goBack()}
          >
            <Icon name="close" size={24} color="#27E6CE" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Selector de modo */}
          <View className="flex-row bg-[#1A1A2E] rounded-2xl p-1 shadow-lg mb-4">
            <TouchableOpacity
              className={`flex-1 py-4 rounded-xl ${
                mode === 'check-in' ? 'bg-[#27E6CE]' : 'bg-transparent'
              }`}
              onPress={() => {
                setMode('check-in');
                setImage(null);
                setResult(null);
              }}
            >
              <Text
                className={`text-center font-bold text-base ${
                  mode === 'check-in' ? 'text-[#0F0F1A]' : 'text-white'
                }`}
              >
                📥 ENTRADA
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 py-4 rounded-xl ${
                mode === 'check-out' ? 'bg-[#27E6CE]' : 'bg-transparent'
              }`}
              onPress={() => {
                setMode('check-out');
                setImage(null);
                setResult(null);
              }}
            >
              <Text
                className={`text-center font-bold text-base ${
                  mode === 'check-out' ? 'text-[#0F0F1A]' : 'text-white'
                }`}
              >
                📤 SALIDA
              </Text>
            </TouchableOpacity>
          </View>

          {/* Vista previa de la imagen */}
          {image ? (
            <View className="bg-[#1A1A2E] rounded-2xl p-4 shadow-lg mb-4">
              <Image 
                source={{ uri: image.uri }} 
                className="w-full h-72 rounded-xl"
                resizeMode="cover"
              />
              <TouchableOpacity
                className="mt-3 bg-red-600 py-3 rounded-xl"
                onPress={() => setImage(null)}
              >
                <Text className="text-white font-bold text-center">🗑️ Quitar foto</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* BOTÓN DE CÁMARA - TAMAÑO GIGANTE Y LLAMATIVO */
            <View className="bg-[#1A1A2E] rounded-2xl p-6 shadow-lg mb-4 items-center">
              <TouchableOpacity
                className="w-full bg-[#6366F1] rounded-3xl items-center justify-center"
                style={{
                  height: 220,
                  shadowColor: '#6366F1',
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.6,
                  shadowRadius: 16,
                  elevation: 12,
                }}
                onPress={openCamera}
                activeOpacity={0.8}
              >
                <View className="bg-white/20 rounded-full p-6 mb-2">
                  <Icon name="camera-alt" size={72} color="white" />
                </View>
                <Text className="text-white font-bold text-2xl">📷 TOMAR FOTO</Text>
                <Text className="text-white/70 text-base mt-1">Toca para abrir la cámara</Text>
              </TouchableOpacity>

              {/* Botón de galería - visible pero discreto */}
              <TouchableOpacity
                className="mt-4 bg-[#2D2D3D] py-3 px-6 rounded-xl flex-row items-center"
                onPress={openGallery}
                activeOpacity={0.7}
              >
                <Icon name="photo-library" size={20} color="#AAAAAA" />
                <Text className="text-[#AAAAAA] font-medium ml-2">
                  📁 Seleccionar de galería
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Resultado */}
          {result && (
            <View
              className={`rounded-2xl p-5 mb-4 border-2 ${
                result.success ? 'bg-green-900/50 border-green-500' : 'bg-red-900/50 border-red-500'
              }`}
            >
              <View className="flex-row items-center">
                <Icon
                  name={result.success ? 'check-circle' : 'error'}
                  size={28}
                  color={result.success ? '#4ADE80' : '#F87171'}
                />
                <Text
                  className={`ml-2 font-bold text-lg ${
                    result.success ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {result.success ? '✅ ÉXITO' : '❌ ERROR'}
                </Text>
              </View>
              <Text className="text-white text-base mt-2">{result.message}</Text>
              {result.success && result.user && (
                <Text className="text-gray-300 text-base mt-1">
                  👤 {result.user} — ⏰ {result.time}
                </Text>
              )}
            </View>
          )}

          {/* Botón de registro */}
          <TouchableOpacity
            className={`py-5 rounded-2xl flex-row items-center justify-center ${
              image && !loading ? 'bg-[#27E6CE]' : 'bg-[#2D2D3D]'
            }`}
            style={{
              shadowColor: image && !loading ? '#27E6CE' : 'transparent',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 10,
              elevation: image && !loading ? 8 : 0,
            }}
            onPress={handleRegister}
            disabled={!image || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <>
                <ActivityIndicator color={image ? '#0F0F1A' : '#666666'} />
                <Text className={`font-bold text-lg ml-3 ${image ? 'text-[#0F0F1A]' : 'text-[#666666]'}`}>
                  Registrando...
                </Text>
              </>
            ) : (
              <>
                <Icon 
                  name={mode === 'check-in' ? 'login' : 'logout'} 
                  size={28} 
                  color={image ? '#0F0F1A' : '#666666'} 
                />
                <Text
                  className={`font-bold text-xl ml-3 ${
                    image ? 'text-[#d9d9e0]' : 'text-[#666666]'
                  }`}
                >
                  {mode === 'check-in' ? '✅ REGISTRAR ENTRADA' : '✅ REGISTRAR SALIDA'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Botón de reinicio */}
          <TouchableOpacity
            className="mt-3 py-4 rounded-xl bg-[#2D2D3D]"
            onPress={resetAll}
          >
            <Text className="text-[#AAAAAA] text-center font-bold text-base">🔄 REINICIAR</Text>
          </TouchableOpacity>

          {/* Info adicional */}
          <View className="mt-4 p-4 bg-[#1A1A2E] rounded-xl border border-[#2D2D3D]">
            <Text className="text-[#888888] text-center text-sm">
              💡 Asegúrate de tener buena iluminación y mirar directamente a la cámara
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}