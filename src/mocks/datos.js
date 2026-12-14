/**
 * "Base de datos" en memoria usada por los handlers de MSW.
 *
 * - `entrenamientos`: lo que entrega la API REST (listado resumido).
 * - `detalles`: lo que entrega la API GraphQL (ejercicios, calorías, etc.).
 * - `plan`: entrenamientos registrados por el usuario ("Mi plan").
 *
 * `reiniciarDatos()` restaura el estado inicial; las pruebas unitarias la
 * llaman después de cada caso para que no compartan estado.
 */

export const entrenamientos = [
  { id: 1, titulo: "Carrera continua", duracionMin: 30, categoria: "Cardio", nivel: "Principiante" },
  { id: 2, titulo: "Fuerza tren superior", duracionMin: 45, categoria: "Fuerza", nivel: "Intermedio" },
  { id: 3, titulo: "HIIT express", duracionMin: 20, categoria: "HIIT", nivel: "Avanzado" },
  { id: 4, titulo: "Yoga para movilidad", duracionMin: 40, categoria: "Flexibilidad", nivel: "Principiante" },
  { id: 5, titulo: "Ciclismo indoor", duracionMin: 50, categoria: "Cardio", nivel: "Intermedio" },
  { id: 6, titulo: "Fuerza tren inferior", duracionMin: 50, categoria: "Fuerza", nivel: "Avanzado" },
  { id: 7, titulo: "Circuito Tabata", duracionMin: 15, categoria: "HIIT", nivel: "Intermedio" },
  { id: 8, titulo: "Estiramiento post entreno", duracionMin: 20, categoria: "Flexibilidad", nivel: "Principiante" },
];

const ejercicio = (nombre, series, repeticiones, descansoSeg) => ({
  nombre,
  series,
  repeticiones,
  descansoSeg,
});

export const detalles = {
  1: {
    descripcion: "Trote a ritmo constante para mejorar la resistencia aeróbica.",
    caloriasQuemadas: 320,
    equipamiento: ["Zapatillas de running"],
    ejercicios: [
      ejercicio("Calentamiento caminando", 1, "5 min", 0),
      ejercicio("Trote continuo", 1, "20 min", 0),
      ejercicio("Vuelta a la calma", 1, "5 min", 0),
    ],
  },
  2: {
    descripcion: "Rutina de pecho, espalda, hombros y brazos con pesas libres.",
    caloriasQuemadas: 280,
    equipamiento: ["Mancuernas", "Banco"],
    ejercicios: [
      ejercicio("Press banca", 4, "10", 90),
      ejercicio("Remo con mancuerna", 4, "12", 60),
      ejercicio("Press militar", 3, "10", 60),
      ejercicio("Curl de bíceps", 3, "12", 45),
    ],
  },
  3: {
    descripcion: "Intervalos de alta intensidad para quemar calorías en poco tiempo.",
    caloriasQuemadas: 300,
    equipamiento: ["Ninguno"],
    ejercicios: [
      ejercicio("Burpees", 4, "40 s", 20),
      ejercicio("Mountain climbers", 4, "40 s", 20),
      ejercicio("Sentadilla con salto", 4, "40 s", 20),
    ],
  },
  4: {
    descripcion: "Secuencia de posturas para ganar movilidad y relajar la musculatura.",
    caloriasQuemadas: 150,
    equipamiento: ["Mat de yoga"],
    ejercicios: [
      ejercicio("Saludo al sol", 3, "5", 30),
      ejercicio("Perro boca abajo", 3, "45 s", 15),
      ejercicio("Postura del guerrero", 2, "30 s por lado", 15),
    ],
  },
  5: {
    descripcion: "Sesión de bicicleta estática con cambios de cadencia y resistencia.",
    caloriasQuemadas: 450,
    equipamiento: ["Bicicleta estática"],
    ejercicios: [
      ejercicio("Pedaleo suave", 1, "10 min", 0),
      ejercicio("Sprints", 8, "30 s", 60),
      ejercicio("Subida con resistencia", 3, "5 min", 120),
    ],
  },
  6: {
    descripcion: "Trabajo de piernas y glúteos con carga progresiva.",
    caloriasQuemadas: 380,
    equipamiento: ["Barra", "Discos"],
    ejercicios: [
      ejercicio("Sentadilla con barra", 5, "5", 120),
      ejercicio("Peso muerto rumano", 4, "8", 90),
      ejercicio("Zancadas", 3, "12 por pierna", 60),
    ],
  },
  7: {
    descripcion: "Protocolo Tabata: 20 segundos de trabajo y 10 de descanso.",
    caloriasQuemadas: 220,
    equipamiento: ["Cuerda para saltar"],
    ejercicios: [
      ejercicio("Saltar la cuerda", 8, "20 s", 10),
      ejercicio("Flexiones", 8, "20 s", 10),
    ],
  },
  8: {
    descripcion: "Estiramientos suaves para recuperar después de entrenar.",
    caloriasQuemadas: 80,
    equipamiento: ["Mat de yoga"],
    ejercicios: [
      ejercicio("Estiramiento de isquiotibiales", 2, "30 s", 10),
      ejercicio("Estiramiento de cuádriceps", 2, "30 s por pierna", 10),
    ],
  },
};

export const plan = [];

let siguienteIdPlan = 1;

export function generarIdPlan() {
  return siguienteIdPlan++;
}

export function reiniciarDatos() {
  plan.length = 0;
  siguienteIdPlan = 1;
}
