import { useState } from 'react';
import { useRestaurantes } from '../hooks/useRestaurantes';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { RefreshCw, Search, Store } from 'lucide-react';
import { formatNumber } from '../lib/utils';

export function Categorias() {
  const [search, setSearch] = useState('');
  const { data: restaurantes, isLoading } = useRestaurantes();

  // Extrair todas as categorias dos restaurantes
  const categorias = restaurantes?.flatMap(r => 
    Array.from({ length: r.total_categorias || 0 }, (_, i) => ({
      id: `${r.id}-${i}`,
      nome: `Categoria ${i + 1}`,
      restaurante: r.nome,
      restaurante_id: r.id,
    }))
  ) || [];

  const filteredCategorias = categorias.filter(c => 
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.restaurante.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
              <p className="text-gray-500 mt-1">
                {isLoading ? 'Carregando...' : `${formatNumber(filteredCategorias.length)} categorias`}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1 max-w-md">
              <Input
                placeholder="Buscar categorias..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Categorias */}
      <div className="p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
            <p className="mt-4 text-gray-500">Carregando categorias...</p>
          </div>
        ) : filteredCategorias.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 mx-auto text-gray-300" />
            <p className="mt-4 text-gray-500">Nenhuma categoria encontrada</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {filteredCategorias.map(cat => (
              <Card key={cat.id}>
                <CardContent className="p-4">
                  <h4 className="font-medium text-gray-900">{cat.nome}</h4>
                  <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                    <Store className="w-3 h-3" />
                    {cat.restaurante}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
