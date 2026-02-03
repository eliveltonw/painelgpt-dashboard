import { Card, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import type { Item } from '../lib/supabase';
import { 
  Image as ImageIcon, 
  DollarSign,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatCurrency, truncate, cn } from '../lib/utils';
import { useState } from 'react';

interface ItemCardProps {
  item: Item;
  showCategory?: boolean;
  highlight?: boolean;
}

export function ItemCard({ item, showCategory = true, highlight }: ItemCardProps) {
  const [expanded, setExpanded] = useState(false);
  const precos = item.precos || [];
  
  const semFoto = !item.imagem_url;
  const semDesc = !item.descricao || item.descricao.trim() === '';
  const semPreco = precos.length === 0 || precos.every(p => !p.valor);

  const copyToClipboard = (text?: string) => {
    if (text) navigator.clipboard.writeText(text);
  };

  return (
    <Card className={cn(
      "transition-all",
      highlight && "ring-2 ring-blue-500 ring-offset-2"
    )}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Thumbnail */}
          <div className="flex-shrink-0">
            {item.imagem_url ? (
              <img 
                src={item.imagem_url} 
                alt={item.nome}
                className="w-20 h-20 rounded-lg object-cover border border-gray-200"
              />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-gray-100 border border-gray-200 flex flex-col items-center justify-center text-gray-400">
                <ImageIcon className="w-6 h-6 mb-1" />
                <span className="text-xs">Sem foto</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-medium text-gray-900">{item.nome}</h4>
                {showCategory && item.categoria && (
                  <p className="text-sm text-gray-500">
                    {item.categoria.nome}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                {semFoto && <Badge variant="danger">Sem foto</Badge>}
                {semDesc && <Badge variant="warning">Sem desc</Badge>}
                {semPreco && <Badge variant="warning">Sem preço</Badge>}
              </div>
            </div>

            {/* Descrição */}
            <p className="mt-2 text-sm text-gray-600">
              {item.descricao ? truncate(item.descricao, 120) : (
                <span className="italic text-gray-400">Sem descrição</span>
              )}
            </p>

            {/* Preços */}
            <div className="mt-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-400" />
              <div className="flex items-center gap-2">
                {precos.length === 0 ? (
                  <span className="text-sm text-red-500 font-medium">Sem preço</span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {precos.slice(0, expanded ? undefined : 2).map((preco, idx) => (
                      <span 
                        key={idx}
                        className={cn(
                          "text-sm",
                          preco.valor ? "text-gray-700" : "text-red-500"
                        )}
                      >
                        {preco.tamanho_nome && preco.tamanho_nome !== 'Padrão' ? `${preco.tamanho_nome}: ` : ''}
                        {preco.valor ? formatCurrency(preco.valor) : 'Sem preço'}
                      </span>
                    ))}
                    {precos.length > 2 && !expanded && (
                      <span className="text-sm text-gray-500">
                        +{precos.length - 2} mais
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Ações */}
            <div className="mt-4 flex items-center gap-2">
              {item.imagem_url && (
                <Button 
                  variant="outline" 
                  size="sm"
                  leftIcon={<ExternalLink className="w-3 h-3" />}
                  onClick={() => window.open(item.imagem_url, '_blank')}
                >
                  Ver imagem
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm"
                leftIcon={<Copy className="w-3 h-3" />}
                onClick={() => copyToClipboard(item.nome)}
              >
                Copiar nome
              </Button>
              {item.descricao && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  leftIcon={<Copy className="w-3 h-3" />}
                  onClick={() => copyToClipboard(item.descricao)}
                >
                  Copiar descrição
                </Button>
              )}
              {precos.length > 2 && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  rightIcon={expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? 'Menos' : 'Mais'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
