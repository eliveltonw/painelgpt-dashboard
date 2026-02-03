import { useState, useMemo } from 'react';
import { useItens } from '../hooks/useRestaurantes';
import { useRestaurantes } from '../hooks/useRestaurantes';
import { ItemCard } from '../components/ItemCard';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { 
  RefreshCw,
  Filter,
  X,
  Download,
  Image,
  FileText,
  DollarSign,
  Search
} from 'lucide-react';
import { formatNumber, cn } from '../lib/utils';

export function ItensGlobal() {
  const [search, setSearch] = useState('');
  const [restauranteFilter, setRestauranteFilter] = useState('');
  const [semFoto, setSemFoto] = useState<boolean | null>(null);
  const [semDesc, setSemDesc] = useState<boolean | null>(null);
  const [semPreco, setSemPreco] = useState<boolean | null>(null);

  const { data: itens, isLoading } = useItens({
    q: search || undefined,
    sem_foto: semFoto === null ? undefined : semFoto,
    sem_desc: semDesc === null ? undefined : semDesc,
    sem_preco: semPreco === null ? undefined : semPreco,
    pageSize: 100,
  });

  const { data: restaurantes } = useRestaurantes();

  // Estatísticas
  const stats = useMemo(() => {
    if (!itens) return { total: 0, semFoto: 0, semDesc: 0, semPreco: 0 };
    
    return {
      total: itens.length,
      semFoto: itens.filter(i => !i.imagem_url).length,
      semDesc: itens.filter(i => !i.descricao).length,
      semPreco: itens.filter(i => {
        const precos = i.precos || [];
        return precos.length === 0 || precos.every(p => !p.valor);
      }).length,
    };
  }, [itens]);

  const hasFilters = search || semFoto !== null || semDesc !== null || semPreco !== null;

  const clearFilters = () => {
    setSearch('');
    setSemFoto(null);
    setSemDesc(null);
    setSemPreco(null);
  };

  const exportCSV = () => {
    if (!itens) return;
    
    const headers = ['ID', 'Nome', 'Descrição', 'Restaurante', 'Categoria', 'Tem Foto', 'Tem Descrição', 'Tem Preço'];
    const rows = itens.map(item => [
      item.id,
      item.nome,
      item.descricao || '',
      item.categoria?.restaurante_id || '',
      item.categoria?.nome || '',
      item.imagem_url ? 'Sim' : 'Não',
      item.descricao ? 'Sim' : 'Não',
      (item.precos?.some(p => p.valor) ? 'Sim' : 'Não'),
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'itens.csv';
    a.click();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Itens Global</h1>
              <p className="text-gray-500 mt-1">
                {isLoading ? 'Carregando...' : `${formatNumber(stats.total)} itens encontrados`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                leftIcon={<Download className="w-4 h-4" />}
                onClick={exportCSV}
                disabled={!itens?.length}
              >
                Exportar CSV
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Filter className="w-4 h-4" />
                Total
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatNumber(stats.total)}</p>
            </div>
            <button 
              onClick={() => setSemFoto(semFoto === true ? null : true)}
              className={cn(
                "text-left rounded-lg p-4 transition-colors",
                semFoto === true ? "bg-red-100 ring-2 ring-red-500" : "bg-red-50"
              )}
            >
              <div className="flex items-center gap-2 text-red-600 text-sm">
                <Image className="w-4 h-4" />
                Sem Foto
              </div>
              <p className="text-2xl font-bold text-red-600 mt-1">{formatNumber(stats.semFoto)}</p>
            </button>
            <button 
              onClick={() => setSemDesc(semDesc === true ? null : true)}
              className={cn(
                "text-left rounded-lg p-4 transition-colors",
                semDesc === true ? "bg-orange-100 ring-2 ring-orange-500" : "bg-orange-50"
              )}
            >
              <div className="flex items-center gap-2 text-orange-600 text-sm">
                <FileText className="w-4 h-4" />
                Sem Descrição
              </div>
              <p className="text-2xl font-bold text-orange-600 mt-1">{formatNumber(stats.semDesc)}</p>
            </button>
            <button 
              onClick={() => setSemPreco(semPreco === true ? null : true)}
              className={cn(
                "text-left rounded-lg p-4 transition-colors",
                semPreco === true ? "bg-yellow-100 ring-2 ring-yellow-500" : "bg-yellow-50"
              )}
            >
              <div className="flex items-center gap-2 text-yellow-600 text-sm">
                <DollarSign className="w-4 h-4" />
                Sem Preço
              </div>
              <p className="text-2xl font-bold text-yellow-600 mt-1">{formatNumber(stats.semPreco)}</p>
            </button>
          </div>

          {/* Filtros */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 max-w-md">
              <Input
                placeholder="Buscar por nome, descrição ou ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <Select
              value={restauranteFilter}
              onChange={(e) => setRestauranteFilter(e.target.value)}
              options={[
                { value: '', label: 'Todos os restaurantes' },
                ...(restaurantes?.map(r => ({ value: String(r.id), label: r.nome })) || [])
              ]}
              className="w-64"
            />

            {hasFilters && (
              <Button variant="ghost" leftIcon={<X className="w-4 h-4" />} onClick={clearFilters}>
                Limpar filtros
              </Button>
            )}
          </div>

          {/* Chips de filtros ativos */}
          {hasFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              {search && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm cursor-pointer" onClick={() => setSearch('')}>
                  Busca: {search} <X className="w-3 h-3" />
                </span>
              )}
              {semFoto === true && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-sm cursor-pointer" onClick={() => setSemFoto(null)}>
                  Sem foto <X className="w-3 h-3" />
                </span>
              )}
              {semDesc === true && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-sm cursor-pointer" onClick={() => setSemDesc(null)}>
                  Sem descrição <X className="w-3 h-3" />
                </span>
              )}
              {semPreco === true && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm cursor-pointer" onClick={() => setSemPreco(null)}>
                  Sem preço <X className="w-3 h-3" />
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lista de Itens */}
      <div className="p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
            <p className="mt-4 text-gray-500">Carregando itens...</p>
          </div>
        ) : itens?.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 mx-auto text-gray-300" />
            <p className="mt-4 text-gray-500">Nenhum item encontrado</p>
          </div>
        ) : (
          <div className="space-y-3">
            {itens?.map(item => (
              <ItemCard key={item.id} item={item} showCategory />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
