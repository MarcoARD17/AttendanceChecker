import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getAreas, deleteArea, Area } from '../services/area';

export default function AreaListScreen({ navigation }: any) {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAreas = async () => {
    try {
      setLoading(true);
      const response = await getAreas();
      setAreas(response.data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las áreas.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadAreas(); }, []));

  const handleDelete = (area: Area) => {
    Alert.alert('Eliminar área', `¿Seguro que deseas eliminar "${area.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteArea(area.id);
            setAreas((prev) => prev.filter((a) => a.id !== area.id));
          } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar el área.');
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header con botón Agregar */}
      <View className="bg-[#27E6CE] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">🏢 Áreas</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">Departamentos de la empresa</Text>
          </View>
          <View className="flex-row items-center">

            {/* Botón CERRAR */}
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full"
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Icon name="close" size={24} color="#27E6CE" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
            {/* Botón AGREGAR */}
      <TouchableOpacity
        className="p-5 rounded-2xl m-2 flex-row items-center justify-center"
        onPress={()=>navigation.navigate('AreaForm')}
        activeOpacity={0.8}
      >
        <Text className="text-white text-center font-bold text-lg ml-3">
          Registrar un area
        </Text>
      </TouchableOpacity>
      {/* Lista */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#27E6CE" />
        </View>
      ) : (
        <FlatList
          data={areas}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center mt-20">
              <Icon name="business" size={64} color="#2D2D3D" />
              <Text className="text-[#888888] text-center mt-4 text-base">
                No hay áreas registradas
              </Text>
              <Text className="text-[#666666] text-center mt-1 text-sm">
                Presiona el botón ➕ para agregar una
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3 flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="bg-[#6366F1]/20 p-3 rounded-xl mr-3">
                  <Icon name="business" size={22} color="#6366F1" />
                </View>
                <Text className="text-white font-semibold text-base flex-1" numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
              <View className="flex-row">
                <TouchableOpacity
                  className="bg-[#2D2D3D] p-2 rounded-full mr-2"
                  onPress={() => navigation.navigate('AreaForm', { area: item })}
                  activeOpacity={0.7}
                >
                  <Icon name="edit" size={20} color="#27E6CE" />
                </TouchableOpacity>
                <TouchableOpacity
                  className="bg-[#2D2D3D] p-2 rounded-full"
                  onPress={() => handleDelete(item)}
                  activeOpacity={0.7}
                >
                  <Icon name="delete" size={20} color="#F87171" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}