import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { RestauranteDetalhe } from './pages/RestauranteDetalhe';
import { ItensGlobal } from './pages/ItensGlobal';
import { Categorias } from './pages/Categorias';
import { Logs } from './pages/Logs';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="restaurantes/:id" element={<RestauranteDetalhe />} />
            <Route path="itens" element={<ItensGlobal />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="logs" element={<Logs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
