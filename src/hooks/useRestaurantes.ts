import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, type Restaurante, type Item, type Categoria, type ItemMatch } from '../lib/supabase';

// ============ RESTAURANTES ============

interface RestaurantesFilters {
  q?: string;
  sem_ifood?: boolean;
  so_com_problema?: boolean;
  order?: 'problems_desc' | 'items_desc' | 'name_asc' | 'updated_desc';
}

const buildRestaurantesQuery = (filters: RestaurantesFilters) => {
  let query = supabase
    .from('restaurantes')
    .select('*');

  if (filters.q) {
    query = query.or(`nome.ilike.%${filters.q}%,id.eq.${filters.q}`);
  }

  if (filters.sem_ifood) {
    query = query.or('ifood_uuid.is.null,ifood_link.is.null');
  }

  // Ordenação
  switch (filters.order) {
    case 'name_asc':
      query = query.order('nome', { ascending: true });
      break;
    case 'updated_desc':
      query = query.order('updated_at', { ascending: false });
      break;
    default:
      query = query.order('nome', { ascending: true });
  }

  return query;
};

export const useRestaurantes = (filters: RestaurantesFilters = {}) => {
  return useQuery({
    queryKey: ['restaurantes', filters],
    queryFn: async () => {
      const query = buildRestaurantesQuery(filters);
      const { data, error } = await query;
      
      if (error) throw error;
      
      // Buscar contagens de itens para cada restaurante
      const restaurantes = data as Restaurante[];
      
      // Buscar todas as categorias dos restaurantes
      const { data: categoriasData } = await supabase
        .from('categorias')
        .select('id, restaurante_id');
      
      // Buscar todos os itens com suas flags
      const { data: itensData } = await supabase
        .from('itens')
        .select('id, categoria_id, imagem_url, descricao, precos(valor)');
      
      // Calcular estatísticas
      return restaurantes.map(r => {
        const cats = categoriasData?.filter(c => c.restaurante_id === r.id) || [];
        const catsIds = cats.map(c => c.id);
        const itens = itensData?.filter(i => catsIds.includes(i.categoria_id)) || [];
        
        const semFoto = itens.filter(i => !i.imagem_url).length;
        const semDesc = itens.filter(i => !i.descricao || i.descricao.trim() === '').length;
        const semPreco = itens.filter(i => {
          const precos = i.precos as unknown as { valor?: number }[] || [];
          return precos.length === 0 || precos.every(p => !p.valor);
        }).length;
        
        return {
          ...r,
          total_categorias: cats.length,
          total_itens_geraldo: itens.length,
          itens_sem_foto_geraldo: semFoto,
          itens_sem_desc_geraldo: semDesc,
          itens_sem_preco_geraldo: semPreco,
        };
      }).filter(r => {
        if (filters.so_com_problema) {
          return (r.itens_sem_foto_geraldo || 0) > 0 || 
                 (r.itens_sem_desc_geraldo || 0) > 0 || 
                 (r.itens_sem_preco_geraldo || 0) > 0;
        }
        return true;
      }).sort((a, b) => {
        if (filters.order === 'problems_desc') {
          const problemsA = (a.itens_sem_foto_geraldo || 0) + (a.itens_sem_desc_geraldo || 0) + (a.itens_sem_preco_geraldo || 0);
          const problemsB = (b.itens_sem_foto_geraldo || 0) + (b.itens_sem_desc_geraldo || 0) + (b.itens_sem_preco_geraldo || 0);
          return problemsB - problemsA;
        }
        if (filters.order === 'items_desc') {
          return (b.total_itens_geraldo || 0) - (a.total_itens_geraldo || 0);
        }
        return 0;
      });
    },
  });
};

export const useRestaurante = (id: number) => {
  return useQuery({
    queryKey: ['restaurante', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurantes')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Restaurante;
    },
    enabled: !!id,
  });
};

// ============ CATEGORIAS ============

