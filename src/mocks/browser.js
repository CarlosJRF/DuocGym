import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

// Service worker que intercepta las peticiones en el navegador.
export const worker = setupWorker(...handlers);
