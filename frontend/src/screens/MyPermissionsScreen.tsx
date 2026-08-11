import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getUserPermissions, Permission } from '../services/permission';
import { getCurrentUser } from '../services/auth';

export default function MyPermissionsScreen({ navigation }: any) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const userData = await getCurrentUser();
      setUserId(userData.id);
      
      const response = await getUserPermissions(userData.id);
      setPermissions(response.data);
    } catch (error) {
      console.error('Error loading permissions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const getStatusColor = (status: string) => {
    const colors = {
      pending: '#f59e0b',
      approved: '#4ade80',
      rejected: '#f87171',
    };
    return colors[status as keyof typeof colors] || '#888888';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: '⏳ Pendiente',
      approved: '✅ Aprobado',
      rejected: '❌ Rechazado',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getTypeLabel = (type: string) => {
    const types = {
      vacation: '🏖️ Vacaciones',
      sick_leave: '🤒 Incapacidad',
      personal: '👤 Personal',
      other: '📋 Otro',
    };
    return types[type as keyof typeof types] || type;
  };

  const renderItem = ({ item }: { item: Permission }) => (
    
    <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3">
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-white font-semibold text-base">
              {getTypeLabel(item.type)}
            </Text>
            <View
              className="ml-2 px-2 py-0.5 rounded-full"
              style={{ backgroundColor: getStatusColor(item.status) + '30' }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: getStatusColor(item.status) }}
              >
                {getStatusLabel(item.status)}
              </Text>
            </View>
          </View>
          <Text className="text-[#888888] text-sm mt-1">
            📅 {item.start_date} → {item.end_date}
          </Text>
          {item.reason && (
            <Text className="text-[#666666] text-sm mt-1" numberOfLines={2}>
              📝 {item.reason}
            </Text>
          )}
          {item.status === 'rejected' && (
            <Text className="text-red-400 text-xs mt-1">
              ❌ Solicitud rechazada
            </Text>
          )}
          {item.status === 'approved' && (
            <Text className="text-green-400 text-xs mt-1">
              ✅ Solicitud aprobada
            </Text>
          )}
        </View>
        <Icon
          name={
            item.status === 'approved' ? 'check-circle' :
            item.status === 'rejected' ? 'cancel' : 'pending'
          }
          size={24}
          color={getStatusColor(item.status)}
        />

{item.status === 'pending' && (
  <View className="flex-row mt-3 gap-2">
    <TouchableOpacity
      className="flex-1 py-2 rounded-xl bg-[#4db891]/20 flex-row items-center justify-center"
      onPress={() => navigation.navigate('EditPermission', { permissionId: item.id })}
    >
      <Icon name="edit" size={18} color="#4db891" />
      <Text className="text-[#4db891] font-semibold ml-1">Editar</Text>
    </TouchableOpacity>
    <TouchableOpacity
      className="flex-1 py-2 rounded-xl bg-red-500/20 flex-row items-center justify-center"
      //onPress={() => handleDelete(item.id)}
    >
      <Icon name="delete" size={18} color="#f87171" />
      <Text className="text-red-400 font-semibold ml-1">Cancelar</Text>
    </TouchableOpacity>
  </View>
)}
      </View>

      
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando tus solicitudes...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📋 Mis Permisos</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {permissions.length} solicitudes
            </Text>
          </View>
          <View className="flex-row items-center">
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full mr-2"
              onPress={() => navigation.navigate('RequestPermission')}
              activeOpacity={0.8}
            >
              <Icon name="add" size={24} color="#4db891" />
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full"
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Icon name="close" size={24} color="#4db891" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Lista */}
      <FlatList
        data={permissions}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#4db891" />
        }
        ListEmptyComponent={
          <View className="items-center justify-center mt-20">
            <Icon name="event-note" size={64} color="#2D2D3D" />
            <Text className="text-[#888888] text-center mt-4 text-base">
              No tienes solicitudes
            </Text>
            <Text className="text-[#666666] text-center mt-1 text-sm">
              Presiona el botón ➕ para solicitar un permiso
            </Text>
          </View>


        }
        renderItem={renderItem}
      />
    </View>
  );
}