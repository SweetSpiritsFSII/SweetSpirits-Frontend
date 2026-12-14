import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "../Tienda/Home/home";

const crearFetch = (body) =>
  vi.fn(() => Promise.resolve({ json: () => Promise.resolve(body) }));

const crearProductos = (cantidad, cambios = () => ({})) =>
  Array.from({ length: cantidad }, (_, i) => ({
    id_producto: i + 1,
    codigo: `COD${i + 1}`,
    nombre: `Torta ${i + 1}`,
    descripcion: `Descripción ${i + 1}`,
    precio: 10000 + i * 1000,
    imagen_url: `/img/torta${i + 1}.jpg`,
    categoria_nombre: "Tortas",
    ...cambios(i),
  }));

const renderizar = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );

describe("Vista Home - productos destacados", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("formatoPrecio: muestra el precio en pesos chilenos con separador de miles", async () => {
    vi.stubGlobal(
      "fetch",
      crearFetch({
        productos: crearProductos(3, (i) => ({
          precio: i === 0 ? 30000 : 10000,
        })),
      })
    );

    renderizar();

    expect(await screen.findByText("$30.000")).toBeInTheDocument();
    expect(screen.getByText("$10000")).toBeInTheDocument();
  });

  it("muestra solo los primeros 6 productos aunque el backend entregue mas", async () => {
    vi.stubGlobal("fetch", crearFetch({ productos: crearProductos(8) }));

    renderizar();

    expect(await screen.findByText("Torta 1")).toBeInTheDocument();
    expect(screen.getByText("Torta 3")).toBeInTheDocument();
    expect(screen.queryByText("Torta 4")).not.toBeInTheDocument();
    expect(screen.queryByText("Torta 6")).not.toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
  });
});