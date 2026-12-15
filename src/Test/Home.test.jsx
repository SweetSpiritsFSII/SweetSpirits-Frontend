import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "../Tienda/Home/home";

const crearFetch = (productos) =>
  vi.fn((url) =>
    Promise.resolve({
      json: () => Promise.resolve(url === "/api/v1/productos" ? productos : []),
    })
  );

const crearProductos = (cantidad, cambios = () => ({})) =>
  Array.from({ length: cantidad }, (_, i) => ({
    id_producto: i + 1,
    codigo: `COD${i + 1}`,
    nombre: `Torta ${i + 1}`,
    descripcion: `Descripción ${i + 1}`,
    precio: 10000 + i * 1000,
    imagenUrl: `/img/torta${i + 1}.jpg`,
    nombreCategoria: "Tortas",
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
      crearFetch(crearProductos(3, (i) => ({ precio: i === 0 ? 30000 : 10000 })))
    );

    renderizar();

    expect(await screen.findByText("$30.000")).toBeInTheDocument();
    expect(screen.getAllByText("$10.000")).toHaveLength(2);
  });

  it("muestra solo los primeros 6 productos aunque el backend entregue mas", async () => {
    vi.stubGlobal("fetch", crearFetch(crearProductos(8)));

    renderizar();

    expect(await screen.findByText("Torta 1")).toBeInTheDocument();
    expect(screen.getByText("Torta 6")).toBeInTheDocument();
    expect(screen.queryByText("Torta 7")).not.toBeInTheDocument();
    expect(screen.queryByText("Torta 8")).not.toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
  });
});