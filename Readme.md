# Sistema de Control de Asistencia con Reconocimiento Facial

Aplicación móvil (React Native + Expo) con backend en Flask que permite registrar la
asistencia de empleados mediante reconocimiento facial, además de gestionar usuarios,
áreas, horarios y permisos/vacaciones.

> **Proyecto Final — OPT / PIA**
> Materia: _Programación móvil y Programación para Inteligencia Artificial 
> Profesor: _<José de Jesús Salazar Padilla>_

---

## Tabla de contenido

1. [Stack tecnológico](#stack-tecnológico)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Requisitos previos](#requisitos-previos)
4. [Instalación y ejecución](#instalación-y-ejecución)
5. [Estructura de la base de datos](#estructura-de-la-base-de-datos)
6. [Endpoints de la API](#endpoints-de-la-api)
7. [Módulos de la app](#módulos-de-la-app)
8. [Limitaciones conocidas](#limitaciones-conocidas)
9. [Demo](#demo)

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Backend | Flask (Python) |
| Reconocimiento facial | DeepFace (Facenet512 + RetinaFace) |
| Base de datos | SQLAlchemy (relacional) |
| Autenticación | Flask-JWT-Extended |
| Frontend móvil | React Native + Expo **SDK 51** |
| Estilos | NativeWind (Tailwind CSS para React Native) |
| Cliente HTTP | Axios |
| Pruebas en dispositivo | Expo Go (app correspondiente a SDK 51) |

---

## Estructura del proyecto

```
proyecto_checador/
├── .venv/                     # Entorno virtual de Python (raíz del proyecto)
├── backend_checador/          # Backend Flask
│   ├── app/
│   │   ├── models/             # User, UserFace, Area, Schedule, Attendance, Permission
│   │   ├── controllers/        # Lógica de negocio por módulo
│   │   ├── routes/             # Blueprints de cada módulo
│   │   └── database/            # Configuración de SQLAlchemy
│   ├── core/                   # embeddings.py, face_service.py (lógica de DeepFace)
│   ├── storage/                # Imágenes de rostros y embeddings generados
│   └── run.py                  # Punto de entrada del servidor
└── frontend/                   # App móvil (Expo)
    ├── screens/                 # Pantallas por módulo
    ├── services/                 # Llamadas a la API (axios)
    ├── api/client.ts             # Instancia de axios + interceptor de token
    └── App.tsx
```

> Ajusta los nombres de carpeta anteriores si tu repo usa otros (por ejemplo, si tu
> carpeta del frontend se llama distinto a `frontend/`).

---

## Requisitos previos

- **Python 3.10+** con `pip`
- **Node.js 18+** y `npm`
- **Expo CLI** (se ejecuta con `npx`, no requiere instalación global)
- **Expo Go** instalado en tu celular — debe ser la versión compatible con **Expo SDK 51**
  (si tienes una versión de Expo Go más nueva que no soporta SDK 51, instala la versión
  correspondiente desde [expo.dev/go](https://expo.dev/go?sdkVersion=51))
- Celular y computadora conectados a la **misma red Wi-Fi**, o un túnel (ej. devtunnels)
  configurado en `api/client.ts` para pruebas remotas

---

## Instalación y ejecución

### 1. Backend (Flask)

Desde la carpeta raíz del proyecto:

```bash
# Activar el entorno virtual (Windows)
.venv\Scripts\activate

# Activar el entorno virtual (macOS/Linux)
source .venv/bin/activate
```

Si es la primera vez que corres el proyecto, instala las dependencias:

```bash
cd backend_checador
pip install -r requirements.txt
```

Levantar el servidor:

```bash
cd backend_checador
python run.py
```

El servidor quedará escuchando (por defecto) en `http://localhost:5000`.

> **Nota:** si vas a probar desde un celular físico, usa la IP local de tu máquina o un
> túnel (devtunnels, ngrok, etc.) en vez de `localhost`, y actualiza `API_BASE_URL` en
> `frontend/api/client.ts` con esa URL.

### 2. Frontend (Expo)

En una **terminal nueva** (sin cerrar la del backend):

```bash
cd frontend
npm install
npx expo start -c
```

El flag `-c` limpia la caché de Metro — útil si cambiaste variables de entorno o tuviste
errores raros de bundling anteriormente.

Escanea el QR con la app **Expo Go** desde tu celular (Android: desde la propia app; iOS:
desde la cámara nativa) para abrir la app en tu dispositivo.

---

## Estructura de la base de datos

```mermaid
erDiagram
    AREA ||--o{ USER : "tiene"
    SCHEDULE ||--o{ USER : "asignado a"
    USER ||--o{ USER_FACE : "tiene"
    USER ||--o{ ATTENDANCE : "registra"
    USER ||--o{ PERMISSION : "solicita"

    AREA {
        int id PK
        string name
        datetime created_at
        datetime updated_at
    }

    SCHEDULE {
        int id PK
        string days_of_week
        time start_time
        time end_time
        datetime created_at
        datetime updated_at
    }

    USER {
        int id PK
        string name
        string email
        string password
        string embedding_path
        string role
        string state
        int area_id FK
        int schedule_id FK
        datetime created_at
        datetime updated_at
    }

    USER_FACE {
        int id PK
        int user_id FK
        string image_path
        datetime created_at
    }

    ATTENDANCE {
        int id PK
        int user_id FK
        datetime check_in
        datetime check_out
        datetime created_at
        datetime updated_at
    }

    PERMISSION {
        int id PK
        int user_id FK
        date start_date
        date end_date
        string reason
        string status
        datetime created_at
        datetime updated_at
    }
```

### Notas del modelo

- **`User.embedding_path`** apunta al archivo `.pkl` que contiene el embedding facial
  consolidado del usuario (generado a partir de las imágenes en `UserFace`).
- **`Attendance.check_out = NULL`** indica que el usuario tiene una entrada activa sin
  salida registrada (se usa para validar que no se pueda hacer doble check-in).
- **`Permission.status`** puede ser `pending`, `approved` o `rejected`.
- Un usuario solo puede pertenecer a **un área** y **un horario** a la vez (relación 1:N
  desde `Area`/`Schedule` hacia `User`).

---

## Endpoints de la API

### Usuarios (`/users`)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/users/register` | Crea usuario + captura de rostro(s) + genera embedding |
| POST | `/users/login` | Login, retorna JWT |
| GET | `/users/get-all` | Lista todos los usuarios |
| GET | `/users/get/<id>` | Obtiene un usuario |
| GET | `/users/me` | Usuario autenticado actual (requiere JWT) |
| PUT | `/users/update/<id>` | Edita datos del usuario |
| PATCH | `/users/change/<id>/status` | Activa/desactiva usuario |
| DELETE | `/users/delete/<id>` | Elimina usuario y sus rostros asociados |

### Rostros (`/faces`)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/faces/<user_id>` | Lista rostros de un usuario |
| POST | `/faces/add/<user_id>` | Agrega rostros adicionales |
| DELETE | `/faces/delete/<face_id>` | Elimina un rostro específico |

### Asistencia (`/attendance`)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/attendance/register/check-in` | Registra entrada mediante foto (reconocimiento facial) |
| PUT | `/attendance/register/check-out` | Registra salida mediante foto |
| GET | `/attendance/today` | Asistencias del día actual |
| GET | `/attendance/history/user/<user_id>?period=week\|month\|year` | Historial de un usuario |
| GET | `/attendance/history/area/<area_id>?period=week\|month\|year` | Historial de un área |
| GET | `/attendance/` | Lista todas las asistencias |
| GET | `/attendance/user/<user_id>` | Asistencias de un usuario (sin filtro de periodo) |
| PUT | `/attendance/<id>` | Edita un registro de asistencia |
| DELETE | `/attendance/<id>` | Elimina un registro de asistencia |

### Áreas (`/areas`)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/areas/` | Crea un área |
| GET | `/areas/` | Lista todas las áreas |
| GET | `/areas/<id>` | Obtiene un área |
| PUT | `/areas/<id>` | Edita un área |
| DELETE | `/areas/<id>` | Elimina un área |

### Horarios (`/schedules`)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/schedules/` | Crea un horario |
| GET | `/schedules/` | Lista todos los horarios |
| PUT | `/schedules/<id>` | Edita un horario |
| DELETE | `/schedules/<id>` | Elimina un horario |

### Permisos / Vacaciones (`/permissions`)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/permissions/` | Crea una solicitud de permiso |
| GET | `/permissions/` | Lista todas las solicitudes |
| GET | `/permissions/user/<user_id>` | Historial de permisos de un usuario |
| PUT | `/permissions/<id>` | Edita/aprueba/rechaza un permiso |
| DELETE | `/permissions/<id>` | Elimina un permiso |

---

## Módulos de la app

### Usuarios
- Registro de usuario con captura de rostro desde cámara (administrador)
- Tabla de usuarios con búsqueda y filtro por rol (administrador)
- Edición y eliminación de usuarios (administrador)

### Asistencia
- Toma de asistencia biométrica (check-in / check-out)
- Tabla de asistencias del día (administrador)
- Historial por usuario con filtro de semana / mes / año (administrador)
- Historial por área con filtro de semana / mes / año (administrador)

### Horarios
- Crear, editar y listar horarios (administrador)

### Áreas
- CRUD completo de áreas/departamentos (administrador)

### Permisos y vacaciones
- Solicitud y edición de permisos (usuario)
- Historial propio de permisos (usuario)
- Aprobación / rechazo y eliminación de solicitudes (administrador)

---


---

## Demo

📹 Video de demostración: _<[Video](https://youtu.be/nZ-aUa88lhU)>_

