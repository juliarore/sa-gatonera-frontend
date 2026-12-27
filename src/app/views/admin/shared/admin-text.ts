import { RETRY_LABEL } from '../../../shared/text/retry-label';

export const ADMIN_TEXT = {
  yes: 'Sí',
  no: 'No',
  edit: 'Editar',
  retry: RETRY_LABEL,
  newTab: (label: string) => `${label} (s'obre en una pestanya nova)`,
  saved: 'Canvis desats',
  closeMessage: 'Tancar el missatge',
  badRequest:
    "No s'han pogut desar els canvis perquè alguna dada no és vàlida. Revisa el formulari.",
  saveError: "No s'han pogut desar els canvis. Torna-ho a provar.",
} as const;
