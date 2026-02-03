import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types baseados no schema
export interface Restaurante {
  id: number;
  geraldo_id?: number;
  ifood_uuid?: string;
  nome: string;
  avatar_url?: string;
  telefones?: string;
  celulares?: string;
  geraldo_link?: string;
  vitrine_link?: string;
  ifood_link?: string;
  created_at?: string;
  updated_at?: string;
  // Campos calculados
  total_categorias?: number;
  total_itens_geraldo?: number;
  itens_sem_foto_geraldo?: number;
  itens_sem_desc_geraldo?: number;
  itens_sem_preco_geraldo?: number;
  matches_confirmados?: number;
  matches_auto?: number;
  matches_sem_match?: number;
}

export interface Categoria {
  id: number;
  restaurante_id: number;
  origem?: string;
  origem_id?: string;
  nome: string;
  status?: number;
  created_at?: string;
  updated_at?: string;
  // Campos calculados
  total_itens?: number;
  itens_sem_foto?: number;
  itens_sem_desc?: number;
  itens_sem_preco?: number;
}

export interface Item {
  id: number;
  categoria_id: number;
  origem_id?: string;
  nome: string;
  descricao?: string;
  imagem_url?: string;
  created_at?: string;
  updated_at?: string;
  // Relações
  categoria?: Categoria;
  restaurante?: Restaurante;
  precos?: Preco[];
  // Flags calculadas
  sem_foto?: boolean;
  sem_desc?: boolean;
  sem_preco?: boolean;
}

export interface Preco {
  id: number;
  item_id: number;
  tamanho_nome?: string;
  valor?: number;
}

export interface Tamanho {
  id: number;
  categoria_id: number;
  origem_id?: number;
  nome: string;
  status?: number;
  ordem?: number;
}

export interface ItemMatch {
  id: number;
  restaurante_id: number;
  item_geraldo_id: number;
  item_ifood_id?: number;
  confianca: number;
  status: 'auto' | 'confirmado' | 'rejeitado' | 'sem_match';
  match_por?: string;
  created_at?: string;
  updated_at?: string;
  // Relações
  item_geraldo?: Item;
  item_ifood?: Item;
}

export interface SyncLog {
  id: number;
  restaurante_id?: number;
  origem?: string;
  status?: string;
  registros?: number;
  detalhes?: Record<string, unknown>;
  created_at?: string;
}
