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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      auditoria: {
        Row: {
          acao: string
          ator: string | null
          detalhe: Json | null
          em: string
          entidade: string
          entidade_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          acao: string
          ator?: string | null
          detalhe?: Json | null
          em?: string
          entidade: string
          entidade_id?: string | null
          id?: never
        }
        Update: {
          acao?: string
          ator?: string | null
          detalhe?: Json | null
          em?: string
          entidade?: string
          entidade_id?: string | null
          id?: never
        }
        Relationships: []
      }
      coordenadores_local: {
        Row: {
          local_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          local_id: string
          user_id: string
        }
        Update: {
          local_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordenadores_local_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais"
            referencedColumns: ["id"]
          },
        ]
      }
      entregas_avulsas: {
        Row: {
          confirmada_em: string | null
          criado_em: string
          id: string
          necessidade_id: string
          observacao: string | null
          quantidade: number
          registrado_por: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          confirmada_em?: string | null
          criado_em?: string
          id?: string
          necessidade_id: string
          observacao?: string | null
          quantidade: number
          registrado_por?: string | null
          status?: string
        }
        Update: {
          confirmada_em?: string | null
          criado_em?: string
          id?: string
          necessidade_id?: string
          observacao?: string | null
          quantidade?: number
          registrado_por?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "entregas_avulsas_necessidade_id_fkey"
            columns: ["necessidade_id"]
            isOneToOne: false
            referencedRelation: "necessidades"
            referencedColumns: ["id"]
          },
        ]
      }
      inscricoes_tarefa: {
        Row: {
          codigo: string
          criado_em: string
          id: string
          presente_em: string | null
          status: string
          tarefa_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          criado_em?: string
          id?: string
          presente_em?: string | null
          status?: string
          tarefa_id: string
          user_id: string
        }
        Update: {
          codigo?: string
          criado_em?: string
          id?: string
          presente_em?: string | null
          status?: string
          tarefa_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inscricoes_tarefa_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      locais: {
        Row: {
          autor_nome: string | null
          codigo_lora: string | null
          criado_em: string
          criado_por: string | null
          endereco: string | null
          fonte: string | null
          foto_path: string | null
          id: string
          lat: number | null
          lng: number | null
          nome: string
          origem: string
          selo: string
          status: string
          tipo: string
          travado_pela_dc: boolean
          verificado_em: string | null
        }
        ComputedFields: never
        Insert: {
          autor_nome?: string | null
          codigo_lora?: string | null
          criado_em?: string
          criado_por?: string | null
          endereco?: string | null
          fonte?: string | null
          foto_path?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          nome: string
          origem?: string
          selo?: string
          status?: string
          tipo: string
          travado_pela_dc?: boolean
          verificado_em?: string | null
        }
        Update: {
          autor_nome?: string | null
          codigo_lora?: string | null
          criado_em?: string
          criado_por?: string | null
          endereco?: string | null
          fonte?: string | null
          foto_path?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          nome?: string
          origem?: string
          selo?: string
          status?: string
          tipo?: string
          travado_pela_dc?: boolean
          verificado_em?: string | null
        }
        Relationships: []
      }
      necessidades: {
        Row: {
          categoria: string
          criado_em: string
          entregue: number
          fonte: string | null
          id: string
          item: string
          local_id: string
          meta: number
          origem: string
          reservado: number
          status: string
          travado_pela_dc: boolean
          urgente: boolean
          validade: string
          verificado_em: string | null
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          criado_em?: string
          entregue?: number
          fonte?: string | null
          id?: string
          item: string
          local_id: string
          meta: number
          origem?: string
          reservado?: number
          status?: string
          travado_pela_dc?: boolean
          urgente?: boolean
          validade: string
          verificado_em?: string | null
        }
        Update: {
          categoria?: string
          criado_em?: string
          entregue?: number
          fonte?: string | null
          id?: string
          item?: string
          local_id?: string
          meta?: number
          origem?: string
          reservado?: number
          status?: string
          travado_pela_dc?: boolean
          urgente?: boolean
          validade?: string
          verificado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "necessidades_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bloqueado_de_criar: boolean
          criado_em: string
          id: string
          nome: string | null
          papel: string
        }
        ComputedFields: never
        Insert: {
          bloqueado_de_criar?: boolean
          criado_em?: string
          id: string
          nome?: string | null
          papel?: string
        }
        Update: {
          bloqueado_de_criar?: boolean
          criado_em?: string
          id?: string
          nome?: string | null
          papel?: string
        }
        Relationships: []
      }
      reservas: {
        Row: {
          codigo: string
          criado_em: string
          entregue_em: string | null
          expira_em: string
          id: string
          necessidade_id: string
          quantidade: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          criado_em?: string
          entregue_em?: string | null
          expira_em?: string
          id?: string
          necessidade_id: string
          quantidade: number
          status?: string
          user_id: string
        }
        Update: {
          codigo?: string
          criado_em?: string
          entregue_em?: string | null
          expira_em?: string
          id?: string
          necessidade_id?: string
          quantidade?: number
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservas_necessidade_id_fkey"
            columns: ["necessidade_id"]
            isOneToOne: false
            referencedRelation: "necessidades"
            referencedColumns: ["id"]
          },
        ]
      }
      sinais: {
        Row: {
          chave: string
          criado_em: string
          explicacao: string
          id: string
          ids: string[]
          origem: string
          status: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          criado_em?: string
          explicacao: string
          id?: string
          ids: string[]
          origem?: string
          status?: string
          tipo: string
        }
        Update: {
          chave?: string
          criado_em?: string
          explicacao?: string
          id?: string
          ids?: string[]
          origem?: string
          status?: string
          tipo?: string
        }
        Relationships: []
      }
      tarefas: {
        Row: {
          criado_em: string
          fim: string
          id: string
          inicio: string
          inscritas: number
          local_id: string
          origem: string
          status: string
          titulo: string
          vagas: number
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          fim: string
          id?: string
          inicio: string
          inscritas?: number
          local_id: string
          origem?: string
          status?: string
          titulo: string
          vagas: number
        }
        Update: {
          criado_em?: string
          fim?: string
          id?: string
          inicio?: string
          inscritas?: number
          local_id?: string
          origem?: string
          status?: string
          titulo?: string
          vagas?: number
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locais"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      alterar_status_local: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      alterar_status_necessidade: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      cadastrar_informante: {
        Args: {
          p_consentimento: boolean
          p_cpf: string
          p_nome: string
          p_telefone: string
        }
        Returns: undefined
      }
      cancelar_inscricao: { Args: { p_inscricao: string }; Returns: undefined }
      cancelar_reserva: { Args: { p_reserva: string }; Returns: undefined }
      confirmar_avulsas: { Args: { p_ids: string[] }; Returns: number }
      confirmar_entrega: {
        Args: { p_codigo: string }
        Returns: {
          item_nome: string
          qtd_confirmada: number
          total_entregue: number
          total_meta: number
        }[]
      }
      criar_local: {
        Args: {
          p_endereco: string
          p_foto_path: string
          p_lat: number
          p_lng: number
          p_nome: string
          p_tipo: string
        }
        Returns: string
      }
      criar_necessidade: {
        Args: {
          p_categoria: string
          p_item: string
          p_local: string
          p_meta: number
          p_urgente?: boolean
          p_validade: string
        }
        Returns: string
      }
      criar_tarefa: {
        Args: {
          p_fim: string
          p_inicio: string
          p_local: string
          p_titulo: string
          p_vagas: number
        }
        Returns: string
      }
      definir_origem: {
        Args: {
          p_entidade: string
          p_fonte?: string
          p_id: string
          p_origem: string
        }
        Returns: undefined
      }
      definir_papel: {
        Args: { p_papel: string; p_user: string }
        Returns: undefined
      }
      desbloquear_criacao: { Args: { p_user: string }; Returns: undefined }
      editar_local: {
        Args: {
          p_endereco: string
          p_id: string
          p_nome: string
          p_selo: string
        }
        Returns: undefined
      }
      editar_necessidade: {
        Args: {
          p_id: string
          p_item: string
          p_meta: number
          p_validade: string
        }
        Returns: undefined
      }
      excluir_meus_dados: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      fazer_checkin: {
        Args: { p_codigo: string }
        Returns: {
          presentes: number
          titulo_tarefa: string
          vagas_total: number
        }[]
      }
      inscrever_tarefa: {
        Args: { p_tarefa: string }
        Returns: {
          codigo_inscricao: string
          inscricao_id: string
        }[]
      }
      liberar_reservas_vencidas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      listar_informantes_pendentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          r_criado_em: string
          r_nome: string
          r_telefone: string
          r_user: string
        }[]
      }
      lora_necessidade: {
        Args: {
          p_codigo: string
          p_item: string
          p_meta: number
          p_urgente?: boolean
        }
        Returns: string
      }
      lora_novo: {
        Args: { p_endereco: string; p_nome: string; p_tipo: string }
        Returns: string
      }
      lora_ok: { Args: { p_codigo: string; p_item: string }; Returns: number }
      lora_tarefa: {
        Args: {
          p_codigo: string
          p_inicio: string
          p_titulo: string
          p_vagas: number
        }
        Returns: string
      }
      meu_cadastro: {
        Args: Record<PropertyKey, never>
        Returns: {
          r_cpf_mascarado: string
          r_nome: string
          r_telefone: string
          r_verificacao: string
        }[]
      }
      confirmar_local_comunidade: {
        Args: {
          p_foto_path: string
          p_lat: number
          p_lng: number
          p_local: string
        }
        Returns: string
      }
      fotos_a_apagar: {
        Args: Record<PropertyKey, never>
        Returns: {
          r_bucket: string
          r_caminho: string
        }[]
      }
      fotos_apagadas: {
        Args: { p_caminhos: string[] }
        Returns: undefined
      }
      remover_foto_local: {
        Args: { p_local: string; p_motivo: string }
        Returns: undefined
      }
      local_completo: {
        Args: { p_local: string }
        Returns: {
          r_endereco: string
          r_lat: number
          r_lng: number
        }[]
      }
      ponto_coleta_mais_proximo: {
        Args: { p_lat: number; p_lng: number }
        Returns: {
          r_distancia_km: number
          r_endereco: string
          r_lat: number
          r_lng: number
          r_local: string
          r_nome: string
        }[]
      }
      necessidades_ativas: {
        Args: { p_lat?: number; p_lng?: number }
        Returns: {
          distancia_km: number
          item_nome: string
          local_id: string
          meta_total: number
          necessidade_id: string
          origem: string
          qtd_entregue: number
          qtd_reservada: number
          saldo: number
          urgente: boolean
          validade_em: string
        }[]
      }
      painel_publico: {
        Args: Record<PropertyKey, never>
        Returns: {
          r_abertas: number
          r_entregue: number
          r_local: string
          r_meta: number
          r_nome: string
          r_origem: string
          r_reservado: number
          r_tipo: string
        }[]
      }
      registrar_entrada_avulsa: {
        Args: {
          p_necessidade: string
          p_observacao?: string
          p_quantidade: number
        }
        Returns: string
      }
      registrar_sinais: { Args: { p_sinais: Json }; Returns: number }
      reservar: {
        Args: { p_necessidade: string; p_quantidade: number }
        Returns: {
          codigo_reserva: string
          reserva_id: string
        }[]
      }
      ver_cpf_informante: {
        Args: { p_motivo: string; p_user: string }
        Returns: string
      }
      verificar_informante: {
        Args: { p_aprovar: boolean; p_user: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
