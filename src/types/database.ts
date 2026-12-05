export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          avatar_id: string;
          created_at: string;
          id: number;
          is_kids: boolean;
          maturity_max_rating: string;
          name: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_id?: string;
          created_at?: string;
          id?: never;
          is_kids?: boolean;
          maturity_max_rating?: string;
          name: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          avatar_id?: string;
          created_at?: string;
          id?: never;
          is_kids?: boolean;
          maturity_max_rating?: string;
          name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      watch_history: {
        Row: {
          backdrop_path: string | null;
          completed: boolean;
          duration_seconds: number;
          episode_number: number;
          id: number;
          last_watched_at: string;
          media_type: string;
          poster_path: string | null;
          profile_id: number;
          progress_seconds: number;
          season_number: number;
          title: string;
          tmdb_id: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          backdrop_path?: string | null;
          completed?: boolean;
          duration_seconds?: number;
          episode_number?: number;
          id?: never;
          last_watched_at?: string;
          media_type: string;
          poster_path?: string | null;
          profile_id: number;
          progress_seconds?: number;
          season_number?: number;
          title: string;
          tmdb_id: number;
          user_id: string;
        };
        Update: {
          backdrop_path?: string | null;
          completed?: boolean;
          duration_seconds?: number;
          episode_number?: number;
          id?: never;
          last_watched_at?: string;
          media_type?: string;
          poster_path?: string | null;
          profile_id?: number;
          progress_seconds?: number;
          season_number?: number;
          title?: string;
          tmdb_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "watch_history_profile_owner_fkey";
            columns: ["profile_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      watchlist_items: {
        Row: {
          added_at: string;
          backdrop_path: string | null;
          id: number;
          media_type: string;
          poster_path: string | null;
          profile_id: number;
          release_year: string | null;
          title: string;
          tmdb_id: number;
          user_id: string;
          vote_average: number | null;
        };
        ComputedFields: never;
        Insert: {
          added_at?: string;
          backdrop_path?: string | null;
          id?: never;
          media_type: string;
          poster_path?: string | null;
          profile_id: number;
          release_year?: string | null;
          title: string;
          tmdb_id: number;
          user_id: string;
          vote_average?: number | null;
        };
        Update: {
          added_at?: string;
          backdrop_path?: string | null;
          id?: never;
          media_type?: string;
          poster_path?: string | null;
          profile_id?: number;
          release_year?: string | null;
          title?: string;
          tmdb_id?: number;
          user_id?: string;
          vote_average?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "watchlist_items_profile_owner_fkey";
            columns: ["profile_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type WatchlistItemRow = Database["public"]["Tables"]["watchlist_items"]["Row"];
export type WatchHistoryRow = Database["public"]["Tables"]["watch_history"]["Row"];
