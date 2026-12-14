import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, it, expect } from 'vitest';
import Blog from '../Tienda/Blog/Blogs';

it('muestra la lista de blogs presentes en la base de datos MySQL', async () => {
  global.fetch = vi.fn().mockResolvedValueOnce({
    json: async () => ({
      ok: true,
      blogs: [
        {
          blog_id: 1,
          titulo: 'Torta de 3 leches',
          contenido: '',
          imagen_blog: '',
        },
        {
          blog_id: 2,
          titulo: 'Torta de piña familiar',
          contenido: 'Torta a base de piña y merengue para 8 personas.',
          imagen_blog: '',
        },
      ],
    }),
  });

  render(
    <MemoryRouter initialEntries={['/blogs']}>
      <Blog />
    </MemoryRouter>
  );

  expect(screen.getByText('Cargando blogs...')).toBeInTheDocument();

  expect(await screen.findByText('Torta de piña familiar')).toBeInTheDocument();
  expect(screen.getByText('Torta a base de piña y merengue para 8 personas.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Blogs' })).toBeInTheDocument();

  expect(screen.queryByRole('button', { name: 'Crear Blog' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument();
});