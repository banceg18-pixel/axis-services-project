import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/lib/api'

/** Message lisible pour une erreur d'API, avec une explication dédiée aux limitations de débit. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return 'Trop de tentatives. Par sécurité, patientez une minute avant de réessayer.'
    }
    return error.message
  }
  return 'Une erreur inattendue est survenue. Vérifiez votre connexion et réessayez.'
}

/**
 * Reporte les erreurs de validation du serveur sur les champs du formulaire.
 * Retourne le message global à afficher pour les erreurs qui ne visent aucun champ connu.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: ReadonlyArray<Path<T>>,
): string | null {
  if (error instanceof ApiError && error.status === 422 && Object.keys(error.fieldErrors).length > 0) {
    let unmatched: string | null = null
    for (const [field, messages] of Object.entries(error.fieldErrors)) {
      const message = messages[0] ?? 'Valeur invalide.'
      if ((fields as readonly string[]).includes(field)) {
        setError(field as Path<T>, { type: 'server', message })
      } else {
        unmatched ??= message
      }
    }
    return unmatched
  }
  return errorMessage(error)
}

/** URL de redirection interne sûre (jamais vers un autre domaine). */
export function safeRedirect(target: string | null, fallback: string): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return fallback
  return target
}
