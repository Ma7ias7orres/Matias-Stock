# Stock de Equipos Médicos (Node.js + MySQL)

API REST para controlar el stock de equipos médicos.

- Login y registro de usuarios con contraseña hasheada (bcrypt) y JWT.
- Roles: `admin` y `tecnico`.
- CRUD de equipos médicos.
- Puerto: `3009`.

## Requisitos

- Node.js 18+ (recomendado)
- MySQL 8+

## Instalación

```bash
npm install
```

Crea un archivo `.env` en la raíz del proyecto basándote en `.env.example`.

## Modelo de base de datos (SQL sugerido)

```sql
CREATE DATABASE IF NOT EXISTS stock_equipos_medicos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stock_equipos_medicos;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','tecnico') NOT NULL DEFAULT 'tecnico',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE equipos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  marca VARCHAR(100) NOT NULL,
  modelo VARCHAR(100) NOT NULL,
  iae_title VARCHAR(150) NULL,
  worklist_ris VARCHAR(150) NULL,
  descripcion TEXT NULL,
  lugar_ubicado VARCHAR(150) NULL,
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Ejecutar el servidor

```bash
npm run start
# o en desarrollo (si instalas nodemon global o usas npx)
npm run dev
```

El servidor se levantará en `http://localhost:3009`.

## Endpoints principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/equipos` (requiere token)
- `POST /api/equipos` (requiere token)
- `GET /api/equipos/:id` (requiere token)
- `PUT /api/equipos/:id` (requiere token)
- `DELETE /api/equipos/:id` (solo role admin)
