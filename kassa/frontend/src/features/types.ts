import type { RouteObject } from 'react-router'

/**
 * Routes apportées par un module fonctionnel, rangées par zone de l'application.
 * Le routeur les fusionne ; une page non fournie par un module reste « en construction ».
 * Les chemins sont relatifs à la zone : merchant → /app, admin → /admin, auth et public → /.
 */
export interface FeatureRoutes {
  public?: RouteObject[]
  auth?: RouteObject[]
  merchant?: RouteObject[]
  admin?: RouteObject[]
  pay?: RouteObject[]
}
