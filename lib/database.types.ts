export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: string
          user_id: string
          product_url: string
          selector_path: string
          product_name: string | null
          image_url: string | null
          is_active: boolean
          target_price: number | null
          shop_id: number | null
          item_id: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_url: string
          selector_path: string
          product_name?: string | null
          image_url?: string | null
          is_active?: boolean
          target_price?: number | null
          shop_id?: number | null
          item_id?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_url?: string
          selector_path?: string
          product_name?: string | null
          image_url?: string | null
          is_active?: boolean
          target_price?: number | null
          shop_id?: number | null
          item_id?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      price_history: {
        Row: {
          id: string
          product_id: string
          price: number
          currency: string | null
          scraped_at: string
        }
        Insert: {
          id?: string
          product_id: string
          price: number
          currency?: string | null
          scraped_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          price?: number
          currency?: string | null
          scraped_at?: string
        }
      }
    }
    Views: Record<string, unknown>
    Functions: Record<string, unknown>
    Enums: Record<string, unknown>
    CompositeTypes: Record<string, unknown>
  }
}