export const useCategoriasByRestaurante = (restauranteId: number) => {
  return useQuery({
    queryKey: ['categorias', restauranteId],
    queryFn: async () => {
      const { data: categoriasData, error: catError } = await supabase
        .from('categorias')
        .select('*')
        .eq('restaurante_id', restauranteId);
      
      if (catError) throw catError;
      
      const categorias = categoriasData as Categoria[];
      const catsIds = categorias.map(c => c.id);
      
      // Buscar itens de todas as categorias
      const { data: itensData } = await supabase
        .from('itens')
        .select('id, categoria_id, imagem_url, descricao, precos(valor)')
        .in('categoria_id', catsIds);
      
      return categorias.map(c => {
        const itens = itensData?.filter(i => i.categoria_id === c.id) || [];
        const semFoto = itens.filter(i => !i.imagem_url).length;
        const semDesc = itens.filter(i => !i.descricao || i.descricao.trim() === '').length;
        const semPreco = itens.filter(i => {
          const precos = i.precos as unknown as { valor?: number }[] || [];
          return precos.length === 0 || precos.every(p => !p.valor);
        }).length;
        
        return {
          ...c,
          total_itens: itens.length,
          itens_sem_foto: semFoto,
          itens_sem_desc: semDesc,
          itens_sem_preco: semPreco,
        };
      });
    },
    enabled: !!restauranteId,
  });
};

// ============ ITENS ============

interface ItensFilters {
  restaurante_id?: number;
  categoria_id?: number;
  q?: string;
  sem_foto?: boolean | null;
  sem_desc?: boolean | null;
  sem_preco?: boolean | null;
  page?: number;
  pageSize?: number;
}

export const useItens = (filters: ItensFilters = {}) => {
  return useQuery({
    queryKey: ['itens', filters],
    queryFn: async () => {
      let query = supabase
        .from('itens')
        .select('*, categoria: categorias(*), precos(*)');

      if (filters.categoria_id) {
        query = query.eq('categoria_id', filters.categoria_id);
      }

      if (filters.q) {
        query = query.or(`nome.ilike.%${filters.q}%,descricao.ilike.%${filters.q}%,origem_id.eq.${filters.q}`);
      }

      // Paginação
      const page = filters.page || 1;
      const pageSize = filters.pageSize || 50;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      
      query = query.range(from, to);
      query = query.order('nome', { ascending: true });

      const { data, error } = await query;
      if (error) throw error;

      let itens = data as Item[];

      // Aplicar filtros de flags localmente (já que envolvem relações)
      if (filters.sem_foto !== undefined && filters.sem_foto !== null) {
        itens = itens.filter(i => filters.sem_foto ? !i.imagem_url : !!i.imagem_url);
      }
      if (filters.sem_desc !== undefined && filters.sem_desc !== null) {
        itens = itens.filter(i => filters.sem_desc ? !i.descricao : !!i.descricao);
      }
      if (filters.sem_preco !== undefined && filters.sem_preco !== null) {
        itens = itens.filter(i => {
          const precos = i.precos || [];
          const hasPreco = precos.some(p => p.valor !== undefined && p.valor !== null);
          return filters.sem_preco ? !hasPreco : hasPreco;
        });
      }

      return itens;
    },
  });
};

export const useItensByRestaurante = (restauranteId: number, categoriaId?: number) => {
  return useQuery({
    queryKey: ['itens', 'restaurante', restauranteId, categoriaId],
    queryFn: async () => {
      // Primeiro buscar categorias do restaurante
      const { data: categoriasData } = await supabase
        .from('categorias')
        .select('id')
        .eq('restaurante_id', restauranteId);
      
      const catsIds = categoriasData?.map(c => c.id) || [];
      if (catsIds.length === 0) return [];

      let query = supabase
        .from('itens')
        .select('*, categoria: categorias(*), precos(*)');
      
      if (categoriaId) {
        query = query.eq('categoria_id', categoriaId);
      } else {
        query = query.in('categoria_id', catsIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Item[];
    },
    enabled: !!restauranteId,
  });
};

// ============ MATCHES ============

interface MatchesFilters {
  restaurante_id?: number;
  status?: string[];
  confianca_min?: number;
  match_por?: string[];
}

export const useItemMatches = (filters: MatchesFilters = {}) => {
  return useQuery({
    queryKey: ['item_matches', filters],
    queryFn: async () => {
      let query = supabase
        .from('item_matches')
        .select('*, item_geraldo: itens(*), item_ifood: itens(*)');

      if (filters.restaurante_id) {
        query = query.eq('restaurante_id', filters.restaurante_id);
      }

      if (filters.status && filters.status.length > 0) {
        query = query.in('status', filters.status);
      }

      if (filters.confianca_min !== undefined) {
        query = query.gte('confianca', filters.confianca_min);
      }

      if (filters.match_por && filters.match_por.length > 0) {
        query = query.in('match_por', filters.match_por);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as ItemMatch[];
    },
  });
};

export const useUpdateMatchStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const { data, error } = await supabase
        .from('item_matches')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['item_matches'] });
    },
  });
};
