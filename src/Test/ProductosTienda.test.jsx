import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import CatalogoProductos from '../Tienda/Productos/producto';

it('muestra el catálogo de productos traído del servidor', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    json: async () => ({
      productos: [
        {
          codigo: 'PR-54', 
          nombre: 'Torta de milhojas',
          descripcion: 'Clásica torta de milhojas con manjar',
          categoria_nombre: 'Tortas',
          stock: 20,
          precio: 33500,
          imagen_url: '',
          en_oferta: 0,
          porc_oferta: 0,
        },
        {
          codigo: '<PR-2></PR-2>8', 
          nombre: 'Panqueque de platáno',
          descripcion: 'Delicioso panqueque sabor a plátano para 4 personas.',
          categoria_nombre: 'Tortas',
          stock: 12,
          precio: 12500,
          precio_final: 10625,
          en_oferta: 1,
          porc_oferta: 15,
        },
      ],
    }),
  });

  render(
    <MemoryRouter>
      <CatalogoProductos />
    </MemoryRouter>
  );

  expect(screen.getByText('Cargando catálogo...')).toBeInTheDocument();

  expect(await screen.findByText('Torta de milhojas')).toBeInTheDocument();
  expect(screen.getByText('Panqueque de platáno')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Catálogo de Productos' })).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith('/api/v1/productos');

  expect(screen.getByText(`$${(33500).toLocaleString('es-CL')}`)).toBeInTheDocument();
  expect(screen.getByText(`$${(12500).toLocaleString('es-CL')}`)).toBeInTheDocument();
  expect(screen.getByText(`$${(18800).toLocaleString('es-CL')}`)).toBeInTheDocument();

  expect(screen.getByText('Stock: 20')).toBeInTheDocument();
  expect(screen.getByText('Stock: 12')).toBeInTheDocument();

  expect(screen.getByRole('link', { name: /Torta de milhojas/ })).toHaveAttribute('href', '/producto/PR-54');
});