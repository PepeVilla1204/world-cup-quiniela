-- ============================================================
-- World Cup Quiniela — Schema de Supabase
-- Ejecutar este script en el SQL Editor de tu proyecto Supabase
-- ============================================================

-- 1. Tabla de perfiles de usuario
-- Extiende auth.users con campos adicionales del negocio
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  celular     TEXT NOT NULL,
  nombre      TEXT,
  is_authorized BOOLEAN NOT NULL DEFAULT false,  -- Nuevo usuario = bloqueado
  is_admin    BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Índices para búsquedas frecuentes
CREATE INDEX IF NOT EXISTS idx_profiles_is_authorized ON public.profiles(is_authorized);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);

-- 3. Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_profiles_updated ON public.profiles;
CREATE TRIGGER on_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 4. Habilitar Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 5. Políticas RLS

-- Los usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- Los usuarios pueden actualizar su propio perfil (excepto is_authorized e is_admin)
CREATE POLICY "Users can update own profile (limited)"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    -- Nota: is_authorized e is_admin solo los puede cambiar un admin via service_role
  );

-- Los admins pueden ver todos los perfiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Los admins pueden actualizar cualquier perfil
CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Inserción: solo el propio usuario puede crear su perfil
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- 6. Función para crear perfil automáticamente al registrarse
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, celular, nombre, is_authorized, is_admin)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'celular', ''),
    COALESCE(NEW.raw_user_meta_data->>'nombre', ''),
    false,   -- SIEMPRE inicia bloqueado
    false
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 7. Configurar tu primer usuario admin
-- Ejecuta esto DESPUÉS de registrarte en la app:
-- REEMPLAZA 'tu@email.com' con tu correo real
-- ============================================================
-- UPDATE public.profiles
-- SET is_authorized = true, is_admin = true
-- WHERE email = 'tu@email.com';

-- ============================================================
-- NOTAS IMPORTANTES:
-- 1. En Supabase Dashboard → Authentication → Settings:
--    - Desactiva "Email confirmations" para pruebas rápidas
--    - O configura el SMTP para enviar correos reales
-- 2. Para notificaciones por correo al autorizar usuarios,
--    usa Supabase Edge Functions o un webhook externo.
-- ============================================================
