export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
export type Database = {
  public: {
    Tables: {
      seniors: {
        Row: { id: string; name: string; phone: string; token: string; avatar_color: string; created_at: string; area: string };
        Insert: { id?: string; name: string; phone: string; token: string; avatar_color?: string; created_at?: string; area?: string };
        Update: Partial<Database["public"]["Tables"]["seniors"]["Insert"]>;
        Relationships: [];
      };
      check_ins: {
        Row: { id: string; senior_id: string; status: "safe" | "need_help"; created_at: string };
        Insert: { id?: string; senior_id: string; status: "safe" | "need_help"; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["check_ins"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
