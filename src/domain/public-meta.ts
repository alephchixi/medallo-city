/* API compatible de la capa pública. Public-text trata cadenas y reglas revisadas; public-projection transforma
 * estructuras. Mantener esta fachada evita acoplar sus consumidores a la distribución interna. */
export { cleanMeta, cleanTags, cleanMetaOr, cleanLocator } from './public-text';
export { publicSources, publicExtensionView, publicNodes, publicRelations, publicClaims } from './public-projection';
