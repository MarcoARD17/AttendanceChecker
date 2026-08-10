import AsyncStorage from '@react-native-async-storage/async-storage';

export const getToken = () => AsyncStorage.getItem('token');
export const getUserId = () => AsyncStorage.getItem('userId');
export const getRole = () => AsyncStorage.getItem('role');