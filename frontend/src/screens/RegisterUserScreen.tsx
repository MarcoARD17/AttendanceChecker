import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { registerUser } from '../services/user';
import CameraCapture from '../components/CameraCapture';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function RegisterUserScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [areaId, setAreaId] = useState('1');
  const [scheduleId, setScheduleId] = useState('1');
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (images.length < 5) {
      Alert.alert('Error', 'Se requieren al menos 5 imágenes para el registro facial');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('role', role);
      formData.append('area_id', areaId);
      formData.append('schedule_id', scheduleId);

      images.forEach((img, idx) => {
        const uri = img.uri;
        const filename = uri.split('/').pop() || `photo_${idx}.jpg`;
        const type = 'image/jpeg';
        formData.append('image', { uri, name: filename, type } as any);
      });

      await registerUser(formData);
      Alert.alert(
        'Éxito', 
        'Usuario registrado correctamente',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      const message = error.response?.data?.error || 'Ocurrió un error al registrar';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  const FormField = ({ label, children }: any) => (
    <View className="mb-4">
      <Text className="font-semibold text-[#1A1A2E] mb-1">{label}</Text>
      {children}
    </View>
  );

  return (
    <ScrollView className="flex-1 bg-[#F5F7FA]" showsVerticalScrollIndicator={false}>
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <Text className="text-white text-2xl font-bold">Registrar Usuario</Text>
        <Text className="text-white/80 mt-1">Complete todos los campos</Text>
      </View>

      <View className="p-4">
        <View className="bg-white rounded-2xl p-4 shadow-sm">
          <FormField label="Nombre completo *">
            <TextInput
              className="border border-gray-200 rounded-xl p-3 bg-gray-50 text-gray-800"
              placeholder="Nombre del empleado"
              value={name}
              onChangeText={setName}
              placeholderTextColor="#9CA3AF"
            />
          </FormField>

          <FormField label="Correo electrónico *">
            <TextInput
              className="border border-gray-200 rounded-xl p-3 bg-gray-50 text-gray-800"
              placeholder="correo@ejemplo.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor="#9CA3AF"
            />
          </FormField>

          <FormField label="Contraseña *">
            <TextInput
              className="border border-gray-200 rounded-xl p-3 bg-gray-50 text-gray-800"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor="#9CA3AF"
            />
          </FormField>

          <FormField label="Rol">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={role} onValueChange={setRole}>
                <Picker.Item label="Empleado" value="employee" />
                <Picker.Item label="Administrador" value="admin" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Área">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={areaId} onValueChange={setAreaId}>
                <Picker.Item label="Área 1" value="1" />
                <Picker.Item label="Área 2" value="2" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Horario">
            <View className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <Picker selectedValue={scheduleId} onValueChange={setScheduleId}>
                <Picker.Item label="Horario 1" value="1" />
                <Picker.Item label="Horario 2" value="2" />
              </Picker>
            </View>
          </FormField>

          <FormField label="Fotos del rostro * (mínimo 5)">
            <CameraCapture onImagesSelected={setImages} maxImages={10} />
            <Text className="text-xs text-gray-500 mt-1">
              {images.length} imágenes seleccionadas
            </Text>
          </FormField>
        </View>

        <TouchableOpacity
          className={`bg-[#27E6CE] py-4 rounded-2xl mt-4 ${loading ? 'opacity-50' : ''}`}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Text className="text-white text-center font-bold text-lg">
            {loading ? 'Registrando...' : 'Registrar Usuario'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-200 py-4 rounded-2xl mt-2"
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text className="text-gray-600 text-center font-bold">Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}