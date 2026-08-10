import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { getUsers, deleteUser } from '../services/user';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function UserListScreen({ navigation }: any) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la lista de usuarios');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      'Confirmar eliminación',
      `¿Estás seguro de eliminar al usuario ${name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUser(id);
              await fetchUsers();
              Alert.alert('Éxito', 'Usuario eliminado correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el usuario');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: any }) => (
    <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-[#1A1A2E]">{item.name}</Text>
          <Text className="text-gray-500 text-sm">{item.email}</Text>
          <View className="flex-row mt-2">
            <View className={`px-3 py-1 rounded-full ${
              item.role === 'admin' ? 'bg-purple-100' : 'bg-blue-100'
            }`}>
              <Text className={`text-xs font-medium ${
                item.role === 'admin' ? 'text-purple-800' : 'text-blue-800'
              }`}>
                {item.role === 'admin' ? 'Administrador' : 'Empleado'}
              </Text>
            </View>
            <View className={`px-3 py-1 rounded-full ml-2 ${
              item.state === 'active' ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <Text className={`text-xs font-medium ${
                item.state === 'active' ? 'text-green-800' : 'text-red-800'
              }`}>
                {item.state === 'active' ? 'Activo' : 'Inactivo'}
              </Text>
            </View>
          </View>
        </View>
        <View className="flex-row">
          <TouchableOpacity
            className="bg-[#27E6CE] p-2 px-4 rounded-xl mr-2"
            onPress={() => navigation.navigate('UserDetail', { userId: item.id })}
          >
            <Text className="text-white font-medium">Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-red-500 p-2 px-4 rounded-xl"
            onPress={() => handleDelete(item.id, item.name)}
          >
            <Text className="text-white font-medium">Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-[#F5F7FA]">
      <View className="bg-[#27E6CE] p-4 pt-12 pb-4 flex-row justify-between items-center">
        <Text className="text-white text-xl font-bold">Usuarios</Text>
        <TouchableOpacity
          className="bg-white py-2 px-4 rounded-xl flex-row items-center"
          onPress={() => navigation.navigate('RegisterUser')}
        >
          <Icon name="add" size={20} color="#27E6CE" />
          <Text className="text-[#27E6CE] font-bold ml-1">Nuevo</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={users}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerClassName="p-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchUsers} />
        }
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center p-8">
            <Text className="text-gray-500">No hay usuarios registrados</Text>
          </View>
        }
      />
    </View>
  );
}