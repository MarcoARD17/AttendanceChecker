import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getPermissions, updatePermissionStatus, Permission } from '../services/permission';

export default function PermissionListScreen({ navigation }: any) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      const response = await getPermissions();
      setPermissions(response.data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las solicitudes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadPermissions(); }, []));

  // 🔥 Función actualizada para manejar el estado
  const handleStatusUpdate = async (id: number, status: 'approved' | 'rejected', userName: string) => {
    const action = status === 'approved' ? 'aprobar' : 'rechazar';
    
    Alert.alert(
      `¿${action} solicitud?`,
      `¿Seguro que deseas ${action} la solicitud de ${userName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              setUpdatingId(id);
              console.log(`🔵 Enviando PUT a /permissions/${id} con status: ${status}`);
              
              await updatePermissionStatus(id, status);
              
              console.log('✅ Solicitud exitosa');
              await loadPermissions();
              Alert.alert('✅ Éxito', `Solicitud de ${userName} ${action}da correctamente`);
            } catch (error: any) {
              console.error('❌ Error completo:', error);
              console.error('❌ Response:', error.response?.data);
              console.error('❌ Status:', error.response?.status);
              
              const errorMsg = error.response?.data?.message || 
                              error.response?.data?.error ||
                              error.message ||
                              'No se pudo actualizar el estado';
              Alert.alert('Error', errorMsg);
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ]
    );
  };

  // ... resto del código igual ...

  const renderItem = ({ item }: { item: Permission }) => (
    <View className="bg-[#1A1A2E] rounded-2xl p-4 mb-3">
      {/* Cabecera con usuario y estado */}
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-[#4db891]/20 items-center justify-center mr-3">
              <Text className="text-[#4db891] font-bold text-lg">
                {item.user_name?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-white font-semibold text-base" numberOfLines={1}>
                {item.user_name || `Usuario #${item.user_id}`}
              </Text>
              {item.user_email && (
                <Text className="text-[#888888] text-xs" numberOfLines={1}>
                  {item.user_email}
                </Text>
              )}
            </View>
          </View>
        </View>
        <View
          className="px-3 py-1 rounded-full ml-2"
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

      {/* Detalles del permiso */}
      <View className="ml-12">
        <View className="flex-row items-center mb-1">
          <View
            className="w-2 h-2 rounded-full mr-2"
            style={{ backgroundColor: getTypeColor(item.type) }}
          />
          <Text className="text-[#AAAAAA] text-sm font-medium">
            {getTypeLabel(item.type)}
          </Text>
        </View>
        <View className="flex-row items-center mb-1">
          <Icon name="calendar-today" size={14} color="#666666" />
          <Text className="text-[#888888] text-sm ml-2">
            📅 {item.start_date} → {item.end_date}
          </Text>
        </View>
        {item.reason && (
          <View className="flex-row items-start mt-1">
            <Icon name="description" size={14} color="#666666" style={{ marginTop: 2 }} />
            <Text className="text-[#666666] text-sm ml-2 flex-1" numberOfLines={2}>
              {item.reason}
            </Text>
          </View>
        )}
        <View className="mt-2">
          <Text className="text-[#666666] text-xs">
            📆 {(() => {
              const start = new Date(item.start_date);
              const end = new Date(item.end_date);
              const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
              return `${days} día(s) solicitado(s)`;
            })()}
          </Text>
        </View>
      </View>

      {/* 🔥 BOTONES DE ACCIÓN (solo para pendientes) */}
      {item.status === 'pending' && (
        <View className="flex-row mt-4 gap-3 border-t border-[#2D2D3D] pt-3">
          <TouchableOpacity
            className={`flex-1 py-3 rounded-xl bg-green-500/20 flex-row items-center justify-center ${
              updatingId === item.id ? 'opacity-50' : ''
            }`}
            onPress={() => handleStatusUpdate(item.id, 'approved', item.user_name || `Usuario #${item.user_id}`)}
            disabled={updatingId === item.id}
            activeOpacity={0.7}
          >
            {updatingId === item.id ? (
              <ActivityIndicator size="small" color="#4ade80" />
            ) : (
              <>
                <Icon name="check-circle" size={20} color="#4ade80" />
                <Text className="text-green-400 font-bold ml-2">Aprobar</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 py-3 rounded-xl bg-red-500/20 flex-row items-center justify-center ${
              updatingId === item.id ? 'opacity-50' : ''
            }`}
            onPress={() => handleStatusUpdate(item.id, 'rejected', item.user_name || `Usuario #${item.user_id}`)}
            disabled={updatingId === item.id}
            activeOpacity={0.7}
          >
            {updatingId === item.id ? (
              <ActivityIndicator size="small" color="#f87171" />
            ) : (
              <>
                <Icon name="cancel" size={20} color="#f87171" />
                <Text className="text-red-400 font-bold ml-2">Rechazar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {item.status !== 'pending' && (
        <View className="mt-2 pt-2 border-t border-[#2D2D3D]">
          <Text className="text-[#666666] text-xs">
            {item.status === 'approved' ? '✅ Aprobado' : '❌ Rechazado'}
            {item.updated_at && ` · ${new Date(item.updated_at).toLocaleDateString('es-MX')}`}
          </Text>
        </View>
      )}
    </View>
  );

  // ... resto del código igual (getStatusColor, getStatusLabel, etc.) ...
  
  // Asegúrate de tener todas las funciones auxiliares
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

  const getTypeColor = (type: string) => {
    const colors = {
      vacation: '#8B5CF6',
      sick_leave: '#F472B6',
      personal: '#60A5FA',
      other: '#F59E0B',
    };
    return colors[type as keyof typeof colors] || '#888888';
  };

  const pendingCount = permissions.filter((p) => p.status === 'pending').length;

  if (loading && !refreshing) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando solicitudes...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">📋 Solicitudes</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {pendingCount > 0 ? `🔔 ${pendingCount} pendiente(s)` : 'Todas las solicitudes'}
            </Text>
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

      <View className="flex-row p-4 gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            className={`flex-1 py-2.5 rounded-full ${
              filter === status ? 'bg-[#4db891]' : 'bg-[#1A1A2E]'
            }`}
            onPress={() => setFilter(status)}
            activeOpacity={0.7}
          >
            <Text
              className={`text-center font-semibold text-sm ${
                filter === status ? 'text-[#0F0F1A]' : 'text-[#888888]'
              }`}
            >
              {status === 'all' 
                ? '📋 Todos' 
                : status === 'pending' 
                  ? `⏳ Pendientes (${permissions.filter(p => p.status === 'pending').length})`
                  : status === 'approved' 
                    ? '✅ Aprobados' 
                    : '❌ Rechazados'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filter === 'all' ? permissions : permissions.filter((p) => p.status === filter)}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadPermissions} tintColor="#4db891" />
        }
        ListEmptyComponent={
          <View className="items-center justify-center mt-20">
            <Icon name="event-note" size={64} color="#2D2D3D" />
            <Text className="text-[#888888] text-center mt-4 text-base">
              {filter === 'all' 
                ? 'No hay solicitudes de permiso' 
                : filter === 'pending' 
                  ? '🎉 No hay solicitudes pendientes' 
                  : filter === 'approved' 
                    ? 'No hay solicitudes aprobadas' 
                    : 'No hay solicitudes rechazadas'}
            </Text>
          </View>
        }
        renderItem={renderItem}
      />
    </View>
  );
}