import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import Ofertas from '../Tienda/Ofertas/ofertas';
import { CarritoContext } from '../Tienda/Carrito/Carrito';

it('muestra los productos en oferta traídos del servidor', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    json: async () => [
      {
        id_producto: 1,
        codigo: 'PR-012',
        nombre: 'Torta de Lucuma',
        imagenUrl: 'lucuma_torta.png',
        stock: 10,
        precio: 9000,
        enOferta: true,
        porcOferta: 10,
        precioFinal: 8100,
      },
      {
        id_producto: 2,
        codigo: 'PR-005',
        nombre: 'Torta de milhojas',
        imagenUrl: 'milhojas_torta.png',
        stock: 4,
        precio: 18000,
        enOferta: false,
        porcOferta: 0,
        precioFinal: 18000,
      },
    ],
  });

  render(
    <MemoryRouter>
      <CarritoContext.Provider value={{ agregarProducto: vi.fn() }}>
        <Ofertas />
      </CarritoContext.Provider>
    </MemoryRouter>
  );

  expect(screen.getByText('Cargando catálogo...')).toBeInTheDocument();

  expect(await screen.findByText('Torta de Lucuma')).toBeInTheDocument();
  expect(screen.getByText('Torta de milhojas')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Ofertas' })).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith('/api/v1/productos/ofertas');

  expect(screen.getByText(`$${(9000).toLocaleString('es-CL')}`)).toBeInTheDocument();
  expect(screen.getByText(`$${(18000).toLocaleString('es-CL')}`)).toBeInTheDocument();

  expect(screen.getByText('Stock: 10')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Torta de Lucuma/ })).toHaveAttribute('href', '/producto/PR-012');
});