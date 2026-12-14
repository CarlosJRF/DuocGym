import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { GRAPHQL_ENDPOINT } from "./endpoint";

/**
 * Crea un cliente Apollo apuntando al endpoint GraphQL (simulado con MSW).
 * Las pruebas crean un cliente nuevo por caso para no compartir caché.
 */
export function crearClienteApollo() {
  return new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache(),
  });
}

export const apolloClient = crearClienteApollo();
