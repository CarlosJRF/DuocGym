/** Datos reutilizables por las pruebas de componentes (no usan MSW). */
export const entrenamientosDePrueba = [
  { id: 1, titulo: "Carrera continua", duracionMin: 30, categoria: "Cardio", nivel: "Principiante" },
  { id: 2, titulo: "Fuerza tren superior", duracionMin: 45, categoria: "Fuerza", nivel: "Intermedio" },
  { id: 6, titulo: "Fuerza tren inferior", duracionMin: 50, categoria: "Fuerza", nivel: "Avanzado" },
];

export const planDePrueba = [
  { id: 1, entrenamientoId: 1, titulo: "Carrera continua", categoria: "Cardio", duracionMin: 30, completado: true },
  { id: 2, entrenamientoId: 2, titulo: "Fuerza tren superior", categoria: "Fuerza", duracionMin: 45, completado: false },
];
