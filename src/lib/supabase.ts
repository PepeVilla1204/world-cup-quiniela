import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan las variables de entorno de Supabase. Crea un archivo .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          celular: string
          nombre: string | null
          is_authorized: boolean
          is_admin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          celular: string
          nombre?: string | null
          is_authorized?: boolean
          is_admin?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          email?: string
          celular?: string
          nombre?: string | null
          is_authorized?: boolean
          is_admin?: boolean
          updated_at?: string
        }
      }
    }
  }
}
