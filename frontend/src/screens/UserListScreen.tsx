import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getUsers, changeUserStatus ,deleteUser, User } from '../services/user';

export default function UserListScreen({ navigation }: any) {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'employee'>('all');

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers(); // 🔥 Ahora getUsers devuelve directamente el array
      
      // Asegurar que data sea un array
      const usersArray = Array.isArray(data) ? data : [];
      
      setUsers(usersArray);
      setFilteredUsers(usersArray);
    } catch (error: any) {
      console.error('❌ Error cargando usuarios:', error);
      Alert.alert('Error', error.message || 'No se pudieron cargar los usuarios.');
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadUsers(); }, []));

  const filterUsers = (text: string, role: 'all' | 'admin' | 'employee') => {
    setSearchText(text);
    setFilterRole(role);
    
    let filtered = users;
    
    if (role !== 'all') {
      filtered = filtered.filter((u) => u.role === role);
    }
    
    if (text.trim()) {
      const lower = text.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          (u.name?.toLowerCase() || '').includes(lower) ||
          (u.email?.toLowerCase() || '').includes(lower)
      );
    }
    
    setFilteredUsers(filtered);
  };

 //import { getUsers, changeUserStatus, User } from '../services/user'; // 👈 cambiar import

// ...

const handleToggleStatus = (user: User) => {
  const isActive = user.state === 'active';
  const newState = isActive ? 'inactive' : 'active';
  const actionLabel = isActive ? 'desactivar' : 'activar';

  Alert.alert(
    `¿${actionLabel.charAt(0).toUpperCase() + actionLabel.slice(1)} usuario?`,
    isActive
      ? `"${user.name}" ya no podrá registrar asistencia, pero su historial se conserva.`
      : `"${user.name}" podrá volver a registrar asistencia normalmente.`,
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: actionLabel.charAt(0).toUpperCase() + actionLabel.slice(1),
        style: isActive ? 'destructive' : 'default',
        onPress: async () => {
          try {
            await changeUserStatus(user.id, newState);
            await loadUsers();
            Alert.alert('✅ Éxito', `Usuario ${isActive ? 'desactivado' : 'activado'} correctamente`);
          } catch (error) {
            Alert.alert('Error', 'No se pudo actualizar el estado del usuario.');
          }
        },
      },
    ]
  );
};

  const getStatusColor = (state: string) => {
    return state === 'active' ? '#4ade80' : '#f87171';
  };

  const getStatusLabel = (state: string) => {
    return state === 'active' ? 'Activo' : 'Inactivo';
  };

  const getRoleColor = (role: string) => {
    return role === 'admin' ? '#a78bfa' : '#60a5fa';
  };

  const getRoleLabel = (role: string) => {
    return role === 'admin' ? 'Admin' : 'Empleado';
  };

  // 🔥 Verificación de seguridad para renderItem
  const renderItem = ({ item }: { item: User }) => {
    // Si item es undefined o null, no renderizar
    if (!item) return null;
    
    return (
      <TouchableOpacity
        className="bg-[#1A1A2E] rounded-2xl p-4 mb-3"
        onPress={() => navigation.navigate('UserDetail', { userId: item.id })}
        activeOpacity={0.7}
      >


        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-[#4db891]/20 items-center justify-center mr-3">
                <Text className="text-[#4db891] font-bold text-lg">
                  {(item.name?.charAt(0) || 'U').toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-semibold text-base" numberOfLines={1}>
                  {item.name || 'Sin nombre'}
                </Text>
                <Text className="text-[#888888] text-sm" numberOfLines={1}>
                  {item.email || 'Sin email'}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity
  className="bg-[#2D2D3D] p-2 rounded-full mr-2"
  onPress={(e) => {
    e.stopPropagation();
    navigation.navigate('UserAttendanceHistory', { userId: item.id, userName: item.name });
  }}
>
  <Icon name="history" size={18} color="#8B5CF6" />
</TouchableOpacity>
          <View className="flex-row items-center">
            <View className="flex-row items-center mr-3">
              <View
                className="w-2 h-2 rounded-full mr-1"
                style={{ backgroundColor: getStatusColor(item.state || 'inactive') }}
              />
              <Text
                className="text-xs"
                style={{ color: getStatusColor(item.state || 'inactive') }}
              >
                {getStatusLabel(item.state || 'inactive')}
              </Text>
            </View>
            <View
              className="px-2 py-1 rounded-full mr-2"
              style={{ backgroundColor: getRoleColor(item.role || 'employee') + '30' }}
            >
              <Text className="text-xs" style={{ color: getRoleColor(item.role || 'employee') }}>
                {getRoleLabel(item.role || 'employee')}
              </Text>
            </View>
            <View className="flex-row items-center">
  <View className="flex-row items-center mr-3">
    {/* ... tu badge de estado existente ... */}
  </View>
  <View
    className="px-2 py-1 rounded-full mr-2"
    style={{ backgroundColor: getRoleColor(item.role || 'employee') + '30' }}
  >
    {/* ... tu badge de rol existente ... */}
  </View>

  {/* 👇 Agregar estos dos botones */}
  <TouchableOpacity
  className="bg-[#2D2D3D] p-2 rounded-full mr-2"
  onPress={(e) => {
    e.stopPropagation();
    navigation.navigate('UserEdit', { userId: item.id });
  }}
>
  <Icon name="edit" size={18} color="#4db891" />
</TouchableOpacity>

<TouchableOpacity
  className="bg-[#2D2D3D] p-2 rounded-full mr-2"
  onPress={(e) => {
    e.stopPropagation();
    handleToggleStatus(item);
  }}
>
  <Icon
    name={item.state === 'active' ? 'block' : 'check-circle'}
    size={18}
    color={item.state === 'active' ? '#f87171' : '#4ade80'}
  />
</TouchableOpacity>
  <Icon name="chevron-right" size={20} color="#4db891" />
</View>
            <Icon name="chevron-right" size={20} color="#4db891" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 bg-[#0F0F1A] items-center justify-center">
        <ActivityIndicator size="large" color="#4db891" />
        <Text className="text-[#888888] mt-4">Cargando usuarios...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F0F1A]">
      {/* Header */}
      <View className="bg-[#4db891] p-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-[#0F0F1A] text-2xl font-bold">👥 Usuarios</Text>
            <Text className="text-[#0F0F1A]/80 mt-1 font-semibold">
              {filteredUsers?.length || 0} usuarios registrados
            </Text>
          </View>
          <View className="flex-row items-center">
            <TouchableOpacity
              className="bg-[#0F0F1A] p-2.5 rounded-full mr-2"
              onPress={() => navigation.navigate('RegisterUser')}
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

      {/* Filtros */}
      <View className="p-4">
        <View className="flex-row items-center bg-[#1A1A2E] rounded-xl px-3 mb-3">
          <Icon name="search" size={20} color="#666666" />
          <TextInput
            className="flex-1 text-white px-2 py-3"
            placeholder="Buscar por nombre o email..."
            placeholderTextColor="#666666"
            value={searchText}
            onChangeText={(text) => filterUsers(text, filterRole)}
          />
          {searchText ? (
            <TouchableOpacity onPress={() => filterUsers('', filterRole)}>
              <Icon name="close" size={20} color="#666666" />
            </TouchableOpacity>
          ) : null}
        </View>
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
        onPress={()=>navigation.navigate('RegisterUser')}
        activeOpacity={0.8}
      >
        <Text className="text-white text-center font-bx`old text-lg ml-3">
          Registrar Usuario
        </Text>
      </TouchableOpacity>

        {/* Filtros de rol */}
        <View className="flex-row gap-2 mb-3">
          {(['all', 'admin', 'employee'] as const).map((role) => (
            <TouchableOpacity
              key={role}
              className={`px-4 py-2 rounded-full ${
                filterRole === role ? 'bg-[#4db891]' : 'bg-[#1A1A2E]'
              }`}
              onPress={() => filterUsers(searchText, role)}
            >
              <Text
                className={`font-semibold ${
                  filterRole === role ? 'text-[#0F0F1A]' : 'text-[#888888]'
                }`}
              >
                {role === 'all' ? 'Todos' : role === 'admin' ? '👑 Admin' : '👤 Empleados'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Lista */}
      <FlatList
        data={filteredUsers || []}
        keyExtractor={(item, index) => (item?.id?.toString() || index.toString())}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadUsers} tintColor="#4db891" />
        }
        ListEmptyComponent={
          <View className="items-center justify-center mt-20">
            <Icon name="people-outline" size={64} color="#2D2D3D" />
            <Text className="text-[#888888] text-center mt-4 text-base">
              {searchText ? 'No hay usuarios que coincidan' : 'No hay usuarios registrados'}
            </Text>
            <Text className="text-[#666666] text-center mt-1 text-sm">
              {searchText ? 'Prueba con otro término de búsqueda' : 'Presiona el botón ➕ para agregar uno'}
            </Text>
          </View>
        }
        renderItem={renderItem}
      />
    </View>
  );
}