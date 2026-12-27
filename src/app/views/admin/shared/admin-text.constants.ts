import { NEW_TAB_NOTICE, RETRY_LABEL } from '../../../shared/text/ui-text.constants';

export const ADMIN_TEXT = {
  yes: 'Sí',
  no: 'No',
  edit: 'Editar',
  save: 'Desar els canvis',
  saving: 'Desant...',
  cancel: 'Cancel·lar',
  retry: RETRY_LABEL,
  newTab: (label: string) => `${label}${NEW_TAB_NOTICE}`,
  saved: 'Canvis desats',
  closeMessage: 'Tancar el missatge',
  badRequest:
    "No s'han pogut desar els canvis perquè alguna dada no és vàlida. Revisa el formulari.",
  saveError: "No s'han pogut desar els canvis. Torna-ho a provar.",
} as const;
