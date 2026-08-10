import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { registerUser } from '../services/user';
import { getAreas, Area } from '../services/area';
import { getSchedules, Schedule } from '../services/schedule';
import CameraCapture from '../components/CameraCapture';

export default function RegisterUserScreen({ navigation }: any) {
  // Estados del formulario
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [areaId, setAreaId] = useState('');
  const [scheduleId, setScheduleId] = useState('');
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [loading, setLoading] = useState(false);

  // Estados para áreas y horarios
  const [areas, setAreas] = useState<Area[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Referencias para los inputs
  const scrollViewRef = useRef<ScrollView>(null);
  const nameInputRef = useRef<TextInput>(null);
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);

  // Cargar áreas y horarios al entrar a la pantalla
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          setLoadingData(true);
          const [areasRes, schedulesRes] = await Promise.all([
            getAreas(),
            getSchedules(),
          ]);
          setAreas(areasRes.data);
          setSchedules(schedulesRes.data);

          if (areasRes.data.length > 0) {
            setAreaId(areasRes.data[0].id.toString());
          }
          if (schedulesRes.data.length > 0) {
            setScheduleId(schedulesRes.data[0].id.toString());
          }
        } catch (error) {
          console.error('Error cargando datos:', error);
          Alert.alert('Error', 'No se pudieron cargar las áreas y horarios');
        } finally {
          setLoadingData(false);
        }
      };
      loadData();
    }, [])
  );

  // === FUNCIONES PARA TOMAR FOTOS DIRECTAMENTE ===
  
  // Tomar foto con la cámara
  const takePhotoWithCamera = async () => {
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
      const newImage = result.assets[0];
      setImages((prev) => [...prev, newImage]);
    }
  };

  // Seleccionar de galería
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a la galería');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 10 - images.length,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImages((prev) => [...prev, ...result.assets]);
    }
  };

  // Eliminar imagen
  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // === REGISTRAR USUARIO ===
  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'El correo electrónico es obligatorio');
      return;
    }
    if (!password.trim() || password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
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
    if (images.length < 5) {
      Alert.alert('Error', 'Se requieren al menos 5 imágenes para el registro facial');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim().toLowerCase());
      formData.append('password', password);
      formData.append('role', role);
      formData.append('area_id', areaId);
      formData.append('schedule_id', scheduleId);

      images.forEach((img, idx) => {
        const uri = img.uri;
        const filename = uri.split('/').pop() || `photo_${idx}.jpg`;
        const type = 'image/jpeg';
        // @ts-ignore - FormData en React Native
        formData.append('image', { uri, name: filename, type });
      });

      await registerUser(formData);
      Alert.alert(
        '✅ Éxito',
        'Usuario registrado correctamente',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      const message = error.response?.data?.error || 
                      error.response?.data?.message ||
                      'Ocurrió un error al registrar';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando datos...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="interactive"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="bg-[#4db891] p-6 pt-12 pb-4">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-[#0F0F1A] text-2xl font-bold">👤 Registrar Usuario</Text>
              <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Complete todos los campos</Text>
            </View>
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full"
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Icon name="close" size={24} color="#4db891" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Formulario */}
        <View className="p-4">
          <View className="bg-[#1A1A2E] rounded-2xl p-4">
            {/* Nombre */}
            <View className="mb-4">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Nombre completo <Text className="text-[#F87171]">*</Text>
              </Text>
              <View collapsable={false}>
                <TextInput
                  ref={nameInputRef}
                  style={{
                    backgroundColor: '#2D2D3D',
                    color: '#FFFFFF',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                  placeholder="Nombre del empleado"
                  placeholderTextColor="#666666"
                  value={name}
                  onChangeText={setName}
                  returnKeyType="next"
                  onSubmitEditing={() => emailInputRef.current?.focus()}
                  blurOnSubmit={false}
                  importantForAutofill="no"
                />
              </View>
            </View>

            {/* Email */}
            <View className="mb-4">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Correo electrónico <Text className="text-[#F87171]">*</Text>
              </Text>
              <View collapsable={false}>
                <TextInput
                  ref={emailInputRef}
                  style={{
                    backgroundColor: '#2D2D3D',
                    color: '#FFFFFF',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                  placeholder="correo@ejemplo.com"
                  placeholderTextColor="#666666"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                  blurOnSubmit={false}
                  importantForAutofill="no"
                />
              </View>
            </View>

            {/* Contraseña */}
            <View className="mb-4">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Contraseña <Text className="text-[#F87171]">*</Text>
              </Text>
              <View collapsable={false}>
                <TextInput
                  ref={passwordInputRef}
                  style={{
                    backgroundColor: '#2D2D3D',
                    color: '#FFFFFF',
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor="#666666"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  returnKeyType="done"
                  blurOnSubmit={true}
                  importantForAutofill="no"
                />
              </View>
            </View>

            {/* Rol */}
            <View className="mb-4">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Rol <Text className="text-[#F87171]">*</Text>
              </Text>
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
            </View>

            {/* Área */}
            <View className="mb-4">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Área <Text className="text-[#F87171]">*</Text>
              </Text>
              <View className="bg-[#2D2D3D] rounded-xl overflow-hidden">
                <Picker
                  selectedValue={areaId}
                  onValueChange={setAreaId}
                  dropdownIconColor="#4db891"
                  style={{ color: '#FFFFFF' }}
                >
                  {areas.length === 0 ? (
                    <Picker.Item label="⚠️ No hay áreas disponibles" value="" />
                  ) : (
                    areas.map((area) => (
                      <Picker.Item
                        key={area.id}
                        label={area.name}
                        value={area.id.toString()}
                      />
                    ))
                  )}
                </Picker>
              </View>
            </View>

            {/* Horario */}
            <View className="mb-4">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Horario <Text className="text-[#F87171]">*</Text>
              </Text>
              <View className="bg-[#2D2D3D] rounded-xl overflow-hidden">
                <Picker
                  selectedValue={scheduleId}
                  onValueChange={setScheduleId}
                  dropdownIconColor="#4db891"
                  style={{ color: '#FFFFFF' }}
                >
                  {schedules.length === 0 ? (
                    <Picker.Item label="⚠️ No hay horarios disponibles" value="" />
                  ) : (
                    schedules.map((schedule) => (
                      <Picker.Item
                        key={schedule.id}
                        label={`${schedule.start_time.slice(0, 5)} - ${schedule.end_time.slice(0, 5)}`}
                        value={schedule.id.toString()}
                      />
                    ))
                  )}
                </Picker>
              </View>
            </View>

            {/* Fotos del rostro con cámara directa */}
            <View className="mb-2">
              <Text className="text-[#AAAAAA] font-semibold mb-1">
                Fotos del rostro (mínimo 5) <Text className="text-[#F87171]">*</Text>
              </Text>
              <View className="mb-2">
                {/* Botones para tomar foto */}
                <View className="flex-row gap-2 mb-3">
                  <TouchableOpacity
                    className="flex-1 bg-[#6366F1] py-3 rounded-xl flex-row items-center justify-center"
                    onPress={takePhotoWithCamera}
                    activeOpacity={0.8}
                    disabled={images.length >= 10}
                  >
                    <Icon name="camera-alt" size={20} color="white" />
                    <Text className="text-white font-bold ml-2">
                      📷 Cámara
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="flex-1 bg-[#8B5CF6] py-3 rounded-xl flex-row items-center justify-center"
                    onPress={pickFromGallery}
                    activeOpacity={0.8}
                    disabled={images.length >= 10}
                  >
                    <Icon name="photo-library" size={20} color="white" />
                    <Text className="text-white font-bold ml-2">
                      🖼️ Galería
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Vista previa de imágenes */}
                {images.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
                    {images.map((img, idx) => (
                      <View key={idx} className="relative mr-3">
                        <Image
                          source={{ uri: img.uri }}
                          className="w-20 h-20 rounded-xl"
                          resizeMode="cover"
                        />
                        <TouchableOpacity
                          className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                          onPress={() => removeImage(idx)}
                        >
                          <Icon name="close" size={14} color="white" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                )}

                <Text className="text-[#666666] text-xs mt-2">
                  {images.length} de 10 imágenes seleccionadas {images.length < 5 && '⚠️ Faltan ' + (5 - images.length)}
                </Text>
              </View>
            </View>
          </View>

          {/* Botón Registrar */}
          <TouchableOpacity
            className="py-4 rounded-2xl flex-row items-center justify-center mt-4"
            style={{ backgroundColor: '#4db891' }}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#0F0F1A" />
            ) : (
              <>
                <Icon name="person-add" size={22} color="#0F0F1A" />
                <Text className="text-[#0F0F1A] font-bold text-lg ml-2">
                  Registrar Usuario
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Botón Cancelar */}
          <TouchableOpacity
            className="bg-[#2D2D3D] py-4 rounded-2xl mt-2"
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text className="text-[#888888] text-center font-bold text-base">
              Cancelar
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}