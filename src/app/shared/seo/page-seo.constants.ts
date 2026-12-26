export interface PageSeo {
  description?: string;
  noindex?: boolean;
  image?: string;
}

const OG_IMAGES_PATH = '/images/og';
const ogImage = (name: string) => `${OG_IMAGES_PATH}/${name}.jpg`;

export const DEFAULT_OG_IMAGE = ogImage('og-inici');

const findCompanion: PageSeo = {
  description:
    'Respon un qüestionari sobre la teva llar i el teu estil de vida i descobreix quin gat podria encaixar millor amb tu.',
  image: ogImage('og-troba-company'),
};

export const PAGE_SEO = {
  home: {
    description:
      "Sa Gatonera és una associació de voluntaris de Blanes dedicada a protegir els gats, cuidar les colònies felines i promoure l'adopció responsable.",
  },
  about: {
    description:
      'Associació de voluntariat de Blanes fundada el 2016 per protegir els gats del carrer: cuidem colònies, fem rescats, oferim acollida i busquem família.',
    image: ogImage('og-sobre-nosaltres'),
  },
  process: {
    description:
      "Descobreix com funciona el procés d'adopció de Sa Gatonera a Blanes, des del primer contacte fins a la formalització de l'adopció.",
    image: ogImage('og-proces-adopcio'),
  },
  conditions: {
    description:
      "Coneix les condicions per adoptar un gat de Sa Gatonera: què cal tenir en compte, què inclou l'adopció, el cost i el seguiment posterior.",
    image: ogImage('og-condicions-adopcio'),
  },
  collaborate: {
    description:
      'Descobreix com col·laborar amb Sa Gatonera: donacions econòmiques i materials, voluntariat i com fer-te soci o sòcia.',
    image: ogImage('og-colabora'),
  },
  contact: {
    description:
      'Contacta amb Sa Gatonera per resoldre dubtes sobre adopció, acollida, voluntariat o qualsevol altra consulta.',
    image: ogImage('og-contacte'),
  },
  legalNotice: {
    description:
      "Informació legal del lloc web de l'Associació Sa Gatonera Blanes: titularitat, condicions d'ús, propietat intel·lectual i responsabilitat.",
  },
  privacyPolicy: {
    description:
      "Consulta com l'Associació Sa Gatonera Blanes tracta les teves dades personals, durant quant de temps les conserva i quins drets pots exercir.",
  },
  catalog: {
    description:
      'Descobreix els gats que busquen llar a Sa Gatonera, a Blanes: coneix la seva història, la seva personalitat i les seves necessitats i troba el teu company.',
    image: ogImage('og-gats-adopcio'),
  },
  findCompanion,
  results: { ...findCompanion, noindex: true },
  news: {
    description: "Novetats i notícies de Sa Gatonera, l'associació de gats de Blanes.",
    noindex: true,
  },
  notFound: { noindex: true },
  login: { noindex: true },
} satisfies Record<string, PageSeo>;
