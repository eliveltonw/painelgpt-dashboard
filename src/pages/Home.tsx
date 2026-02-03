import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRestaurantes } from '../hooks/useRestaurantes';
import { RestaurantCard } from '../components/RestaurantCard';
import { KpiCard } from '../components/KpiCard';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { 
  Store, 
  Image, 
  FileText, 
  DollarSign,
  RefreshCw,
  X,
  AlertTriangle,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { formatNumber } from '../lib/utils';
import type { Restaurante } from '../lib/supabase';

type FilterType = 'all' | 'sem_foto' | 'sem_desc' | 'sem_preco' | 'sem_ifood';

export function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [orderBy, setOrderBy] = useState<'problems_desc' | 'items_desc' | 'name_asc'>('problems_desc');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedRestaurante, setSelectedRestaurante] = useState<Restaurante | null>(null);

  const filters = useMemo(() => ({
    q: search || undefined,
    sem_ifood: activeFilter === 'sem_ifood',
    so_com_problema: activeFilter !== 'all' && activeFilter !== 'sem_ifood',
    order: orderBy,
  }), [search, activeFilter, orderBy]);

  const { data: restaurantes, isLoading, refetch } = useRestaurantes(filters);

  // Calcular KPIs
  const kpis = useMemo(() => {
    if (!restaurantes) return { total: 0, semIfood: 0, semFoto: 0, semDesc: 0, semPreco: 0 };
    
    return {
      total: restaurantes.length,
      semIfood: restaurantes.filter(r => !r.ifood_uuid).length,
      semFoto: restaurantes.reduce((acc, r) => acc + (r.itens_sem_foto_geraldo || 0), 0),
      semDesc: restaurantes.reduce((acc, r) => acc + (r.itens_sem_desc_geraldo || 0), 0),
      semPreco: restaurantes.reduce((acc, r) => acc + (r.itens_sem_preco_geraldo || 0), 0),
    };
  }, [restaurantes]);

  const handleKpiClick = (filter: FilterType) => {
    setActiveFilter(activeFilter === filter ? 'all' : filter);
  };

  const clearFilters = () => {
    setSearch('');
    setActiveFilter('all');
    setOrderBy('problems_desc');
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Restaurantes</h1>
              <p className="text-gray-500 mt-1">
                {isLoading ? 'Carregando...' : `${formatNumber(kpis.total)} restaurantes monitorados`}
              </p>
            </div>
            <Button 
              variant="outline" 
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={() => refetch()}
              isLoading={isLoading}
            >
              Atualizar
            </Button>
          </div>

          {/* KPIs */}
          <div className="mt-6 grid grid-cols-5 gap-4">
            <KpiCard
              title="Total Restaurantes"
              value={kpis.total}
              icon={Store}
              variant="default"
              onClick={() => handleKpiClick('all')}
              isActive={activeFilter === 'all'}
            />
            <KpiCard
              title="Sem iFood"
              value={kpis.semIfood}
              icon={AlertTriangle}
              variant="warning"
              onClick={() => handleKpiClick('sem_ifood')}
              isActive={activeFilter === 'sem_ifood'}
            />
            <KpiCard
              title="Itens sem Foto"
              value={kpis.semFoto}
              icon={Image}
              variant="danger"
              onClick={() => handleKpiClick('sem_foto')}
              isActive={activeFilter === 'sem_foto'}
            />
            <KpiCard
              title="Itens sem Descrição"
              value={kpis.semDesc}
              icon={FileText}
              variant="warning"
              onClick={() => handleKpiClick('sem_desc')}
              isActive={activeFilter === 'sem_desc'}
            />
            <KpiCard
              title="Itens sem Preço"
              value={kpis.semPreco}
              icon={DollarSign}
              variant="warning"
              onClick={() => handleKpiClick('sem_preco')}
              isActive={activeFilter === 'sem_preco'}
            />
          </div>

          {/* Filtros */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 max-w-md">
              <Input
                placeholder="Buscar por nome ou ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-48">
              <Select
                value={orderBy}
                onChange={(e) => setOrderBy(e.target.value as typeof orderBy)}
                options={[
                  { value: 'problems_desc', label: 'Mais problemas' },
                  { value: 'items_desc', label: 'Mais itens' },
                  { value: 'name_asc', label: 'Nome (A-Z)' },
                ]}
              />
            </div>
            {(search || activeFilter !== 'all') && (
              <Button variant="ghost" leftIcon={<X className="w-4 h-4" />} onClick={clearFilters}>
                Limpar filtros
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Lista de Restaurantes */}
      <div className="p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
            <p className="mt-4 text-gray-500">Carregando restaurantes...</p>
          </div>
        ) : restaurantes?.length === 0 ? (
          <div className="text-center py-12">
            <Store className="w-12 h-12 mx-auto text-gray-300" />
            <p className="mt-4 text-gray-500">Nenhum restaurante encontrado</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {restaurantes?.map((restaurante) => (
              <RestaurantCard
                key={restaurante.id}
                restaurante={restaurante}
                onClick={() => setSelectedRestaurante(restaurante)}
                onOpen={() => navigate(`/restaurantes/${restaurante.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal de Resumo */}
      <Modal
        isOpen={!!selectedRestaurante}
        onClose={() => setSelectedRestaurante(null)}
        title={selectedRestaurante?.nome}
        size="lg"
      >
        {selectedRestaurante && (
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              {selectedRestaurante.avatar_url ? (
                <img 
                  src={selectedRestaurante.avatar_url} 
                  alt={selectedRestaurante.nome}
                  className="w-16 h-16 rounded-xl object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
                  {selectedRestaurante.nome?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  {selectedRestaurante.ifood_uuid ? (
                    <Badge variant="success">Tem iFood</Badge>
                  ) : (
                    <Badge variant="outline">Sem iFood</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">ID: {selectedRestaurante.id}</p>
              </div>
            </div>

            {/* Links rápidos */}
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedRestaurante.geraldo_link && (
                <a 
                  href={selectedRestaurante.geraldo_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm hover:bg-blue-100"
                >
                  Abrir Geraldo <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {selectedRestaurante.vitrine_link && (
                <a 
                  href={selectedRestaurante.vitrine_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm hover:bg-purple-100"
                >
                  Abrir Vitrine <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {selectedRestaurante.ifood_link && (
                <a 
                  href={selectedRestaurante.ifood_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm hover:bg-red-100"
                >
                  Abrir iFood <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Contadores */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">{formatNumber(selectedRestaurante.total_categorias)}</p>
                <p className="text-sm text-gray-500">Categorias</p>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-red-600">{formatNumber(selectedRestaurante.itens_sem_foto_geraldo)}</p>
                <p className="text-sm text-red-600">Sem foto</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-orange-600">{formatNumber(selectedRestaurante.itens_sem_desc_geraldo)}</p>
                <p className="text-sm text-orange-600">Sem descrição</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-yellow-600">{formatNumber(selectedRestaurante.itens_sem_preco_geraldo)}</p>
                <p className="text-sm text-yellow-600">Sem preço</p>
              </div>
            </div>

            {/* Ações */}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setSelectedRestaurante(null)}>
                Fechar
              </Button>
              <Button 
                rightIcon={<ChevronRight className="w-4 h-4" />}
                onClick={() => {
                  setSelectedRestaurante(null);
                  navigate(`/restaurantes/${selectedRestaurante.id}`);
                }}
              >
                Abrir página completa
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
