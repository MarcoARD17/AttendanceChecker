import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Pantallas de autenticación
import LoginScreen from '../screens/LoginScreen';

// Pantallas de admin
import AdminHomeScreen from '../screens/AdminHomeScreen';
import RegisterUserScreen from '../screens/RegisterUserScreen';
import UserListScreen from '../screens/UserListScreen';
import UserDetailScreen from '../screens/UserDetailScreen';

// Pantallas de usuario
import UserHomeScreen from '../screens/UserHomeScreen';

// Pantalla de asistencia (compartida)
import AttendanceScreen from '../screens/AttendanceScreen'; // ← AGREGAR ESTA LÍNEA


import AreaListScreen from '../screens/AreaListScreen';
import AreaFormScreen from '../screens/AreaFormScreen';
import ScheduleListScreen from '../screens/ScheduleListScreen';
import ScheduleFormScreen from '../screens/ScheduleFormScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const [initialRoute, setInitialRoute] = useState('Login');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const role = await AsyncStorage.getItem('role');
      
      if (token && role) {
        if (role === 'admin') {
          setInitialRoute('AdminHome');
        } else {
          setInitialRoute('UserHome');
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return null;
  }

  return (
    <Stack.Navigator 
      initialRouteName={initialRoute}
      screenOptions={{ 
        headerShown: false,
        cardStyle: { backgroundColor: '#fff' }
      }}
    >
      {/* Pantallas de autenticación */}
      <Stack.Screen name="Login" component={LoginScreen} />

      {/* Pantallas de Admin */}
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="RegisterUser" component={RegisterUserScreen} />
      <Stack.Screen name="UserList" component={UserListScreen} />
      <Stack.Screen name="UserDetail" component={UserDetailScreen} />

      {/* Pantallas de Usuario */}
      <Stack.Screen name="UserHome" component={UserHomeScreen} />

      {/* Pantalla de Asistencia (compartida) */}
      <Stack.Screen 
        name="Attendance" 
        component={AttendanceScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen name="AreaList" component={AreaListScreen} />
<Stack.Screen name="AreaForm" component={AreaFormScreen} />
<Stack.Screen name="ScheduleList" component={ScheduleListScreen} />
<Stack.Screen name="ScheduleForm" component={ScheduleFormScreen} />
    </Stack.Navigator>
  );
}