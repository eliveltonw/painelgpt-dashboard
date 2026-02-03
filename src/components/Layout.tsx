import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  Home, 
  Utensils, 
  Grid3X3, 
  FileText,
  Store
} from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/itens', label: 'Itens', icon: Utensils },
  { path: '/categorias', label: 'Categorias', icon: Grid3X3 },
  { path: '/logs', label: 'Logs', icon: FileText },
];

export function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl text-gray-900">PainelGPT</h1>
              <p className="text-xs text-gray-500">Monitor de Cardápio</p>
            </div>
          </Link>
        </div>

        <nav className="px-4 pb-4">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || 
                (item.path !== '/' && location.pathname.startsWith(item.path));
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-blue-50 text-blue-700" 
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-blue-600" : "text-gray-500")} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="mt-auto p-4 border-t border-gray-200">
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-medium text-sm text-blue-900 mb-1">Geraldo Monitor</h4>
            <p className="text-xs text-blue-700">
              Monitorando qualidade do cardápio
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
