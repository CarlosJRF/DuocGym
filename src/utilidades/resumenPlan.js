/** Calcula los totales que se muestran en el resumen de "Mi plan". */
export function calcularResumen(plan) {
  const completados = plan.filter((registro) => registro.completado);
  const minutos = (lista) =>
    lista.reduce((total, registro) => total + registro.duracionMin, 0);

  return {
    total: plan.length,
    completados: completados.length,
    minutosTotales: minutos(plan),
    minutosCompletados: minutos(completados),
    progreso:
      plan.length === 0
        ? 0
        : Math.round((completados.length / plan.length) * 100),
  };
}
