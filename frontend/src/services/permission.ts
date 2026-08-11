import api from '../api/client';

export interface Permission {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  type: 'vacation' | 'sick_leave' | 'personal' | 'other';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at?: string;
  updated_at?: string;
}

export interface PermissionInput {
  user_id: number;
  type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status?: string;
}

// Obtener todos los permisos (admin)
export const getPermissions = async () => {
  try {
    const response = await api.get('/permissions/');
    
    // Obtener todos los usuarios para mapear nombres
    const usersResponse = await api.get('/users/get-all');
    const users = usersResponse.data;
    
    const userMap: Record<number, { name: string; email: string }> = {};
    users.forEach((user: any) => {
      userMap[user.id] = { name: user.name, email: user.email };
    });
    
    const enrichedPermissions = response.data.map((permission: any) => ({
      ...permission,
      user_name: userMap[permission.user_id]?.name || `Usuario #${permission.user_id}`,
      user_email: userMap[permission.user_id]?.email || '',
    }));
    
    return { data: enrichedPermissions };
  } catch (error) {
    throw error;
  }
};

// Obtener permisos de un usuario
export const getUserPermissions = (userId: number) =>
  api.get(`/permissions/user/${userId}`);

// Crear una solicitud de permiso
export const createPermission = (data: PermissionInput) => {
  const payload = {
    ...data,
    status: 'pending',
  };
  return api.post('/permissions/', payload);
};
/* 
// 🔥 ACTUALIZAR ESTADO - Usando PUT como en el backend
export const updatePermissionStatus = (id: number, status: 'approved' | 'rejected') => {
  // Obtenemos el permiso actual para mantener todos los datos
  return api.get(`/permissions/${id}`)
    .then((response) => {
      const currentPermission = response.data;
      // Actualizar solo el estado, mantener el resto igual
      return api.put(`/permissions/${id}`, {
        user_id: currentPermission.user_id,
        type: currentPermission.type,
        start_date: currentPermission.start_date,
        end_date: currentPermission.end_date,
        reason: currentPermission.reason || '',
        status: status,
      });
    });
}; */
// services/permission.ts
export const updatePermissionStatus = (id: number, status: 'approved' | 'rejected') => {
  return api.put(`/permissions/${id}`, { status });
};
// Eliminar un permiso
export const deletePermission = (id: number) =>
  api.delete(`/permissions/${id}`);

// Obtener un permiso por ID (para editar)
export const getPermission = (id: number) =>
  api.get(`/permissions/${id}`);

// Actualizar un permiso completo (para editar)
export const updatePermission = (id: number, data: Partial<PermissionInput>) =>
  api.put(`/permissions/${id}`, data);

