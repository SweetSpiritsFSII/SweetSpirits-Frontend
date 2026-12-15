import { render, screen } from '@testing-library/react';
import { vi, it, expect } from 'vitest';
import CategoriasAdmin from '../Admin/Categoria/categoriaA';

afterEach(() => {
  vi.restoreAllMocks();
});

it('muestra la lista de categorías registradas en la base de datos', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => [
      { codigo: 1, nombre: 'Tortas' },
      { codigo: 2, nombre: 'Dulces' },
    ],
  });

  render(<CategoriasAdmin />);

  expect(screen.getByText('Categorías')).toBeInTheDocument();

  expect(await screen.findByText('Tortas')).toBeInTheDocument();
  expect(screen.getByText('Dulces')).toBeInTheDocument();
});