import { JOINT_ADOPTION_LABEL } from '../../../shared/cats/cat.constants';
import { DELETE_DIALOG_TEXT } from '../shared/delete-dialog/delete-dialog';
import { ADMIN_TEXT } from '../shared/admin-text.constants';
import { SortColumn, SortDirection } from '../shared/list-sort';
import { AdminCatsSort, CatFieldError, CatStatus } from './admin-cat.models';
import { REQUIRED_NOTE, FORM_ERRORS } from '../../../shared/forms/form-messages.constants';
import { labelOptions } from '../../../shared/forms/label-options';

export const DEFAULT_SORT: AdminCatsSort = 'entryDate';
export const DEFAULT_SORT_DIRECTION: SortDirection = 'desc';

export const SORT_COLUMNS: readonly SortColumn<AdminCatsSort>[] = [
  { sort: 'name', header: 'Gat', label: 'nom', directions: { asc: 'A-Z', desc: 'Z-A' } },
  {
    sort: 'status',
    header: 'Estat',
    label: 'estat',
    directions: { asc: 'en adopció primer', desc: 'adoptats primer' },
  },
  {
    sort: 'age',
    header: 'Edat',
    label: 'edat',
    directions: { asc: 'més joves primer', desc: 'més grans primer' },
  },
  {
    sort: 'entryDate',
    header: "Data d'entrada",
    label: "data d'entrada",
    directions: { asc: 'més antics primer', desc: 'més recents primer' },
  },
  {
    sort: 'visibility',
    header: 'Visibilitat',
    label: 'visibilitat',
    directions: { asc: 'visibles primer', desc: 'no visibles primer' },
  },
];

export const STATUS_LABELS: Record<CatStatus, string> = {
  available: 'En adopció',
  in_foster: 'En acollida',
  reserved: 'Reservat',
  adopted: 'Adoptat',
};

export const VISIBILITY_LABELS = {
  visible: 'Visible',
  hidden: 'No visible',
} as const;

export const STATUS_OPTIONS = labelOptions(STATUS_LABELS);

export const CATS_LIST_TEXT = {
  title: 'Gats',
  subtitle: "Consulta i gestiona els gats de l'associació.",
  addCat: 'Afegir un gat',
  searchLabel: 'Cerca pel nom del gat',
  searchPlaceholder: 'Cerca pel nom del gat...',
  statusLabel: 'Estat',
  ageLabel: 'Edat',
  allAges: 'Totes les edats',
  urgent: 'Urgents',
  featured: 'Destacats',
  catalogTitle: 'Catàleg de gats',
  caption: "Llistat de gats de l'associació",
  loading: 'Carregant gats...',
  error: "No s'han pogut carregar els gats. Torna-ho a provar.",
  empty: "No s'ha trobat cap gat amb aquests filtres.",
  editFor: (name: string) => `Editar ${name}`,
  sortedBy: 'Ordenats per',
  noun: { one: 'gat', other: 'gats' },
} as const;

export const CAT_DETAIL_TEXT = {
  backToList: 'Tornar al llistat',
  featured: 'Destacat',
  general: {
    title: 'Informació general',
    gender: 'Sexe',
    birthDate: 'Data de naixement',
    entryDate: "Data d'entrada",
    vaccinated: 'Vacunat',
    sterilized: 'Esterilitzat',
    activityLevel: "Nivell d'activitat",
    visibility: 'Visibilitat',
    adoptionFee: "Cost d'adopció",
  },
  compatibility: {
    title: 'Compatibilitat',
    cats: 'Gats',
    dogs: 'Gossos',
    children: 'Infants',
  },
  character: {
    title: 'Caràcter',
    empty: 'Sense característiques assignades',
  },
  story: { title: 'Història' },
  health: {
    title: 'Salut i necessitats',
    healthStatus: 'Estat de salut',
    specialNeeds: 'Necessitats especials',
  },
  group: {
    title: JOINT_ADOPTION_LABEL,
  },
  created: 'Gat creat',
  loading: 'Carregant el gat...',
  notFound: "No s'ha trobat aquest gat.",
  error: "No s'ha pogut carregar el gat. Torna-ho a provar.",
} as const;

export const FEATURED_TEXT = {
  label: "Destacat a la pàgina d'inici",
  summaryNone: "Cap gat destacat. La pàgina d'inici mostrarà gats en adopció.",
  summaryFew: (count: number) =>
    `Només hi ha ${count} ${count === 1 ? 'gat destacat' : 'gats destacats'}. La pàgina d'inici completarà els que falten amb gats en adopció.`,
} as const;

