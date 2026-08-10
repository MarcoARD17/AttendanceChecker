import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { createArea, updateArea, Area } from '../services/area';

export default function AreaFormScreen({ navigation, route }: any) {
  const existingArea: Area | undefined = route.params?.area;
  const isEditing = !!existingArea;

  const [name, setName] = useState(existingArea?.name || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('⚠️ Campo requerido', 'Ingresa el nombre del área.');
      return;
    }

    if (name.length > 50) {
      Alert.alert('⚠️ Campo muy largo', 'El nombre no puede tener más de 50 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (isEditing) {
        await updateArea(existingArea!.id, { name: name.trim() });
      } else {
        await createArea({ name: name.trim() });
      }
      navigation.goBack();
    } catch (error: any) {
      const msg = error.response?.data?.message || error.response?.data?.error || 'No se pudo guardar el área.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-[#ebebf1] text-2xl font-bold">
            {isEditing ? '✏️ Editar área' : '➕ Nueva área'}
          </Text>
          <TouchableOpacity
            className="bg-[#0F0F1A] p-2.5 rounded-full"
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Icon name="close" size={24} color="#27E6CE" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Formulario */}
      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-4">
          <Text className="text-[#AAAAAA] font-semibold mb-2">Nombre del área *</Text>
          <TextInput
            className="bg-[#2D2D3D] text-white rounded-xl px-4 py-3 text-base"
            placeholder="Ej. Recursos Humanos, TI, Marketing..."
            placeholderTextColor="#666666"
            value={name}
            onChangeText={setName}
            maxLength={50}
          />
          <Text className="text-[#666666] text-xs mt-1">
            {name.length}/50 caracteres
          </Text>
        </View>

        <TouchableOpacity
          className="py-4 rounded-2xl flex-row items-center justify-center"
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.8}
          style={{backgroundColor:"#4db891"}}
        >
          {loading ? (
            <ActivityIndicator color="#0F0F1A "  />
          ) : (
            <>
              <Icon name="save" size={22} color="#0F0F1A" />
              <Text className="text-[#f1f2f2] font-bold text-lg ml-2 ">
                {isEditing ? 'Guardar cambios' : 'Crear área'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
} 