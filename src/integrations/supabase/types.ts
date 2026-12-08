export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          address: string
          created_at: string
          id: string
          name: string
          phone: string
          scheduled_date: string
          service_type: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          id?: string
          name: string
          phone: string
          scheduled_date: string
          service_type?: string
        }
        Update: {
          address?: string
          created_at?: string
          id?: string
          name?: string
          phone?: string
          scheduled_date?: string
          service_type?: string
        }
        Relationships: []
      }
      custom_pages: {
        Row: {
          content: NonNullable<Json>
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_items: {
        Row: {
          created_at: string
          id: string
          is_external: boolean
          label: string
          sort_order: number
          target: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_external?: boolean
          label: string
          sort_order?: number
          target: string
        }
        Update: {
          created_at?: string
          id?: string
          is_external?: boolean
          label?: string
          sort_order?: number
          target?: string
        }
        Relationships: []
      }
      other_services: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          published: boolean
          subtitle: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          subtitle?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published?: boolean
          subtitle?: string
          title?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          body: string
          created_at: string
          id: string
          image_paths: string[]
          image_url: string | null
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          image_paths?: string[]
          image_url?: string | null
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_paths?: string[]
          image_url?: string | null
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_suppliers: {
        Row: {
          product_id: string
          supplier_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          product_id: string
          supplier_url?: string
          updated_at?: string
        }
        Update: {
          product_id?: string
          supplier_url?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_suppliers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          description: string
          id: string
          image_path: string | null
          image_paths: string[]
          price: number
          slot: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          description?: string
          id?: string
          image_path?: string | null
          image_paths?: string[]
          price: number
          slot: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          description?: string
          id?: string
          image_path?: string | null
          image_paths?: string[]
          price?: number
          slot?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchase_registrations: {
        Row: {
          city: string
          created_at: string
          full_name: string
          id: string
          neighborhood: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          full_name: string
          id?: string
          neighborhood: string
          phone: string
        }
        Update: {
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          neighborhood?: string
          phone?: string
        }
        Relationships: []
      }
      service_requests: {
        Row: {
          address: string | null
          comment: string | null
          created_at: string
          id: string
          name: string
          phone: string
          photo_label_url: string | null
          photo_problem_url: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          name: string
          phone: string
          photo_label_url?: string | null
          photo_problem_url?: string | null
          status?: string
        }
        Update: {
          address?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          name?: string
          phone?: string
          photo_label_url?: string | null
          photo_problem_url?: string | null
          status?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_counter: {
        Row: {
          id: string
          visitor_count: number
        }
        ComputedFields: never
        Insert: {
          id: string
          visitor_count?: number
        }
        Update: {
          id?: string
          visitor_count?: number
        }
        Relationships: []
      }
      visits: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          id: string
          ip: string | null
          path: string | null
          referrer: string | null
          region: string | null
          timezone: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          path?: string | null
          referrer?: string | null
          region?: string | null
          timezone?: string | null
          user_agent?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          path?: string | null
          referrer?: string | null
          region?: string | null
          timezone?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_visitor_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