export const CAT_FORM_TEXT = {
  requiredNote: REQUIRED_NOTE,
  summary: 'Revisa els camps marcats',
  name: 'Nom',
  status: 'Estat',
  urgent: 'Adopció urgent',
  featured: "Destacar a la pàgina d'inici",
  featuredUnavailableHelp: 'Només es poden destacar els gats en adopció.',
  feeNote: "Depèn del sexe i de l'esterilització. S'actualitza en desar.",
  birthDateEstimated: 'Data de naixement aproximada',
  errors: {
    required: 'Aquest camp és obligatori.',
    nameMaxLength: FORM_ERRORS.nameMaxLength,
    namePattern: FORM_ERRORS.namePattern,
    invalidDate: 'Introdueix una data vàlida.',
    characteristicsRequired: 'Selecciona almenys una característica.',
  },
  pairedWith: 'Adopció conjunta amb',
  pairedNone: 'Cap',
  save: ADMIN_TEXT.save,
  saving: ADMIN_TEXT.saving,
  cancel: ADMIN_TEXT.cancel,
} as const;

export const CAT_API_FIELD_ERRORS: Partial<Record<string, CatFieldError>> = {
  FEATURED_LIMIT_REACHED: {
    field: 'isFeatured',
    message: "Ja hi ha 3 gats destacats. Desmarca'n un abans de destacar aquest.",
  },
  FEATURED_NOT_AVAILABLE: {
    field: 'isFeatured',
    message: 'Només es poden destacar els gats en adopció.',
  },
  PAIRED_CAT_TAKEN: {
    field: 'pairedCatId',
    message: "Aquest gat ja té una adopció conjunta amb un altre. Separa'ls primer.",
  },
  PAIRED_CAT_NOT_FOUND: {
    field: 'pairedCatId',
    message: "El gat escollit per a l'adopció conjunta ja no existeix. Recarrega la pàgina.",
  },
  PAIRED_CAT_ADOPTED: {
    field: 'pairedCatId',
    message: 'No es pot fer una adopció conjunta amb un gat adoptat.',
  },
  UNKNOWN_CHARACTERISTICS: {
    field: 'characteristicIds',
    message: 'Alguna de les característiques ja no existeix. Recarrega la pàgina.',
  },
};

export const CAT_CREATE_TEXT = {
  heading: 'Crear gat',
  submit: 'Crear el gat',
  saving: 'Creant...',
  loading: 'Carregant el formulari...',
  loadError: "No s'ha pogut carregar el formulari. Torna-ho a provar.",
  retry: ADMIN_TEXT.retry,
  badRequest: "No s'ha pogut crear el gat perquè alguna dada no és vàlida. Revisa el formulari.",
  saveError: "No s'ha pogut crear el gat. Torna-ho a provar.",
} as const;

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const IMAGE_TYPES: readonly string[] = IMAGE_ACCEPT.split(',');
export const IMAGE_MAX_BYTES = 8 * 1024 * 1024;
export const IMAGE_MAX_COUNT = 8;
export const ALT_TEXT_MIN = 10;
export const ALT_TEXT_MAX = 250;
export const PHOTOS_ANCHOR = 'fotos';

export const IMAGE_TEXT = {
  title: 'Fotos',
  empty: 'Aquest gat encara no té fotos.',
  editPhotos: 'Editar fotos',
  cover: 'Portada',
  stripLabel: 'Fotos del gat',
  addPhotos: 'Afegir fotos',
  limit: `Màxim de ${IMAGE_MAX_COUNT} fotos.`,
  filesLabel: 'Fotos',
  progress: (done: number, total: number) => `Pujant ${done} de ${total}...`,
  moveBefore: (n: number) => `Moure la foto ${n} abans`,
  moveAfter: (n: number) => `Moure la foto ${n} després`,
  edit: (n: number) => `Editar el text alternatiu de la foto ${n}`,
  remove: (n: number) => `Eliminar la foto ${n}`,
  uploaded: 'Foto pujada',
  altSaved: 'Text desat',
  moved: (n: number) => `Foto moguda a la posició ${n}`,
  removed: 'Foto eliminada',
  altLabel: 'Text alternatiu',
  save: 'Desar',
  confirmText: 'Segur que vols eliminar aquesta foto?',
  confirm: 'Eliminar',
  cancel: ADMIN_TEXT.cancel,
  errors: {
    fileType: 'Les fotos han de ser JPG, PNG o WebP.',
    fileSize: 'Cada foto pot fer com a màxim 8 MB.',
    tooMany: (room: number) =>
      room === 1
        ? `Només s'ha pujat la primera foto: el màxim és de ${IMAGE_MAX_COUNT} fotos.`
        : `Només s'han pujat les ${room} primeres fotos: el màxim és de ${IMAGE_MAX_COUNT} fotos.`,
    altLength: `El text alternatiu ha de tenir entre ${ALT_TEXT_MIN} i ${ALT_TEXT_MAX} caràcters.`,
    request: "No s'ha pogut completar l'acció. Torna-ho a provar.",
  },
} as const;

export const DELETE_CAT_TEXT = {
  ...DELETE_DIALOG_TEXT,
  actionFor: (name: string) => `Eliminar ${name}`,
  question: (name: string) => `Vols eliminar ${name}? Aquesta acció no es pot desfer.`,
  error: "No s'ha pogut eliminar el gat. Torna-ho a provar.",
  deleted: 'Gat eliminat',
  gone: 'Aquest gat ja no existeix.',
} as const;
