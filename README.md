# ⚽ World Cup Quiniela

Aplicación web de quiniela del Mundial construida con **React + Vite + TypeScript + Supabase**.

## Funcionalidades implementadas

| Módulo | Descripción |
|---|---|
| **Registro** | Campos obligatorios: Nombre, Correo, Celular y Contraseña |
| **Bloqueo automático** | Todo usuario nuevo inicia con `is_authorized: false` |
| **Pantalla de Pago** | Muestra datos de Pago Móvil (Banco Venezuela 0102) y enlace a WhatsApp |
| **Panel Admin** | Vista para autorizar/revocar usuarios y gestionar admins |
| **Protección de rutas** | Redirige según estado: no autenticado → login, no autorizado → pago |

---

## Configuración paso a paso

### 1. Clonar e instalar

```bash
git clone https://github.com/PepeVilla1204/world-cup-quiniela.git
cd world-cup-quiniela
npm install
```

### 2. Variables de entorno

Crea `.env` en la raíz:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

### 3. Ejecutar el schema SQL

En Supabase → SQL Editor, pega y ejecuta el contenido de `supabase/schema.sql`.

### 4. Configurar tu cuenta de administrador

Después de registrarte, ejecuta en el SQL Editor:

```sql
UPDATE public.profiles
SET is_authorized = true, is_admin = true
WHERE email = 'tu@correo.com';
```

### 5. Iniciar la app

```bash
npm run dev
```

---

## Datos de Pago Móvil

- **Banco:** 0102 — Banco de Venezuela
- **Celular:** 04121073604
- **Cédula:** 6.400.381
- **Costo:** $5 (Tasa BCV)
- **WhatsApp comprobante:** 04121073604

---

## Rutas

| Ruta | Descripción | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Público |
| `/registro` | Crear cuenta | Público |
| `/pago` | Instrucciones de pago | Autenticado + no autorizado |
| `/` | Dashboard | Autenticado + autorizado |
| `/admin` | Panel admin | Solo admins |

---

## Estructura

```
src/
├── components/   AuthRoute, PaymentRoute, ProtectedRoute
├── hooks/        AuthContext, useAuth
├── lib/          supabase.ts
├── pages/        Admin, Dashboard, Login, Payment, Register
supabase/
└── schema.sql    Script SQL completo
```
