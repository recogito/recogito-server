export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      annotations: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_archived: boolean | null;
          is_private: boolean | null;
          layer_id: string;
          motivation: string | null;
          updated_at: string | null;
          updated_by: string | null;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          is_private?: boolean | null;
          layer_id: string;
          motivation?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          version?: number;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          is_private?: boolean | null;
          layer_id?: string;
          motivation?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'annotations_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'annotations_layer_id_fkey';
            columns: ['layer_id'];
            isOneToOne: false;
            referencedRelation: 'layers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'annotations_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'fk_created_by';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      bodies: {
        Row: {
          annotation_id: string | null;
          created_at: string | null;
          created_by: string | null;
          format: Database['public']['Enums']['body_formats'] | null;
          id: string;
          is_archived: boolean | null;
          language: string | null;
          layer_id: string;
          purpose: string | null;
          type: Database['public']['Enums']['body_types'] | null;
          updated_at: string | null;
          updated_by: string | null;
          value: string | null;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          annotation_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          format?: Database['public']['Enums']['body_formats'] | null;
          id?: string;
          is_archived?: boolean | null;
          language?: string | null;
          layer_id: string;
          purpose?: string | null;
          type?: Database['public']['Enums']['body_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number;
        };
        Update: {
          annotation_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          format?: Database['public']['Enums']['body_formats'] | null;
          id?: string;
          is_archived?: boolean | null;
          language?: string | null;
          layer_id?: string;
          purpose?: string | null;
          type?: Database['public']['Enums']['body_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'bodies_annotation_id_fkey';
            columns: ['annotation_id'];
            isOneToOne: false;
            referencedRelation: 'annotations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'bodies_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'bodies_layer_id_fkey';
            columns: ['layer_id'];
            isOneToOne: false;
            referencedRelation: 'layers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'bodies_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      collections: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          custom_css: string | null;
          document_count: number | null;
          extension_id: string | null;
          extension_metadata: Json | null;
          id: string;
          is_archived: boolean | null;
          name: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          custom_css?: string | null;
          document_count?: number | null;
          extension_id?: string | null;
          extension_metadata?: Json | null;
          id?: string;
          is_archived?: boolean | null;
          name: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          custom_css?: string | null;
          document_count?: number | null;
          extension_id?: string | null;
          extension_metadata?: Json | null;
          id?: string;
          is_archived?: boolean | null;
          name?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'collections_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'collections_extension_id_fkey';
            columns: ['extension_id'];
            isOneToOne: false;
            referencedRelation: 'extensions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'collections_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      context_documents: {
        Row: {
          context_id: string | null;
          created_at: string | null;
          created_by: string | null;
          document_id: string | null;
          id: string;
          is_archived: boolean | null;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'context_documents_context_id_fkey';
            columns: ['context_id'];
            isOneToOne: false;
            referencedRelation: 'contexts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_documents_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_documents_document_id_fkey';
            columns: ['document_id'];
            isOneToOne: false;
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_documents_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      context_users: {
        Row: {
          context_id: string | null;
          created_at: string | null;
          created_by: string | null;
          id: string;
          role_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          role_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string | null;
        };
        Update: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          role_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'context_users_context_id_fkey';
            columns: ['context_id'];
            isOneToOne: false;
            referencedRelation: 'contexts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_users_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_users_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_users_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'context_users_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      contexts: {
        Row: {
          assign_all_members: boolean | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          is_archived: boolean | null;
          is_project_default: boolean | null;
          name: string | null;
          project_id: string | null;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          assign_all_members?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_archived?: boolean | null;
          is_project_default?: boolean | null;
          name?: string | null;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          assign_all_members?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_archived?: boolean | null;
          is_project_default?: boolean | null;
          name?: string | null;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'contexts_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'contexts_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'contexts_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      default_groups: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string;
          group_type: Database['public']['Enums']['default_group_types'];
          id: string;
          is_admin: boolean | null;
          is_archived: boolean | null;
          is_default: boolean | null;
          is_read_only: boolean | null;
          name: string;
          role_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description: string;
          group_type: Database['public']['Enums']['default_group_types'];
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          name: string;
          role_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string;
          group_type?: Database['public']['Enums']['default_group_types'];
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          name?: string;
          role_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'default_groups_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'default_groups_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      documents: {
        Row: {
          author: string | null;
          bucket_id: string | null;
          collection_document_id: string | null;
          collection_id: string | null;
          collection_metadata: Json | null;
          content_type:
            Database['public']['Enums']['content_types_type'] | null;
          created_at: string | null;
          created_by: string | null;
          document_group_id: string | null;
          id: string;
          is_archived: boolean | null;
          is_document_group: boolean | null;
          is_private: boolean | null;
          meta_data: NonNullable<Json>;
          name: string;
          revision_number: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          author?: string | null;
          bucket_id?: string | null;
          collection_document_id?: never;
          collection_id?: string | null;
          collection_metadata?: Json | null;
          content_type?:
            Database['public']['Enums']['content_types_type'] | null;
          created_at?: string | null;
          created_by?: string | null;
          document_group_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          is_document_group?: boolean | null;
          is_private?: boolean | null;
          meta_data?: NonNullable<Json>;
          name: string;
          revision_number?: never;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          author?: string | null;
          bucket_id?: string | null;
          collection_document_id?: never;
          collection_id?: string | null;
          collection_metadata?: Json | null;
          content_type?:
            Database['public']['Enums']['content_types_type'] | null;
          created_at?: string | null;
          created_by?: string | null;
          document_group_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          is_document_group?: boolean | null;
          is_private?: boolean | null;
          meta_data?: NonNullable<Json>;
          name?: string;
          revision_number?: never;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'documents_collection_id_fkey';
            columns: ['collection_id'];
            isOneToOne: false;
            referencedRelation: 'collections';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'documents_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'documents_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      extensions: {
        Row: {
          activation_type: Database['public']['Enums']['activation_types'];
          created_at: string | null;
          created_by: string | null;
          id: string;
          metadata: Json | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          activation_type: Database['public']['Enums']['activation_types'];
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          metadata?: Json | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          activation_type?: Database['public']['Enums']['activation_types'];
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          metadata?: Json | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'extensions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'extensions_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      group_users: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          group_type: Database['public']['Enums']['group_types'];
          id: string;
          is_archived: boolean | null;
          type_id: string;
          updated_at: string | null;
          updated_by: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          group_type: Database['public']['Enums']['group_types'];
          id?: string;
          is_archived?: boolean | null;
          type_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          group_type?: Database['public']['Enums']['group_types'];
          id?: string;
          is_archived?: boolean | null;
          type_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'group_users_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'group_users_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'group_users_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      iiif_sync_status: {
        Row: {
          attempt_count: number | null;
          chunk_index: number;
          collection_id: string | null;
          created_at: string | null;
          error: string | null;
          id: string;
          iiif_url: string;
          status: Database['public']['Enums']['job_statuses'] | null;
        };
        ComputedFields: never;
        Insert: {
          attempt_count?: number | null;
          chunk_index: number;
          collection_id?: string | null;
          created_at?: string | null;
          error?: string | null;
          id?: string;
          iiif_url: string;
          status?: Database['public']['Enums']['job_statuses'] | null;
        };
        Update: {
          attempt_count?: number | null;
          chunk_index?: number;
          collection_id?: string | null;
          created_at?: string | null;
          error?: string | null;
          id?: string;
          iiif_url?: string;
          status?: Database['public']['Enums']['job_statuses'] | null;
        };
        Relationships: [
          {
            foreignKeyName: 'iiif_sync_status_collection_id_fkey';
            columns: ['collection_id'];
            isOneToOne: false;
            referencedRelation: 'collections';
            referencedColumns: ['id'];
          },
        ];
      };
      installed_plugins: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          plugin_id: string;
          plugin_name: string;
          plugin_settings: Json | null;
          project_id: string;
          provides_default_route: boolean;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          plugin_id: string;
          plugin_name: string;
          plugin_settings?: Json | null;
          project_id: string;
          provides_default_route?: boolean;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          plugin_id?: string;
          plugin_name?: string;
          plugin_settings?: Json | null;
          project_id?: string;
          provides_default_route?: boolean;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'installed_plugins_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'installed_plugins_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'installed_plugins_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      invites: {
        Row: {
          accepted: boolean | null;
          created_at: string | null;
          created_by: string | null;
          email: string;
          id: string;
          ignored: boolean | null;
          invited_by_name: string;
          is_archived: boolean | null;
          project_group_id: string | null;
          project_id: string | null;
          project_name: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          accepted?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          email: string;
          id?: string;
          ignored?: boolean | null;
          invited_by_name: string;
          is_archived?: boolean | null;
          project_group_id?: string | null;
          project_id?: string | null;
          project_name: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          accepted?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          email?: string;
          id?: string;
          ignored?: boolean | null;
          invited_by_name?: string;
          is_archived?: boolean | null;
          project_group_id?: string | null;
          project_id?: string | null;
          project_name?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'invites_project_group_id_fkey';
            columns: ['project_group_id'];
            isOneToOne: false;
            referencedRelation: 'project_groups';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invites_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invites_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      jobs: {
        Row: {
          bucket_id: string | null;
          created_at: string | null;
          created_by: string | null;
          id: string;
          job_cursor: NonNullable<Json>;
          job_error: string | null;
          job_params: NonNullable<Json>;
          job_stalls: number;
          job_status: Database['public']['Enums']['job_statuses'] | null;
          job_step: string | null;
          job_type: Database['public']['Enums']['job_types'] | null;
          name: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          bucket_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          job_cursor?: NonNullable<Json>;
          job_error?: string | null;
          job_params?: NonNullable<Json>;
          job_stalls?: number;
          job_status?: Database['public']['Enums']['job_statuses'] | null;
          job_step?: string | null;
          job_type?: Database['public']['Enums']['job_types'] | null;
          name: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          bucket_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          job_cursor?: NonNullable<Json>;
          job_error?: string | null;
          job_params?: NonNullable<Json>;
          job_stalls?: number;
          job_status?: Database['public']['Enums']['job_statuses'] | null;
          job_step?: string | null;
          job_type?: Database['public']['Enums']['job_types'] | null;
          name?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'jobs_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'jobs_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      join_requests: {
        Row: {
          accepted: boolean | null;
          created_at: string | null;
          created_by: string | null;
          id: string;
          ignored: boolean | null;
          project_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          accepted?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          ignored?: boolean | null;
          project_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id: string;
        };
        Update: {
          accepted?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          ignored?: boolean | null;
          project_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'join_requests_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'join_requests_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'join_requests_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      layer_contexts: {
        Row: {
          context_id: string;
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_active_layer: boolean | null;
          is_archived: boolean | null;
          layer_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          context_id: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_active_layer?: boolean | null;
          is_archived?: boolean | null;
          layer_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          context_id?: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_active_layer?: boolean | null;
          is_archived?: boolean | null;
          layer_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'layer_contexts_context_id_fkey';
            columns: ['context_id'];
            isOneToOne: false;
            referencedRelation: 'contexts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layer_contexts_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layer_contexts_layer_id_fkey';
            columns: ['layer_id'];
            isOneToOne: false;
            referencedRelation: 'layers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layer_contexts_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      layer_groups: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          is_admin: boolean | null;
          is_archived: boolean | null;
          is_default: boolean | null;
          is_read_only: boolean | null;
          layer_id: string | null;
          name: string;
          role_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          layer_id?: string | null;
          name: string;
          role_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          layer_id?: string | null;
          name?: string;
          role_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'layer_groups_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layer_groups_layer_id_fkey';
            columns: ['layer_id'];
            isOneToOne: false;
            referencedRelation: 'layers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layer_groups_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layer_groups_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      layers: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          document_id: string | null;
          id: string;
          is_archived: boolean | null;
          name: string | null;
          project_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          document_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          name?: string | null;
          project_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          document_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          name?: string | null;
          project_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'layers_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layers_document_id_fkey';
            columns: ['document_id'];
            isOneToOne: false;
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layers_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'layers_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          action_message: string | null;
          action_url: string | null;
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_acknowledged: boolean | null;
          message: string;
          message_type: Database['public']['Enums']['action_types'] | null;
          target_user_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          action_message?: string | null;
          action_url?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_acknowledged?: boolean | null;
          message: string;
          message_type?: Database['public']['Enums']['action_types'] | null;
          target_user_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          action_message?: string | null;
          action_url?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_acknowledged?: boolean | null;
          message?: string;
          message_type?: Database['public']['Enums']['action_types'] | null;
          target_user_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      organization_groups: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          is_admin: boolean | null;
          is_archived: boolean | null;
          is_default: boolean | null;
          is_read_only: boolean | null;
          name: string;
          role_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          name: string;
          role_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          name?: string;
          role_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'organization_groups_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'organization_groups_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: true;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'organization_groups_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      policies: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_archived: boolean | null;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          operation?: Database['public']['Enums']['operation_types'];
          table_name?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'policies_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'policies_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          accepted_eula: boolean | null;
          avatar_url: string | null;
          created_at: string | null;
          created_by: string | null;
          email: string | null;
          first_name: string | null;
          gdpr_optin: boolean | null;
          id: string;
          is_archived: boolean | null;
          last_name: string | null;
          nickname: string | null;
          role: Database['public']['Enums']['profile_role_types'];
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          accepted_eula?: boolean | null;
          avatar_url?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          email?: string | null;
          first_name?: string | null;
          gdpr_optin?: boolean | null;
          id: string;
          is_archived?: boolean | null;
          last_name?: string | null;
          nickname?: string | null;
          role?: Database['public']['Enums']['profile_role_types'];
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          accepted_eula?: boolean | null;
          avatar_url?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          email?: string | null;
          first_name?: string | null;
          gdpr_optin?: boolean | null;
          id?: string;
          is_archived?: boolean | null;
          last_name?: string | null;
          nickname?: string | null;
          role?: Database['public']['Enums']['profile_role_types'];
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'profiles_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      project_documents: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          document_id: string | null;
          id: string;
          is_archived: boolean | null;
          project_id: string | null;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          is_archived?: boolean | null;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'project_documents_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_documents_document_id_fkey';
            columns: ['document_id'];
            isOneToOne: false;
            referencedRelation: 'documents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_documents_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_documents_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      project_groups: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          is_admin: boolean | null;
          is_archived: boolean | null;
          is_default: boolean | null;
          is_read_only: boolean | null;
          name: string;
          project_id: string;
          role_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          name: string;
          project_id: string;
          role_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          name?: string;
          project_id?: string;
          role_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'project_groups_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_groups_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_groups_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'project_groups_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      projects: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          custom_css: string | null;
          description: string | null;
          document_view_right:
            Database['public']['Enums']['document_view_type'] | null;
          id: string;
          is_archived: boolean | null;
          is_locked: boolean | null;
          is_open_edit: boolean | null;
          is_open_join: boolean | null;
          name: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          custom_css?: string | null;
          description?: string | null;
          document_view_right?:
            Database['public']['Enums']['document_view_type'] | null;
          id?: string;
          is_archived?: boolean | null;
          is_locked?: boolean | null;
          is_open_edit?: boolean | null;
          is_open_join?: boolean | null;
          name?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          custom_css?: string | null;
          description?: string | null;
          document_view_right?:
            Database['public']['Enums']['document_view_type'] | null;
          id?: string;
          is_archived?: boolean | null;
          is_locked?: boolean | null;
          is_open_edit?: boolean | null;
          is_open_join?: boolean | null;
          name?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'projects_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'projects_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      role_policies: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_archived: boolean | null;
          policy_id: string | null;
          role_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          policy_id?: string | null;
          role_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          policy_id?: string | null;
          role_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'role_policies_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'role_policies_policy_id_fkey';
            columns: ['policy_id'];
            isOneToOne: false;
            referencedRelation: 'policies';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'role_policies_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'role_policies_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      roles: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          is_archived: boolean | null;
          name: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_archived?: boolean | null;
          name?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_archived?: boolean | null;
          name?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'roles_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'roles_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      tag_definitions: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_archived: boolean | null;
          metadata: NonNullable<Json>;
          name: string;
          scope: Database['public']['Enums']['tag_scope_types'];
          scope_id: string | null;
          target_type: Database['public']['Enums']['tag_target_types'] | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          metadata?: NonNullable<Json>;
          name: string;
          scope: Database['public']['Enums']['tag_scope_types'];
          scope_id?: string | null;
          target_type?: Database['public']['Enums']['tag_target_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          metadata?: NonNullable<Json>;
          name?: string;
          scope?: Database['public']['Enums']['tag_scope_types'];
          scope_id?: string | null;
          target_type?: Database['public']['Enums']['tag_target_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'tag_definitions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tag_definitions_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      tags: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          is_archived: boolean | null;
          tag_definition_id: string | null;
          target_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          tag_definition_id?: string | null;
          target_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          is_archived?: boolean | null;
          tag_definition_id?: string | null;
          target_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'tags_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tags_tag_definition_id_fkey';
            columns: ['tag_definition_id'];
            isOneToOne: false;
            referencedRelation: 'tag_definitions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tags_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      targets: {
        Row: {
          annotation_id: string | null;
          conforms_to:
            Database['public']['Enums']['target_conforms_to_types'] | null;
          created_at: string | null;
          created_by: string;
          id: string;
          is_archived: boolean | null;
          layer_id: string;
          selector_type:
            Database['public']['Enums']['target_selector_types'] | null;
          updated_at: string | null;
          updated_by: string | null;
          value: string | null;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          annotation_id?: string | null;
          conforms_to?:
            Database['public']['Enums']['target_conforms_to_types'] | null;
          created_at?: string | null;
          created_by: string;
          id?: string;
          is_archived?: boolean | null;
          layer_id: string;
          selector_type?:
            Database['public']['Enums']['target_selector_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number;
        };
        Update: {
          annotation_id?: string | null;
          conforms_to?:
            Database['public']['Enums']['target_conforms_to_types'] | null;
          created_at?: string | null;
          created_by?: string;
          id?: string;
          is_archived?: boolean | null;
          layer_id?: string;
          selector_type?:
            Database['public']['Enums']['target_selector_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'targets_annotation_id_fkey';
            columns: ['annotation_id'];
            isOneToOne: false;
            referencedRelation: 'annotations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'targets_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'targets_layer_id_fkey';
            columns: ['layer_id'];
            isOneToOne: false;
            referencedRelation: 'layers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'targets_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_join_request_rpc: {
        Args: { _project_id: string; _request_id: string };
        Returns: boolean;
      };
      add_documents_to_context_rpc: {
        Args: { _context_id: string; _document_ids: string[] };
        Returns: boolean;
      };
      add_documents_to_project_rpc: {
        Args: { _document_ids: string[]; _project_id: string };
        Returns: boolean;
      };
      add_read_only_layers_rpc: {
        Args: { _context_id: string; _layer_ids: string[] };
        Returns: boolean;
      };
      add_user_to_org_default: {
        Args: { user_id: string };
        Returns: undefined;
      };
      add_users_to_context_rpc: {
        Args: {
          _context_id: string;
          _users: Database['public']['CompositeTypes']['add_user_type'][];
        };
        Returns: boolean;
      };
      archive_collection_rpc: {
        Args: { _collection_id: string };
        Returns: boolean;
      };
      archive_context_documents_rpc:
        | {
            Args: { _context_id: string; _document_ids: string[] };
            Returns: boolean;
          }
        | {
            Args: {
              _context_id: string;
              _document_ids: string[];
              _project_id: string;
            };
            Returns: boolean;
          };
      archive_context_rpc: { Args: { _context_id: string }; Returns: boolean };
      archive_document_rpc: {
        Args: { _document_id: string };
        Returns: boolean;
      };
      archive_project_documents_rpc: {
        Args: { _document_ids: string[]; _project_id: string };
        Returns: boolean;
      };
      archive_record_rpc: {
        Args: { _id: string; _table_name: string };
        Returns: boolean;
      };
      archive_record_rpc_test: {
        Args: { _id: string; _table_name: string; _user_id: string };
        Returns: Record<string, unknown>;
      };
      archive_tag_definition_rpc: {
        Args: { _tag_definition_id: string };
        Returns: boolean;
      };
      archive_tags_for_target: {
        Args: {
          _target_id: string;
          _target_type: Database['public']['Enums']['tag_target_types'];
        };
        Returns: boolean;
      };
      bulk_upsert_iiif_rpc: { Args: { payload: Json }; Returns: undefined };
      change_org_group_membership: {
        Args: { _new_group_id: string; _user_id: string };
        Returns: boolean;
      };
      check_action_policy_layer: {
        Args: {
          layer_id: string;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_layer_from_context:
        | {
            Args: { context_id: string; table_name: string; user_id: string };
            Returns: boolean;
          }
        | {
            Args: {
              context_id: string;
              operation: Database['public']['Enums']['operation_types'];
              table_name: string;
              user_id: string;
            };
            Returns: boolean;
          };
      check_action_policy_layer_from_context_select: {
        Args: { context_id: string; table_name: string; user_id: string };
        Returns: boolean;
      };
      check_action_policy_layer_from_document:
        | {
            Args: { document_id: string; table_name: string; user_id: string };
            Returns: boolean;
          }
        | {
            Args: {
              document_id: string;
              operation: Database['public']['Enums']['operation_types'];
              table_name: string;
              user_id: string;
            };
            Returns: boolean;
          };
      check_action_policy_layer_select: {
        Args: { layer_id: string; table_name: string; user_id: string };
        Returns: boolean;
      };
      check_action_policy_organization: {
        Args: {
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_organization_from_group_user: {
        Args: {
          group_type: Database['public']['Enums']['group_types'];
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          type_id: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_project: {
        Args: {
          operation: Database['public']['Enums']['operation_types'];
          project_id: string;
          table_name: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_project_from_context: {
        Args: {
          context_id: string;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_project_from_document: {
        Args: {
          document_id: string;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_project_from_group_user: {
        Args: {
          group_type: Database['public']['Enums']['group_types'];
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          type_id: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_project_from_layer: {
        Args: {
          layer_id: string;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_project_from_tag_definition: {
        Args: {
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          tag_definition_id: string;
          user_id: string;
        };
        Returns: boolean;
      };
      check_action_policy_user_from_tag_definition: {
        Args: { tag_definition_id: string; user_id: string };
        Returns: boolean;
      };
      check_for_creating_user: {
        Args: { annotation_id: string; user_id: string };
        Returns: boolean;
      };
      check_for_first_body: {
        Args: { annotation_id: string };
        Returns: boolean;
      };
      check_for_group_membership: {
        Args: {
          _group_type: Database['public']['Enums']['group_types'];
          _type_id: string;
          _user_id: string;
        };
        Returns: boolean;
      };
      check_for_private_annotation: {
        Args: { annotation_id: string; user_id: string };
        Returns: boolean;
      };
      claim_next_iiif_sync_task_rpc: {
        Args: Record<PropertyKey, never>;
        Returns: {
          attempt_count: number | null;
          chunk_index: number;
          collection_id: string | null;
          created_at: string | null;
          error: string | null;
          id: string;
          iiif_url: string;
          status: Database['public']['Enums']['job_statuses'] | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'iiif_sync_status';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      copy_documents_to_collection_rpc: {
        Args: { _collection_id: string; _document_ids: string[] };
        Returns: {
          bucket_id: string;
          collection_id: string;
          collection_metadata: Json;
          content_type: Database['public']['Enums']['content_types_type'];
          id: string;
          name: string;
          original_document_id: string;
        }[];
      };
      create_context_rpc: {
        Args: { _description: string; _name: string; _project_id: string };
        Returns: {
          assign_all_members: boolean | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          is_archived: boolean | null;
          is_project_default: boolean | null;
          name: string | null;
          project_id: string | null;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'contexts';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      create_project_rpc:
        | {
            Args: {
              _description: string;
              _is_open_edit: boolean;
              _is_open_join: boolean;
              _name: string;
            };
            Returns: {
              created_at: string | null;
              created_by: string | null;
              custom_css: string | null;
              description: string | null;
              document_view_right:
                Database['public']['Enums']['document_view_type'] | null;
              id: string;
              is_archived: boolean | null;
              is_locked: boolean | null;
              is_open_edit: boolean | null;
              is_open_join: boolean | null;
              name: string | null;
              updated_at: string | null;
              updated_by: string | null;
            }[];
            SetofOptions: {
              from: '*';
              to: 'projects';
              isOneToOne: false;
              isSetofReturn: true;
            };
          }
        | {
            Args: {
              _description: string;
              _document_view_right: Database['public']['Enums']['document_view_type'];
              _is_open_edit: boolean;
              _is_open_join: boolean;
              _name: string;
            };
            Returns: {
              created_at: string | null;
              created_by: string | null;
              custom_css: string | null;
              description: string | null;
              document_view_right:
                Database['public']['Enums']['document_view_type'] | null;
              id: string;
              is_archived: boolean | null;
              is_locked: boolean | null;
              is_open_edit: boolean | null;
              is_open_join: boolean | null;
              name: string | null;
              updated_at: string | null;
              updated_by: string | null;
            }[];
            SetofOptions: {
              from: '*';
              to: 'projects';
              isOneToOne: false;
              isSetofReturn: true;
            };
          };
      create_tags_for_tag_definitions_rpc: {
        Args: {
          _scope: Database['public']['Enums']['tag_scope_types'];
          _scope_id: string;
          _tag_definition_ids: string[];
          _target_id: string;
          _target_type: Database['public']['Enums']['tag_target_types'];
        };
        Returns: boolean;
      };
      create_tags_for_targets_rpc: {
        Args: { _tag_definition_id: string; _target_ids: string[] };
        Returns: boolean;
      };
      delete_invite: { Args: { _invite_id: string }; Returns: boolean };
      delete_user: { Args: { _user_id: string }; Returns: boolean };
      do_assign_all_check_for_user: {
        Args: { _project_id: string; _user_id: string };
        Returns: undefined;
      };
      enqueue_job: {
        Args: { _job_id: string; _params?: Json };
        Returns: boolean;
      };
      get_availabale_layers_rpc:
        | {
            Args: { _project_id: string };
            Returns: {
              context_id: string;
              context_name: string;
              document_id: string;
              is_active: boolean;
              layer_id: string;
            }[];
          }
        | {
            Args: { _context_id: string; _project_id: string };
            Returns: {
              context_id: string;
              context_name: string;
              document_id: string;
              layer_id: string;
            }[];
          };
      get_collection_management_documents_rpc: {
        Args: {
          _collection_id: string;
          _limit?: number;
          _offset?: number;
          _search?: string;
        };
        Returns: {
          collection_metadata: Json;
          content_type: string;
          id: string;
          latest_revision_number: number;
          name: string;
          revision_count: number;
          total_count: number;
        }[];
      };
      get_layer_policies: {
        Args: { _layer_id: string };
        Returns: {
          layer_id: string;
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        }[];
      };
      get_library_documents_rpc: {
        Args: {
          _collection_id: string;
          _is_mine?: boolean;
          _limit?: number;
          _offset?: number;
          _search?: string;
          _sort_by?: string;
          _sort_dir?: string;
          _user_id: string;
        };
        Returns: {
          collection_document_id: string;
          collection_id: string;
          content_type: string;
          created_at: string;
          created_by: string;
          document_group_id: string;
          id: string;
          is_document_group: boolean;
          is_private: boolean;
          meta_data: Json;
          name: string;
          revision_number: number;
        }[];
      };
      get_my_layer_role: { Args: { _layer_id: string }; Returns: string };
      get_my_org_role: { Args: Record<PropertyKey, never>; Returns: string };
      get_my_project_role: { Args: { _project_id: string }; Returns: string };
      get_my_projects: {
        Args: Record<PropertyKey, never>;
        Returns: {
          created_at: string;
          created_by: string;
          description: string;
          id: string;
          is_archived: boolean;
          name: string;
          updated_at: string;
          updated_by: string;
        }[];
      };
      get_organization_policies: {
        Args: Record<PropertyKey, never>;
        Returns: {
          operation: Database['public']['Enums']['operation_types'];
          table_name: string;
          user_id: string;
        }[];
      };
      get_profiles_extended: {
        Args: Record<PropertyKey, never>;
        Returns: {
          avatar_url: string;
          email_address: string;
          first_name: string;
          id: string;
          last_name: string;
          last_sign_in_at: string;
          nickname: string;
          org_group_id: string;
          org_group_name: string;
        }[];
      };
      get_project_documents_activity_rpc: {
        Args: { _project_id: string };
        Returns: {
          document_id: string;
          last_activity: string;
        }[];
      };
      get_project_policies: {
        Args: { _project_id: string };
        Returns: {
          operation: Database['public']['Enums']['operation_types'];
          project_id: string;
          table_name: string;
          user_id: string;
        }[];
      };
      get_project_users_rpc: {
        Args: { _project_id: string };
        Returns: {
          user_id: string;
        }[];
      };
      invoke_job_worker: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      is_admin_layer: {
        Args: { layer_id: string; user_id: string };
        Returns: boolean;
      };
      is_admin_organization: { Args: { user_id: string }; Returns: boolean };
      is_admin_project: {
        Args: { project_id: string; user_id: string };
        Returns: boolean;
      };
      is_open_edit_join_from_context_rpc: {
        Args: { _context_id: string };
        Returns: string;
      };
      is_project_member: {
        Args: { _email: string; _project_id: string };
        Returns: boolean;
      };
      job_queue_archive: { Args: { _msg_id: number }; Returns: boolean };
      job_queue_read: {
        Args: { _vt: number };
        Returns: {
          message: Json;
          msg_id: number;
          read_ct: number;
        }[];
      };
      job_queue_release: {
        Args: { _delay?: number; _msg_id: number };
        Returns: undefined;
      };
      join_project_rpc: { Args: { _project_id: string }; Returns: boolean };
      kick_job_worker_if_pending: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      leave_project_rpc: { Args: { _project_id: string }; Returns: boolean };
      lock_project_rpc: { Args: { _project_id: string }; Returns: boolean };
      process_invite: {
        Args: {
          _invite_id: string;
          _option: Database['public']['Enums']['invite_option'];
        };
        Returns: boolean;
      };
      remove_read_only_layers_rpc: {
        Args: { _context_id: string; _layer_ids: string[] };
        Returns: boolean;
      };
      remove_user_from_project_rpc: {
        Args: { _project_id: string; _user_id: string };
        Returns: boolean;
      };
      remove_users_from_context_rpc: {
        Args: { _context_id: string; _user_ids: string[] };
        Returns: boolean;
      };
      request_join_project_rpc: {
        Args: { _project_id: string };
        Returns: boolean;
      };
      restore_annotation_rpc: {
        Args: { _annotation_id: string; _body_ids?: string[] };
        Returns: boolean;
      };
      set_context_to_all_members: {
        Args: { _context_id: string; _is_all_members: boolean };
        Returns: boolean;
      };
      set_job_worker_url: { Args: { _url: string }; Returns: undefined };
      show_limit: { Args: Record<PropertyKey, never>; Returns: number };
      show_trgm: { Args: { '': string }; Returns: string[] };
      update_context_documents_sort_rpc: {
        Args: { _context_id: string; _document_ids: string[] };
        Returns: boolean;
      };
      update_context_sort_rpc: {
        Args: { _context_ids: string[]; _project_id: string };
        Returns: boolean;
      };
      update_project_documents_sort_rpc: {
        Args: { _document_ids: string[]; _project_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      action_types: 'INFO' | 'ERROR';
      activation_types: 'cron' | 'direct_call';
      body_formats: 'TextPlain' | 'TextHtml' | 'Quill';
      body_types: 'TextualBody';
      content_types_type:
        | 'text/markdown'
        | 'image/jpeg'
        | 'image/tiff'
        | 'image/png'
        | 'image/gif'
        | 'image/jp2'
        | 'application/pdf'
        | 'text/plain'
        | 'application/tei+xml'
        | 'application/xml'
        | 'text/xml';
      context_role_type: 'admin' | 'default';
      default_group_types: 'project' | 'layer';
      document_view_type: 'closed' | 'annotations' | 'notes';
      group_types: 'organization' | 'project' | 'layer';
      invite_option: 'accept' | 'ignore';
      job_statuses: 'INITIALIZING' | 'PROCESSING' | 'COMPLETE' | 'ERROR';
      job_types: 'EXPORT' | 'IMPORT';
      operation_types: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
      profile_role_types: 'admin' | 'teacher' | 'base_user';
      tag_scope_types: 'system' | 'organization' | 'project' | 'user';
      tag_target_types:
        'project' | 'group' | 'document' | 'context' | 'layer' | 'profile';
      target_conforms_to_types: 'Svg';
      target_selector_types: 'Fragment' | 'SvgSelector';
    };
    CompositeTypes: {
      add_user_type: {
        user_id: string | null;
        role: Database['public']['Enums']['context_role_type'] | null;
      };
    };
  };
  recogito_etl: {
    Tables: {
      z_annotations: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          is_private: boolean | null;
          layer_id: string | null;
          legacy_id: string;
          motivation: string | null;
          updated_at: string | null;
          updated_by: string | null;
          version: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          is_private?: boolean | null;
          layer_id?: string | null;
          legacy_id: string;
          motivation?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          version?: number | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          is_private?: boolean | null;
          layer_id?: string | null;
          legacy_id?: string;
          motivation?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          version?: number | null;
        };
        Relationships: [];
      };
      z_bodies: {
        Row: {
          annotation_id: string | null;
          created_at: string | null;
          created_by: string | null;
          format: Database['recogito_etl']['Enums']['z_body_formats'] | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          language: string | null;
          layer_id: string;
          legacy_id: string;
          purpose: string | null;
          type: Database['recogito_etl']['Enums']['z_body_types'] | null;
          updated_at: string | null;
          updated_by: string | null;
          value: string | null;
          version: number | null;
        };
        ComputedFields: never;
        Insert: {
          annotation_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          format?: Database['recogito_etl']['Enums']['z_body_formats'] | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          language?: string | null;
          layer_id: string;
          legacy_id: string;
          purpose?: string | null;
          type?: Database['recogito_etl']['Enums']['z_body_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number | null;
        };
        Update: {
          annotation_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          format?: Database['recogito_etl']['Enums']['z_body_formats'] | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          language?: string | null;
          layer_id?: string;
          legacy_id?: string;
          purpose?: string | null;
          type?: Database['recogito_etl']['Enums']['z_body_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number | null;
        };
        Relationships: [];
      };
      z_context_documents: {
        Row: {
          context_id: string | null;
          created_at: string | null;
          created_by: string | null;
          document_id: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          legacy_id: string;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          legacy_id: string;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          legacy_id?: string;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_context_users: {
        Row: {
          context_id: string | null;
          created_at: string | null;
          created_by: string | null;
          id: string;
          import_id: string;
          legacy_id: string;
          role_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id: string;
          legacy_id: string;
          role_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string | null;
        };
        Update: {
          context_id?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id?: string;
          legacy_id?: string;
          role_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      z_contexts: {
        Row: {
          assign_all_members: boolean | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          is_project_default: boolean | null;
          legacy_id: string;
          name: string | null;
          project_id: string | null;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          assign_all_members?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          is_project_default?: boolean | null;
          legacy_id: string;
          name?: string | null;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          assign_all_members?: boolean | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          is_project_default?: boolean | null;
          legacy_id?: string;
          name?: string | null;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_documents: {
        Row: {
          author: string | null;
          bucket_id: string | null;
          collection_id: string | null;
          collection_metadata: Json | null;
          content_type:
            Database['recogito_etl']['Enums']['z_content_types_type'] | null;
          created_at: string | null;
          created_by: string | null;
          document_group_id: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          is_document_group: boolean | null;
          is_new: boolean | null;
          is_private: boolean | null;
          legacy_id: string;
          meta_data: Json | null;
          name: string;
          new_id: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          author?: string | null;
          bucket_id?: string | null;
          collection_id?: string | null;
          collection_metadata?: Json | null;
          content_type?:
            Database['recogito_etl']['Enums']['z_content_types_type'] | null;
          created_at?: string | null;
          created_by?: string | null;
          document_group_id?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          is_document_group?: boolean | null;
          is_new?: boolean | null;
          is_private?: boolean | null;
          legacy_id: string;
          meta_data?: Json | null;
          name: string;
          new_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          author?: string | null;
          bucket_id?: string | null;
          collection_id?: string | null;
          collection_metadata?: Json | null;
          content_type?:
            Database['recogito_etl']['Enums']['z_content_types_type'] | null;
          created_at?: string | null;
          created_by?: string | null;
          document_group_id?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          is_document_group?: boolean | null;
          is_new?: boolean | null;
          is_private?: boolean | null;
          legacy_id?: string;
          meta_data?: Json | null;
          name?: string;
          new_id?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_group_users: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          group_type: Database['recogito_etl']['Enums']['z_group_types'];
          id: string;
          import_id: string;
          is_archived: boolean | null;
          legacy_id: string;
          type_id: string;
          updated_at: string | null;
          updated_by: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          group_type: Database['recogito_etl']['Enums']['z_group_types'];
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          legacy_id: string;
          type_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          group_type?: Database['recogito_etl']['Enums']['z_group_types'];
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          legacy_id?: string;
          type_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      z_layer_contexts: {
        Row: {
          context_id: string;
          created_at: string | null;
          created_by: string | null;
          id: string;
          import_id: string;
          is_active_layer: boolean | null;
          is_archived: boolean | null;
          layer_id: string;
          legacy_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          context_id: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id: string;
          is_active_layer?: boolean | null;
          is_archived?: boolean | null;
          layer_id: string;
          legacy_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          context_id?: string;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id?: string;
          is_active_layer?: boolean | null;
          is_archived?: boolean | null;
          layer_id?: string;
          legacy_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_layer_groups: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          import_id: string;
          is_admin: boolean | null;
          is_archived: boolean | null;
          is_default: boolean | null;
          is_read_only: boolean | null;
          layer_id: string | null;
          legacy_id: string;
          name: string;
          role_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          import_id: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          layer_id?: string | null;
          legacy_id: string;
          name: string;
          role_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          import_id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          layer_id?: string | null;
          legacy_id?: string;
          name?: string;
          role_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_layers: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          document_id: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          legacy_id: string;
          name: string | null;
          project_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          document_id?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          legacy_id: string;
          name?: string | null;
          project_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          document_id?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          legacy_id?: string;
          name?: string | null;
          project_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_profiles: {
        Row: {
          accepted_eula: boolean | null;
          avatar_url: string | null;
          created_at: string | null;
          created_by: string | null;
          email: string | null;
          first_name: string | null;
          gdpr_optin: boolean | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          is_new: boolean | null;
          last_name: string | null;
          legacy_id: string;
          new_id: string | null;
          nickname: string | null;
          role:
            Database['recogito_etl']['Enums']['z_profile_role_types'] | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          accepted_eula?: boolean | null;
          avatar_url?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          email?: string | null;
          first_name?: string | null;
          gdpr_optin?: boolean | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          is_new?: boolean | null;
          last_name?: string | null;
          legacy_id: string;
          new_id?: string | null;
          nickname?: string | null;
          role?:
            Database['recogito_etl']['Enums']['z_profile_role_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          accepted_eula?: boolean | null;
          avatar_url?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          email?: string | null;
          first_name?: string | null;
          gdpr_optin?: boolean | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          is_new?: boolean | null;
          last_name?: string | null;
          legacy_id?: string;
          new_id?: string | null;
          nickname?: string | null;
          role?:
            Database['recogito_etl']['Enums']['z_profile_role_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_project_documents: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          document_id: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          legacy_id: string;
          project_id: string | null;
          sort: number | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          legacy_id: string;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          document_id?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          legacy_id?: string;
          project_id?: string | null;
          sort?: number | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_project_groups: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          import_id: string;
          is_admin: boolean | null;
          is_archived: boolean | null;
          is_default: boolean | null;
          is_read_only: boolean | null;
          legacy_id: string;
          name: string;
          project_id: string;
          role_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          import_id: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          legacy_id: string;
          name: string;
          project_id: string;
          role_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          import_id?: string;
          is_admin?: boolean | null;
          is_archived?: boolean | null;
          is_default?: boolean | null;
          is_read_only?: boolean | null;
          legacy_id?: string;
          name?: string;
          project_id?: string;
          role_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_projects: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          custom_css: string | null;
          description: string | null;
          document_view_right:
            Database['recogito_etl']['Enums']['z_document_view_type'] | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          is_locked: boolean | null;
          is_open_edit: boolean | null;
          is_open_join: boolean | null;
          legacy_id: string;
          name: string | null;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          custom_css?: string | null;
          description?: string | null;
          document_view_right?:
            Database['recogito_etl']['Enums']['z_document_view_type'] | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          is_locked?: boolean | null;
          is_open_edit?: boolean | null;
          is_open_join?: boolean | null;
          legacy_id: string;
          name?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          custom_css?: string | null;
          description?: string | null;
          document_view_right?:
            Database['recogito_etl']['Enums']['z_document_view_type'] | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          is_locked?: boolean | null;
          is_open_edit?: boolean | null;
          is_open_join?: boolean | null;
          legacy_id?: string;
          name?: string | null;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_tag_definitions: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          legacy_id: string;
          metadata: NonNullable<Json>;
          name: string;
          scope: Database['recogito_etl']['Enums']['z_tag_scope_types'];
          scope_id: string | null;
          target_type: Database['recogito_etl']['Enums']['z_tag_target_types'];
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          legacy_id: string;
          metadata?: NonNullable<Json>;
          name: string;
          scope: Database['recogito_etl']['Enums']['z_tag_scope_types'];
          scope_id?: string | null;
          target_type: Database['recogito_etl']['Enums']['z_tag_target_types'];
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          legacy_id?: string;
          metadata?: NonNullable<Json>;
          name?: string;
          scope?: Database['recogito_etl']['Enums']['z_tag_scope_types'];
          scope_id?: string | null;
          target_type?: Database['recogito_etl']['Enums']['z_tag_target_types'];
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_tags: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          legacy_id: string;
          tag_definition_id: string | null;
          target_id: string;
          updated_at: string | null;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          legacy_id: string;
          tag_definition_id?: string | null;
          target_id: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          legacy_id?: string;
          tag_definition_id?: string | null;
          target_id?: string;
          updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      z_targets: {
        Row: {
          annotation_id: string | null;
          conforms_to:
            | Database['recogito_etl']['Enums']['z_target_conforms_to_types']
            | null;
          created_at: string | null;
          created_by: string | null;
          id: string;
          import_id: string;
          is_archived: boolean | null;
          layer_id: string;
          legacy_id: string;
          selector_type:
            Database['recogito_etl']['Enums']['z_target_selector_types'] | null;
          updated_at: string | null;
          updated_by: string | null;
          value: string | null;
          version: number | null;
        };
        ComputedFields: never;
        Insert: {
          annotation_id?: string | null;
          conforms_to?:
            | Database['recogito_etl']['Enums']['z_target_conforms_to_types']
            | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id: string;
          is_archived?: boolean | null;
          layer_id: string;
          legacy_id: string;
          selector_type?:
            Database['recogito_etl']['Enums']['z_target_selector_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number | null;
        };
        Update: {
          annotation_id?: string | null;
          conforms_to?:
            | Database['recogito_etl']['Enums']['z_target_conforms_to_types']
            | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string;
          import_id?: string;
          is_archived?: boolean | null;
          layer_id?: string;
          legacy_id?: string;
          selector_type?:
            Database['recogito_etl']['Enums']['z_target_selector_types'] | null;
          updated_at?: string | null;
          updated_by?: string | null;
          value?: string | null;
          version?: number | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      load_rpc: { Args: { _import_id: string }; Returns: boolean };
      run_import_rpc: {
        Args: {
          _import_id: string;
          _job_id: string;
          _next_step: string;
          _rpc: string;
        };
        Returns: boolean;
      };
      transform_rpc: { Args: { _import_id: string }; Returns: boolean };
    };
    Enums: {
      z_body_formats: 'TextPlain' | 'TextHtml' | 'Quill';
      z_body_types: 'TextualBody';
      z_content_types_type:
        | 'text/markdown'
        | 'image/jpeg'
        | 'image/tiff'
        | 'image/png'
        | 'image/gif'
        | 'image/jp2'
        | 'application/pdf'
        | 'text/plain'
        | 'application/tei+xml'
        | 'application/xml'
        | 'text/xml';
      z_document_view_type: 'closed' | 'annotations' | 'notes';
      z_group_types: 'organization' | 'project' | 'layer';
      z_profile_role_types: 'admin' | 'teacher' | 'base_user';
      z_tag_scope_types: 'system' | 'organization' | 'project' | 'user';
      z_tag_target_types:
        'project' | 'group' | 'document' | 'context' | 'layer' | 'profile';
      z_target_conforms_to_types: 'Svg';
      z_target_selector_types: 'Fragment' | 'SvgSelector';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  storage: {
    Tables: {
      bucket_lifecycle_states: {
        Row: {
          bucket_id: string;
          claim_id: string | null;
          claim_until: string | null;
          continuation: Json | null;
          failure_count: number;
          generation: string | null;
          last_completed_at: string | null;
          last_error: Json | null;
          last_result: Json | null;
          last_started_at: string | null;
          last_success_at: string | null;
          next_run_at: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id: string;
          claim_id?: string | null;
          claim_until?: string | null;
          continuation?: Json | null;
          failure_count?: number;
          generation?: string | null;
          last_completed_at?: string | null;
          last_error?: Json | null;
          last_result?: Json | null;
          last_started_at?: string | null;
          last_success_at?: string | null;
          next_run_at?: string | null;
          updated_at?: string;
        };
        Update: {
          bucket_id?: string;
          claim_id?: string | null;
          claim_until?: string | null;
          continuation?: Json | null;
          failure_count?: number;
          generation?: string | null;
          last_completed_at?: string | null;
          last_error?: Json | null;
          last_result?: Json | null;
          last_started_at?: string | null;
          last_success_at?: string | null;
          next_run_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'bucket_lifecycle_states_bucket_id_fkey';
            columns: ['bucket_id'];
            isOneToOne: true;
            referencedRelation: 'buckets';
            referencedColumns: ['id'];
          },
        ];
      };
      buckets: {
        Row: {
          allowed_mime_types: string[] | null;
          avif_autodetection: boolean | null;
          created_at: string | null;
          file_size_limit: number | null;
          id: string;
          lifecycle_configuration: Json | null;
          lifecycle_configuration_generation: string | null;
          name: string;
          owner: string | null;
          owner_id: string | null;
          public: boolean | null;
          type: Database['storage']['Enums']['buckettype'];
          updated_at: string | null;
          versioning_status: string;
        };
        ComputedFields: never;
        Insert: {
          allowed_mime_types?: string[] | null;
          avif_autodetection?: boolean | null;
          created_at?: string | null;
          file_size_limit?: number | null;
          id: string;
          lifecycle_configuration?: Json | null;
          lifecycle_configuration_generation?: string | null;
          name: string;
          owner?: string | null;
          owner_id?: string | null;
          public?: boolean | null;
          type?: Database['storage']['Enums']['buckettype'];
          updated_at?: string | null;
          versioning_status?: string;
        };
        Update: {
          allowed_mime_types?: string[] | null;
          avif_autodetection?: boolean | null;
          created_at?: string | null;
          file_size_limit?: number | null;
          id?: string;
          lifecycle_configuration?: Json | null;
          lifecycle_configuration_generation?: string | null;
          name?: string;
          owner?: string | null;
          owner_id?: string | null;
          public?: boolean | null;
          type?: Database['storage']['Enums']['buckettype'];
          updated_at?: string | null;
          versioning_status?: string;
        };
        Relationships: [];
      };
      buckets_analytics: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          format: string;
          id: string;
          name: string;
          type: Database['storage']['Enums']['buckettype'];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          format?: string;
          id?: string;
          name: string;
          type?: Database['storage']['Enums']['buckettype'];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          format?: string;
          id?: string;
          name?: string;
          type?: Database['storage']['Enums']['buckettype'];
          updated_at?: string;
        };
        Relationships: [];
      };
      buckets_vectors: {
        Row: {
          created_at: string;
          id: string;
          type: Database['storage']['Enums']['buckettype'];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id: string;
          type?: Database['storage']['Enums']['buckettype'];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          type?: Database['storage']['Enums']['buckettype'];
          updated_at?: string;
        };
        Relationships: [];
      };
      iceberg_namespaces: {
        Row: {
          bucket_name: string;
          catalog_id: string;
          created_at: string;
          id: string;
          metadata: NonNullable<Json>;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_name: string;
          catalog_id: string;
          created_at?: string;
          id?: string;
          metadata?: NonNullable<Json>;
          name: string;
          updated_at?: string;
        };
        Update: {
          bucket_name?: string;
          catalog_id?: string;
          created_at?: string;
          id?: string;
          metadata?: NonNullable<Json>;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'iceberg_namespaces_catalog_id_fkey';
            columns: ['catalog_id'];
            isOneToOne: false;
            referencedRelation: 'buckets_analytics';
            referencedColumns: ['id'];
          },
        ];
      };
      iceberg_tables: {
        Row: {
          bucket_name: string;
          catalog_id: string;
          created_at: string;
          id: string;
          location: string;
          name: string;
          namespace_id: string;
          remote_table_id: string | null;
          shard_id: string | null;
          shard_key: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_name: string;
          catalog_id: string;
          created_at?: string;
          id?: string;
          location: string;
          name: string;
          namespace_id: string;
          remote_table_id?: string | null;
          shard_id?: string | null;
          shard_key?: string | null;
          updated_at?: string;
        };
        Update: {
          bucket_name?: string;
          catalog_id?: string;
          created_at?: string;
          id?: string;
          location?: string;
          name?: string;
          namespace_id?: string;
          remote_table_id?: string | null;
          shard_id?: string | null;
          shard_key?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'iceberg_tables_catalog_id_fkey';
            columns: ['catalog_id'];
            isOneToOne: false;
            referencedRelation: 'buckets_analytics';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'iceberg_tables_namespace_id_fkey';
            columns: ['namespace_id'];
            isOneToOne: false;
            referencedRelation: 'iceberg_namespaces';
            referencedColumns: ['id'];
          },
        ];
      };
      lifecycle_abandoned_artifacts: {
        Row: {
          attempted_at: string;
          bucket_id: string;
          key: string;
          name: string;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          attempted_at?: string;
          bucket_id: string;
          key: string;
          name: string;
          version?: string | null;
        };
        Update: {
          attempted_at?: string;
          bucket_id?: string;
          key?: string;
          name?: string;
          version?: string | null;
        };
        Relationships: [];
      };
      migrations: {
        Row: {
          executed_at: string | null;
          hash: string;
          id: number;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          executed_at?: string | null;
          hash: string;
          id: number;
          name: string;
        };
        Update: {
          executed_at?: string | null;
          hash?: string;
          id?: number;
          name?: string;
        };
        Relationships: [];
      };
      objects: {
        Row: {
          archived_at: string | null;
          bucket_id: string | null;
          created_at: string | null;
          id: string;
          is_delete_marker: boolean;
          is_versioned: boolean;
          last_accessed_at: string | null;
          metadata: Json | null;
          name: string | null;
          owner: string | null;
          owner_id: string | null;
          path_tokens: string[] | null;
          updated_at: string | null;
          user_metadata: Json | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          bucket_id?: string | null;
          created_at?: string | null;
          id?: string;
          is_delete_marker?: boolean;
          is_versioned?: boolean;
          last_accessed_at?: string | null;
          metadata?: Json | null;
          name?: string | null;
          owner?: string | null;
          owner_id?: string | null;
          path_tokens?: never;
          updated_at?: string | null;
          user_metadata?: Json | null;
          version?: string | null;
        };
        Update: {
          archived_at?: string | null;
          bucket_id?: string | null;
          created_at?: string | null;
          id?: string;
          is_delete_marker?: boolean;
          is_versioned?: boolean;
          last_accessed_at?: string | null;
          metadata?: Json | null;
          name?: string | null;
          owner?: string | null;
          owner_id?: string | null;
          path_tokens?: never;
          updated_at?: string | null;
          user_metadata?: Json | null;
          version?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'objects_bucketId_fkey';
            columns: ['bucket_id'];
            isOneToOne: false;
            referencedRelation: 'buckets';
            referencedColumns: ['id'];
          },
        ];
      };
      s3_multipart_uploads: {
        Row: {
          bucket_id: string;
          created_at: string;
          id: string;
          in_progress_size: number;
          key: string;
          metadata: Json | null;
          owner_id: string | null;
          upload_signature: string;
          user_metadata: Json | null;
          version: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id: string;
          created_at?: string;
          id: string;
          in_progress_size?: number;
          key: string;
          metadata?: Json | null;
          owner_id?: string | null;
          upload_signature: string;
          user_metadata?: Json | null;
          version: string;
        };
        Update: {
          bucket_id?: string;
          created_at?: string;
          id?: string;
          in_progress_size?: number;
          key?: string;
          metadata?: Json | null;
          owner_id?: string | null;
          upload_signature?: string;
          user_metadata?: Json | null;
          version?: string;
        };
        Relationships: [
          {
            foreignKeyName: 's3_multipart_uploads_bucket_id_fkey';
            columns: ['bucket_id'];
            isOneToOne: false;
            referencedRelation: 'buckets';
            referencedColumns: ['id'];
          },
        ];
      };
      s3_multipart_uploads_parts: {
        Row: {
          bucket_id: string;
          created_at: string;
          etag: string;
          id: string;
          key: string;
          owner_id: string | null;
          part_number: number;
          size: number;
          upload_id: string;
          version: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id: string;
          created_at?: string;
          etag: string;
          id?: string;
          key: string;
          owner_id?: string | null;
          part_number: number;
          size?: number;
          upload_id: string;
          version: string;
        };
        Update: {
          bucket_id?: string;
          created_at?: string;
          etag?: string;
          id?: string;
          key?: string;
          owner_id?: string | null;
          part_number?: number;
          size?: number;
          upload_id?: string;
          version?: string;
        };
        Relationships: [
          {
            foreignKeyName: 's3_multipart_uploads_parts_bucket_id_fkey';
            columns: ['bucket_id'];
            isOneToOne: false;
            referencedRelation: 'buckets';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 's3_multipart_uploads_parts_upload_id_fkey';
            columns: ['upload_id'];
            isOneToOne: false;
            referencedRelation: 's3_multipart_uploads';
            referencedColumns: ['id'];
          },
        ];
      };
      vector_indexes: {
        Row: {
          bucket_id: string;
          created_at: string;
          data_type: string;
          dimension: number;
          distance_metric: string;
          id: string;
          metadata_configuration: Json | null;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id: string;
          created_at?: string;
          data_type: string;
          dimension: number;
          distance_metric: string;
          id?: string;
          metadata_configuration?: Json | null;
          name: string;
          updated_at?: string;
        };
        Update: {
          bucket_id?: string;
          created_at?: string;
          data_type?: string;
          dimension?: number;
          distance_metric?: string;
          id?: string;
          metadata_configuration?: Json | null;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'vector_indexes_bucket_id_fkey';
            columns: ['bucket_id'];
            isOneToOne: false;
            referencedRelation: 'buckets_vectors';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      allow_any_operation: {
        Args: { expected_operations: string[] };
        Returns: boolean;
      };
      allow_only_operation: {
        Args: { expected_operation: string };
        Returns: boolean;
      };
      can_insert_object: {
        Args: { bucketid: string; metadata: Json; name: string; owner: string };
        Returns: undefined;
      };
      delete_lifecycle_objects: {
        Args: { object_ids: string[] };
        Returns: {
          id: string;
          is_delete_marker: boolean;
          metadata: Json;
        }[];
      };
      extension: { Args: { name: string }; Returns: string };
      filename: { Args: { name: string }; Returns: string };
      foldername: { Args: { name: string }; Returns: string[] };
      get_common_prefix: {
        Args: { p_delimiter: string; p_key: string; p_prefix: string };
        Returns: string;
      };
      get_size_by_bucket: {
        Args: { delete_markers?: string; noncurrent_versions?: string };
        Returns: {
          bucket_id: string;
          size: number;
        }[];
      };
      list_multipart_uploads_with_delimiter: {
        Args: {
          bucket_id: string;
          delimiter_param: string;
          max_keys?: number;
          next_key_token?: string;
          next_upload_token?: string;
          prefix_param: string;
          raw_prefix_param?: string;
        };
        Returns: {
          created_at: string;
          id: string;
          key: string;
        }[];
      };
      list_objects_with_delimiter: {
        Args: {
          _bucket_id: string;
          delete_markers?: string;
          delimiter_param: string;
          max_keys?: number;
          next_token?: string;
          next_token_archived_at?: string;
          next_token_version?: string;
          noncurrent_versions?: string;
          prefix_param: string;
          sort_order?: string;
          start_after?: string;
        };
        Returns: {
          archived_at: string;
          created_at: string;
          id: string;
          is_delete_marker: boolean;
          is_versioned: boolean;
          last_accessed_at: string;
          metadata: Json;
          name: string;
          updated_at: string;
          version: string;
        }[];
      };
      operation: { Args: Record<PropertyKey, never>; Returns: string };
      reconcile_lifecycle_state: {
        Args: { policy_changed: boolean; target_bucket_id: string };
        Returns: undefined;
      };
      search: {
        Args: {
          bucketname: string;
          delete_markers?: string;
          levels?: number;
          limits?: number;
          noncurrent_versions?: string;
          offsets?: number;
          prefix: string;
          search?: string;
          sortcolumn?: string;
          sortorder?: string;
        };
        Returns: {
          archived_at: string;
          created_at: string;
          id: string;
          is_delete_marker: boolean;
          is_versioned: boolean;
          last_accessed_at: string;
          metadata: Json;
          name: string;
          updated_at: string;
          version: string;
        }[];
      };
      search_by_timestamp: {
        Args: {
          delete_markers?: string;
          noncurrent_versions?: string;
          p_bucket_id: string;
          p_level: number;
          p_limit: number;
          p_prefix: string;
          p_sort_column: string;
          p_sort_column_after: string;
          p_sort_order: string;
          p_start_after: string;
          p_start_after_version?: string;
        };
        Returns: {
          archived_at: string;
          created_at: string;
          id: string;
          is_delete_marker: boolean;
          is_versioned: boolean;
          key: string;
          last_accessed_at: string;
          metadata: Json;
          name: string;
          updated_at: string;
          version: string;
        }[];
      };
      search_v2: {
        Args: {
          bucket_name: string;
          delete_markers?: string;
          levels?: number;
          limits?: number;
          noncurrent_versions?: string;
          prefix: string;
          sort_column?: string;
          sort_column_after?: string;
          sort_order?: string;
          start_after?: string;
          start_after_archived_at?: string;
          start_after_is_continuation?: boolean;
          start_after_version?: string;
        };
        Returns: {
          archived_at: string;
          created_at: string;
          id: string;
          is_delete_marker: boolean;
          is_versioned: boolean;
          key: string;
          last_accessed_at: string;
          metadata: Json;
          name: string;
          updated_at: string;
          version: string;
        }[];
      };
    };
    Enums: {
      buckettype: 'STANDARD' | 'ANALYTICS' | 'VECTOR';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      action_types: ['INFO', 'ERROR'],
      activation_types: ['cron', 'direct_call'],
      body_formats: ['TextPlain', 'TextHtml', 'Quill'],
      body_types: ['TextualBody'],
      content_types_type: [
        'text/markdown',
        'image/jpeg',
        'image/tiff',
        'image/png',
        'image/gif',
        'image/jp2',
        'application/pdf',
        'text/plain',
        'application/tei+xml',
        'application/xml',
        'text/xml',
      ],
      context_role_type: ['admin', 'default'],
      default_group_types: ['project', 'layer'],
      document_view_type: ['closed', 'annotations', 'notes'],
      group_types: ['organization', 'project', 'layer'],
      invite_option: ['accept', 'ignore'],
      job_statuses: ['INITIALIZING', 'PROCESSING', 'COMPLETE', 'ERROR'],
      job_types: ['EXPORT', 'IMPORT'],
      operation_types: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'],
      profile_role_types: ['admin', 'teacher', 'base_user'],
      tag_scope_types: ['system', 'organization', 'project', 'user'],
      tag_target_types: [
        'project',
        'group',
        'document',
        'context',
        'layer',
        'profile',
      ],
      target_conforms_to_types: ['Svg'],
      target_selector_types: ['Fragment', 'SvgSelector'],
    },
  },
  recogito_etl: {
    Enums: {
      z_body_formats: ['TextPlain', 'TextHtml', 'Quill'],
      z_body_types: ['TextualBody'],
      z_content_types_type: [
        'text/markdown',
        'image/jpeg',
        'image/tiff',
        'image/png',
        'image/gif',
        'image/jp2',
        'application/pdf',
        'text/plain',
        'application/tei+xml',
        'application/xml',
        'text/xml',
      ],
      z_document_view_type: ['closed', 'annotations', 'notes'],
      z_group_types: ['organization', 'project', 'layer'],
      z_profile_role_types: ['admin', 'teacher', 'base_user'],
      z_tag_scope_types: ['system', 'organization', 'project', 'user'],
      z_tag_target_types: [
        'project',
        'group',
        'document',
        'context',
        'layer',
        'profile',
      ],
      z_target_conforms_to_types: ['Svg'],
      z_target_selector_types: ['Fragment', 'SvgSelector'],
    },
  },
  storage: {
    Enums: {
      buckettype: ['STANDARD', 'ANALYTICS', 'VECTOR'],
    },
  },
} as const;
