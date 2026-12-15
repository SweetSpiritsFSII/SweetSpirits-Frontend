import { render, screen } from '@testing-library/react';
import { vi, it, expect } from 'vitest';
import ProductosAdmin from '../Admin/Producto/productosA';


vi.mock('../roles', () => ({ obtenerUsuario: () => ({ rol: 'admin' }) }));

it('muestra la lista de productos traída del servidor', async () => {
  global.fetch = vi.fn((url) => {
    if (url === '/api/v1/productos') {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            codigo: 'PR-001',
            nombre: 'Pastel de angel',
            descripcion: 'Clásico pastel estadounidense',
            nombreCategoria: 'Tortas',
            stock: 8,
            precio: 13990,
            imagenUrl: 'pastel_angel.jpg',
            enOferta: false,
            porcOferta: 0,
          },
        ],
      });
    }
    if (url === '/api/v1/categorias') {
      return Promise.resolve({
        ok: true,
        json: async () => [{ codigo: 'CAT-1', nombre: 'Tortas' }],
      });
    }
  });

  render(<ProductosAdmin />);

  expect(screen.getByText('Cargando productos...')).toBeInTheDocument();

  expect(await screen.findByText('Pastel de angel')).toBeInTheDocument();
  expect(screen.getByText('Clásico pastel estadounidense')).toBeInTheDocument();
  expect(screen.getByText('$13990')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Pastel de angel' })).toHaveAttribute('src', 'pastel_angel.jpg');

  expect(screen.getByRole('button', { name: 'Editar' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument();
});