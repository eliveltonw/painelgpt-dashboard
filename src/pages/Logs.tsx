import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RefreshCw, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Dados mockados para exemplo
const mockLogs = [
  { id: 1, restaurante_id: 1, origem: 'geraldo', status: 'success', registros: 150, created_at: '2026-02-01T10:00:00Z' },
  { id: 2, restaurante_id: 2, origem: 'ifood', status: 'success', registros: 89, created_at: '2026-02-01T09:30:00Z' },
  { id: 3, restaurante_id: 1, origem: 'geraldo', status: 'error', registros: 0, created_at: '2026-02-01T08:15:00Z' },
];

export function Logs() {
  const logs = mockLogs;
  const isLoading = false;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="success">Sucesso</Badge>;
      case 'error':
        return <Badge variant="danger">Erro</Badge>;
      default:
        return <Badge variant="warning">Pendente</Badge>;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Logs de Sincronização</h1>
              <p className="text-gray-500 mt-1">
                {isLoading ? 'Carregando...' : `${logs.length} registros`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Logs */}
      <div className="p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
            <p className="mt-4 text-gray-500">Carregando logs...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 mx-auto text-gray-300" />
            <p className="mt-4 text-gray-500">Nenhum log encontrado</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map(log => (
              <Card key={log.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(log.status)}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">
                            Sincronização {log.origem === 'geraldo' ? 'Geraldo' : 'iFood'}
                          </p>
                          {getStatusBadge(log.status)}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Restaurante ID: {log.restaurante_id} • {log.registros} registros
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500">
                      {format(new Date(log.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                    </p>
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
