import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import Ofertas from '../Tienda/Ofertas/ofertas';

it('muestra los productos en oferta traídos del servidor', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    json: async () => ({
      productos: [
        {
          id_producto: 1,
          codigo: 'PR-012',
          nombre: 'Torta de Lucuma',
          imagen_url: 'lucuma_torta.png',
          stock: 10,
          precio: 9000,
          en_oferta: 1,
          porc_oferta: 10,
          precio_final: 8100,
        },
        {
          id_producto: 2,
          codigo: 'PR-005',
          nombre: 'Torta de milhojas',
          imagen_url: 'milhojas_torta.png',
          stock: 4,
          precio: 18000,
          en_oferta: 0,
          porc_oferta: 0,
          precio_final: 18000,
        },
      ],
    }),
  });

  render(
    <MemoryRouter>
      <Ofertas />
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