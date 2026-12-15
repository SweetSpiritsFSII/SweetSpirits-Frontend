import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as XLSX from "xlsx";

import BotonExcel, {FORMATO_PESOS} from "../Admin/BotonExcel/BotonExcel"

vi.mock("xlsx", async () =>{
    const actual = await vi.importActual("xlsx");
    return {...actual, writeFile: vi.fn()};
});

beforeEach(()=>{
    vi.mocked(XLSX.writeFile).mockReset();
});

afterEach(()=>{
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const descargar = async (props) => {
    const user = userEvent.setup();
    render(<BotonExcel nombreArchivo="productos" {...props} />);
    await user.click(screen.getByRole("button", {name: "Descargar Excel" }));
};

describe("BotonExcel", () => {
    it("genera el archivo con sus datos", async () =>{
        await descargar({
            obtenerHojas: () =>[
            {
                nombre: "Productos",
                encabezados: ["Producto", "Descripcion", "Precio"],
                filas: [["Pastel de chocolate", "Postre a base de chocolate", 12990]],
                formatos: {2:FORMATO_PESOS},
            },
        ],
        });
        expect(XLSX.writeFile).toHaveBeenCalledTimes(1);
        const[libro, nombre] = vi.mocked(XLSX.writeFile).mock.calls[0];
        expect(nombre).toMatch(/^productos_\d{4}-\d{2}-\d{2}\.xlsx$/);
        expect(libro.SheetNames).toEqual(["Productos"]);

        const hoja = libro.Sheets.Productos;
        expect(hoja.A1.v).toBe("Producto");
        expect(hoja.A2.v).toBe("Pastel de chocolate");
        expect(hoja.B2.v).toBe("Postre a base de chocolate");
        expect(hoja.C2.v).toBe(12990);
        expect(hoja.C2.z).toBe(FORMATO_PESOS);

        expect(hoja["!cols"]).toEqual([{ wch: 22 }, { wch: 29 }, { wch: 9 }]);
        expect(hoja["!autofilter"]).toEqual({ ref: "A1:C2" });
    });

    it("limita el ancho a 50 y no pone filtro si filtro es false", async () => {
    await descargar({
      obtenerHojas: () => [
        { nombre: "Notas", encabezados: ["Nota"], filas: [["x".repeat(100)]], filtro: false },
      ],
    });

    const [libro] = vi.mocked(XLSX.writeFile).mock.calls[0];
    expect(libro.Sheets.Notas["!cols"]).toEqual([{ wch: 50 }]);
    expect(libro.Sheets.Notas["!autofilter"]).toBeUndefined();
  });

  it("muestra una alerta si falla la obtención de datos", async () => {
    const alertMock = vi.fn();
    vi.stubGlobal("alert", alertMock);
    vi.spyOn(console, "error").mockImplementation(() => {});

    await descargar({
      obtenerHojas: () => {
        throw new Error("sin datos");
      },
    });

    expect(alertMock).toHaveBeenCalledWith("No se pudo generar el archivo Excel");
    expect(XLSX.writeFile).not.toHaveBeenCalled();
  });

  it("no hace nada si está deshabilitado", async () => {
    const obtenerHojas = vi.fn();

    await descargar({ obtenerHojas, disabled: true });

    expect(obtenerHojas).not.toHaveBeenCalled();
    expect(XLSX.writeFile).not.toHaveBeenCalled();
  });
});
