/** Cálculo del resumen de progreso de "Mi plan". */
import { calcularResumen } from "../../utilidades/resumenPlan";
import { planDePrueba } from "../datosPrueba";

describe("calcularResumen", () => {
  it("devuelve ceros con el plan vacío", () => {
    expect(calcularResumen([])).toEqual({
      total: 0,
      completados: 0,
      minutosTotales: 0,
      minutosCompletados: 0,
      progreso: 0,
    });
  });

  it("calcula completados, minutos y porcentaje redondeado", () => {
    expect(calcularResumen(planDePrueba)).toEqual({
      total: 2,
      completados: 1,
      minutosTotales: 75,
      minutosCompletados: 30,
      progreso: 50,
    });
  });
});
