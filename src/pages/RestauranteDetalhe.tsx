import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRestaurante, useCategoriasByRestaurante, useItensByRestaurante, useItemMatches } from '../hooks/useRestaurantes';
import { Tabs, TabList, Tab, TabPanel } from '../components/ui/Tabs';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { ItemCard } from '../components/ItemCard';
import { 
  ArrowLeft, 
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Copy,
  ChevronRight
} from 'lucide-react';
import { formatNumber, cn } from '../lib/utils';

export function RestauranteDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const restauranteId = parseInt(id || '0');
  
  const [selectedCategoria, setSelectedCategoria] = useState<number | null>(null);
  const [searchItens, setSearchItens] = useState('');
  const [filterFlag, setFilterFlag] = useState<'all' | 'sem_foto' | 'sem_desc' | 'sem_preco'>('all');

  const { data: restaurante, isLoading: loadingRestaurante } = useRestaurante(restauranteId);
  const { data: categorias, isLoading: loadingCategorias } = useCategoriasByRestaurante(restauranteId);
  const { data: itens, isLoading: loadingItens } = useItensByRestaurante(restauranteId, selectedCategoria || undefined);
  const { data: matches } = useItemMatches({ restaurante_id: restauranteId });

  // Calcular estatísticas
  const stats = {
    totalItens: itens?.length || 0,
    semFoto: itens?.filter(i => !i.imagem_url).length || 0,
    semDesc: itens?.filter(i => !i.descricao).length || 0,
    semPreco: itens?.filter(i => {
      const precos = i.precos || [];
      return precos.length === 0 || precos.every(p => !p.valor);
    }).length || 0,
  };

  // Filtrar itens
  const filteredItens = itens?.filter(item => {
    if (searchItens) {
      const search = searchItens.toLowerCase();
      return item.nome.toLowerCase().includes(search) || 
             item.descricao?.toLowerCase().includes(search);
    }
    return true;
  }).filter(item => {
    if (filterFlag === 'sem_foto') return !item.imagem_url;
    if (filterFlag === 'sem_desc') return !item.descricao;
    if (filterFlag === 'sem_preco') {
      const precos = item.precos || [];
      return precos.length === 0 || precos.every(p => !p.valor);
    }
    return true;
  });

  if (loadingRestaurante) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!restaurante) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-red-500" />
          <p className="mt-4 text-gray-500">Restaurante não encontrado</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
            Voltar para Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Voltar
            </Button>
          </div>

          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              {restaurante.avatar_url ? (
                <img 
                  src={restaurante.avatar_url} 
                  alt={restaurante.nome}
                  className="w-16 h-16 rounded-xl object-cover border border-gray-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-2xl">
                  {restaurante.nome?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{restaurante.nome}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-500">ID: {restaurante.id}</span>
                  {restaurante.ifood_uuid ? (
                    <Badge variant="success">Tem iFood</Badge>
                  ) : (
                    <Badge variant="outline">Sem iFood</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Links */}
            <div className="flex items-center gap-2">
              {restaurante.geraldo_link && (
                <a 
                  href={restaurante.geraldo_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm hover:bg-blue-100"
                >
                  Geraldo <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {restaurante.vitrine_link && (
                <a 
                  href={restaurante.vitrine_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-2 bg-purple-50 text-purple-700 rounded-lg text-sm hover:bg-purple-100"
                >
                  Vitrine <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {restaurante.ifood_link && (
                <a 
                  href={restaurante.ifood_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-2 bg-red-50 text-red-700 rounded-lg text-sm hover:bg-red-100"
                >
                  iFood <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultTab="monitor">
          <div className="px-8">
            <TabList>
              <Tab value="monitor">Monitor Geraldo ⭐</Tab>
              <Tab value="itens">Itens</Tab>
              <Tab value="categorias">Categorias</Tab>
              <Tab value="ifood">iFood (Preencher)</Tab>
              <Tab value="matches">Matches</Tab>
            </TabList>
          </div>

          {/* Tab Monitor Geraldo */}
          <TabPanel value="monitor">
            <div className="px-8 py-6">
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500">Total de Itens</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalItens)}</p>
                  </CardContent>
                </Card>
                <Card 
                  className={cn("cursor-pointer", filterFlag === 'sem_foto' && "ring-2 ring-red-500")}
                  onClick={() => setFilterFlag(filterFlag === 'sem_foto' ? 'all' : 'sem_foto')}
                >
                  <CardContent className="p-4">
                    <p className="text-sm text-red-600">Sem Foto</p>
                    <p className="text-2xl font-bold text-red-600">{formatNumber(stats.semFoto)}</p>
                  </CardContent>
                </Card>
                <Card 
                  className={cn("cursor-pointer", filterFlag === 'sem_desc' && "ring-2 ring-orange-500")}
                  onClick={() => setFilterFlag(filterFlag === 'sem_desc' ? 'all' : 'sem_desc')}
                >
                  <CardContent className="p-4">
                    <p className="text-sm text-orange-600">Sem Descrição</p>
                    <p className="text-2xl font-bold text-orange-600">{formatNumber(stats.semDesc)}</p>
                  </CardContent>
                </Card>
                <Card 
                  className={cn("cursor-pointer", filterFlag === 'sem_preco' && "ring-2 ring-yellow-500")}
                  onClick={() => setFilterFlag(filterFlag === 'sem_preco' ? 'all' : 'sem_preco')}
                >
                  <CardContent className="p-4">
                    <p className="text-sm text-yellow-600">Sem Preço</p>
                    <p className="text-2xl font-bold text-yellow-600">{formatNumber(stats.semPreco)}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="flex gap-6">
                {/* Sidebar de Categorias */}
                <div className="w-64 flex-shrink-0">
                  <h3 className="font-medium text-gray-900 mb-3">Categorias</h3>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedCategoria(null)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                        selectedCategoria === null ? "bg-blue-50 text-blue-700" : "hover:bg-gray-100"
                      )}
                    >
                      Todas as categorias
                    </button>
                    {loadingCategorias ? (
                      <p className="text-sm text-gray-500 px-3">Carregando...</p>
                    ) : (
                      categorias?.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategoria(cat.id)}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between",
                            selectedCategoria === cat.id ? "bg-blue-50 text-blue-700" : "hover:bg-gray-100"
                          )}
                        >
                          <span className="truncate">{cat.nome}</span>
                          {(cat.itens_sem_foto || 0) + (cat.itens_sem_desc || 0) + (cat.itens_sem_preco || 0) > 0 && (
                            <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded">
                              {(cat.itens_sem_foto || 0) + (cat.itens_sem_desc || 0) + (cat.itens_sem_preco || 0)}
                            </span>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Lista de Itens */}
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1 max-w-md">
                      <Input
                        placeholder="Buscar itens..."
                        value={searchItens}
                        onChange={(e) => setSearchItens(e.target.value)}
                      />
                    </div>
                    {filterFlag !== 'all' && (
                      <Button variant="ghost" size="sm" onClick={() => setFilterFlag('all')}>
                        Limpar filtro
                      </Button>
                    )}
                  </div>

                  {loadingItens ? (
                    <div className="text-center py-8">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600" />
                    </div>
                  ) : filteredItens?.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      Nenhum item encontrado
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredItens?.map(item => (
                        <ItemCard key={item.id} item={item} showCategory={!selectedCategoria} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabPanel>

          {/* Tab Itens */}
          <TabPanel value="itens">
            <div className="px-8 py-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex-1 max-w-md">
                  <Input
                    placeholder="Buscar itens..."
                    value={searchItens}
                    onChange={(e) => setSearchItens(e.target.value)}
                  />
                </div>
              </div>

              {loadingItens ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600" />
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredItens?.map(item => (
                    <ItemCard key={item.id} item={item} showCategory />
                  ))}
                </div>
              )}
            </div>
          </TabPanel>

          {/* Tab Categorias */}
          <TabPanel value="categorias">
            <div className="px-8 py-6">
              <div className="grid grid-cols-3 gap-4">
                {categorias?.map(cat => (
                  <Card key={cat.id}>
                    <CardContent className="p-4">
                      <h4 className="font-medium text-gray-900">{cat.nome}</h4>
                      <p className="text-sm text-gray-500 mt-1">{formatNumber(cat.total_itens)} itens</p>
                      <div className="flex gap-2 mt-3">
                        {(cat.itens_sem_foto || 0) > 0 && (
                          <Badge variant="danger">{cat.itens_sem_foto} sem foto</Badge>
                        )}
                        {(cat.itens_sem_desc || 0) > 0 && (
                          <Badge variant="warning">{cat.itens_sem_desc} sem desc</Badge>
                        )}
                        {(cat.itens_sem_preco || 0) > 0 && (
                          <Badge variant="warning">{cat.itens_sem_preco} sem preço</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabPanel>

          {/* Tab iFood */}
          <TabPanel value="ifood">
            <div className="px-8 py-6">
              {!restaurante.ifood_uuid ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 mx-auto text-gray-300" />
                  <p className="mt-4 text-gray-500">Este restaurante não possui integração com iFood</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Itens do Geraldo com lacunas que podem ser preenchidos com dados do iFood:
                  </p>
                  {itens
                    ?.filter(item => !item.imagem_url || !item.descricao)
                    .map(item => {
                      const match = matches?.find(m => m.item_geraldo_id === item.id);
                      return (
                        <Card key={item.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-medium">{item.nome}</h4>
                                <div className="flex gap-2 mt-1">
                                  {!item.imagem_url && <Badge variant="danger">Sem foto</Badge>}
                                  {!item.descricao && <Badge variant="warning">Sem descrição</Badge>}
                                </div>
                              </div>
                              {match?.item_ifood ? (
                                <div className="text-right">
                                  <Badge variant={match.status === 'confirmado' ? 'success' : 'info'}>
                                    Match {match.status}
                                  </Badge>
                                  <p className="text-xs text-gray-500 mt-1">
                                    Confiança: {match.confianca}%
                                  </p>
                                </div>
                              ) : (
                                <Badge variant="outline">Sem match</Badge>
                              )}
                            </div>
                            {match?.item_ifood && (
                              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                                <p className="text-sm font-medium text-green-800">iFood: {match.item_ifood.nome}</p>
                                <div className="flex gap-2 mt-2">
                                  {match.item_ifood.imagem_url && (
                                    <Button size="sm" variant="outline" leftIcon={<Copy className="w-3 h-3" />}>
                                      Copiar imagem
                                    </Button>
                                  )}
                                  {match.item_ifood.descricao && (
                                    <Button size="sm" variant="outline" leftIcon={<Copy className="w-3 h-3" />}>
                                      Copiar descrição
                                    </Button>
                                  )}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                </div>
              )}
            </div>
          </TabPanel>

          {/* Tab Matches */}
          <TabPanel value="matches">
            <div className="px-8 py-6">
              <div className="space-y-3">
                {matches?.map(match => (
                  <Card key={match.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{match.item_geraldo?.nome}</p>
                            <p className="text-sm text-gray-500">Geraldo</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="font-medium">{match.item_ifood?.nome || 'Sem match'}</p>
                            <p className="text-sm text-gray-500">iFood</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge 
                            variant={
                              match.status === 'confirmado' ? 'success' : 
                              match.status === 'rejeitado' ? 'danger' :
                              match.status === 'auto' ? 'info' : 'default'
                            }
                          >
                            {match.status}
                          </Badge>
                          <span className="text-sm text-gray-500">{match.confianca}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {matches?.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum match encontrado
                  </div>
                )}
              </div>
            </div>
          </TabPanel>
        </Tabs>
      </div>
    </div>
  );
}
