import { Card, CardContent, CardFooter } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import type { Restaurante } from '../lib/supabase';
import { 
  Store, 
  Image, 
  FileText, 
  DollarSign, 
  ExternalLink,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { formatNumber, getInitials, cn } from '../lib/utils';

interface RestaurantCardProps {
  restaurante: Restaurante;
  onClick?: () => void;
  onOpen?: () => void;
}

export function RestaurantCard({ restaurante, onClick, onOpen }: RestaurantCardProps) {
  const hasProblems = 
    (restaurante.itens_sem_foto_geraldo || 0) > 0 ||
    (restaurante.itens_sem_desc_geraldo || 0) > 0 ||
    (restaurante.itens_sem_preco_geraldo || 0) > 0;

  const problemCount = 
    (restaurante.itens_sem_foto_geraldo || 0) +
    (restaurante.itens_sem_desc_geraldo || 0) +
    (restaurante.itens_sem_preco_geraldo || 0);

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {restaurante.avatar_url ? (
              <img 
                src={restaurante.avatar_url} 
                alt={restaurante.nome}
                className="w-14 h-14 rounded-xl object-cover border border-gray-200"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                {getInitials(restaurante.nome)}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900 truncate">{restaurante.nome}</h3>
                <p className="text-sm text-gray-500">ID: {restaurante.id}</p>
              </div>
              <div className="flex items-center gap-2">
                {restaurante.ifood_uuid ? (
                  <Badge variant="success">Tem iFood</Badge>
                ) : (
                  <Badge variant="outline">Sem iFood</Badge>
                )}
                {hasProblems && (
                  <Badge variant="danger">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {problemCount} problemas
                  </Badge>
                )}
              </div>
            </div>

            {/* Contadores */}
            <div className="mt-4 grid grid-cols-4 gap-3">
              <div className="bg-gray-50 rounded-lg p-2">
                <div className="flex items-center gap-1 text-gray-500 text-xs">
                  <Store className="w-3 h-3" />
                  Categorias
                </div>
                <p className="font-semibold text-gray-900">{formatNumber(restaurante.total_categorias)}</p>
              </div>
              <div className={cn(
                "rounded-lg p-2",
                (restaurante.itens_sem_foto_geraldo || 0) > 0 ? "bg-red-50" : "bg-gray-50"
              )}>
                <div className="flex items-center gap-1 text-gray-500 text-xs">
                  <Image className="w-3 h-3" />
                  Sem Foto
                </div>
                <p className={cn(
                  "font-semibold",
                  (restaurante.itens_sem_foto_geraldo || 0) > 0 ? "text-red-600" : "text-gray-900"
                )}>
                  {formatNumber(restaurante.itens_sem_foto_geraldo)}
                </p>
              </div>
              <div className={cn(
                "rounded-lg p-2",
                (restaurante.itens_sem_desc_geraldo || 0) > 0 ? "bg-orange-50" : "bg-gray-50"
              )}>
                <div className="flex items-center gap-1 text-gray-500 text-xs">
                  <FileText className="w-3 h-3" />
                  Sem Desc
                </div>
                <p className={cn(
                  "font-semibold",
                  (restaurante.itens_sem_desc_geraldo || 0) > 0 ? "text-orange-600" : "text-gray-900"
                )}>
                  {formatNumber(restaurante.itens_sem_desc_geraldo)}
                </p>
              </div>
              <div className={cn(
                "rounded-lg p-2",
                (restaurante.itens_sem_preco_geraldo || 0) > 0 ? "bg-yellow-50" : "bg-gray-50"
              )}>
                <div className="flex items-center gap-1 text-gray-500 text-xs">
                  <DollarSign className="w-3 h-3" />
                  Sem Preço
                </div>
                <p className={cn(
                  "font-semibold",
                  (restaurante.itens_sem_preco_geraldo || 0) > 0 ? "text-yellow-600" : "text-gray-900"
                )}>
                  {formatNumber(restaurante.itens_sem_preco_geraldo)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between items-center">
        {/* Links rápidos */}
        <div className="flex items-center gap-2">
          {restaurante.geraldo_link && (
            <a 
              href={restaurante.geraldo_link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              Geraldo <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {restaurante.vitrine_link && (
            <a 
              href={restaurante.vitrine_link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-purple-600 hover:text-purple-800 flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              Vitrine <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {restaurante.ifood_link && (
            <a 
              href={restaurante.ifood_link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-red-600 hover:text-red-800 flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              iFood <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Ações */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onClick}>
            Resumo
          </Button>
          <Button size="sm" rightIcon={<ChevronRight className="w-4 h-4" />} onClick={onOpen}>
            Abrir
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
