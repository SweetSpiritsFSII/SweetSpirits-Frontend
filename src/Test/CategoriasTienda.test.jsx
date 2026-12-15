import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { vi, it, expect, afterEach } from 'vitest';
import CategoriasTienda from '../Tienda/Categorias/categorias';
import { carrito as CarritoProvider } from '../Tienda/Carrito/Carrito';

afterEach(() => {
  vi.restoreAllMocks();
});

it('muestra los productos de la categoría seleccionada', async () => {
  global.fetch = vi.fn((url) => {
    if (url === '/api/v1/productos') {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            id_producto: 1,
            codigo: 'PR-068',
            codigoCategoria: 1,
            nombre: 'Torta de frutilla',
            descripcion: 'Fresco postre de frutillas silvestres',
            precio: 12000,
            precioFinal: 12000,
            imagenUrl: 'https://stock.com/torta1.jpg',
            stock: 10,
            enOferta: false,
            porcOferta: 0,
          },
        ],
      });
    }

    if (url === '/api/v1/categorias') {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            codigo: 1,
            nombre: 'Tortas',
          },
        ],
      });
    }

    return Promise.reject(new Error(`URL inesperada: ${url}`));
  });

  render(
    <MemoryRouter initialEntries={['/categorias/1']}>
      <CarritoProvider>
        <Routes>
          <Route path="/categorias/:id" element={<CategoriasTienda />} />
        </Routes>
      </CarritoProvider>
    </MemoryRouter>
  );

  expect(
    await screen.findByText('Torta de frutilla')
  ).toBeInTheDocument();

  expect(
    screen.getByText('Fresco postre de frutillas silvestres')
  ).toBeInTheDocument();

  expect(screen.getByRole('heading', { name: 'Tortas' })).toBeInTheDocument();

  expect(fetch).toHaveBeenCalledWith('/api/v1/productos');
  expect(fetch).toHaveBeenCalledWith('/api/v1/categorias');

  expect(
    screen.getByRole('link', { name: /Torta de frutilla/i })
  ).toHaveAttribute('href', '/producto/PR-068');

  const precioFormateado = (12000).toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });

  expect(screen.getByText(precioFormateado)).toBeInTheDocument();
});