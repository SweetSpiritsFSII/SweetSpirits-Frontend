// ProductosAdmin.test.jsx
import { render, screen } from '@testing-library/react';
import { vi, it, expect } from 'vitest';
import ProductosAdmin from '../Admin/Producto/productosA';

it('muestra la lista de productos traída del servidor', async () => {
  global.fetch = vi.fn((url) => {
    if (url === '/api/productos') {
      return Promise.resolve({
        json: async () => ({
          productos: [
            {
              nombre: 'Pastel de angel',
              descripcion: 'Clásico pastel estadounidense',
              categoria_nombre: 'Tortas',
              stock: 8,
              precio: 13990,
              imagen_url: 'pastel_angel.jpg',
              en_oferta: 0,
              porc_oferta: 0,
            },
          ],
        }),
      });
    }
    if (url === '/api/v1/categorias') {
      return Promise.resolve({
        json: async () => ({
          categorias: [{ id_categoria: 1, nombre_categoria: 'Tortas' }],
        }),
      });
    }
  });

  render(<ProductosAdmin />);

  expect(screen.getByText('Cargando productos...')).toBeInTheDocument();

  expect(await screen.findByText('Pastel de angel')).toBeInTheDocument();
  expect(screen.getByText('Clásico pastel estadounidense')).toBeInTheDocument();
  expect(screen.getByText('$13990')).toBeInTheDocument();
  expect(screen.getByText('pastel_angel.jpg')).toBeInTheDocument();

  expect(screen.getByRole('button', { name: 'Editar' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument();
});