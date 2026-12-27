interface HomeQuestion {
  name: 'hasOtherAnimals' | 'hasChildren' | 'hasAllergies' | 'familyAgrees' | 'hasCatExperience';
  legend: string;
  details?: { name: 'otherAnimalsDetails' | 'childrenDetails'; label: string };
}

export const HOME_QUESTIONS: readonly HomeQuestion[] = [
  {
    name: 'hasOtherAnimals',
    legend: 'Actualment, hi conviuen altres animals al domicili?',
    details: {
      name: 'otherAnimalsDetails',
      label: "Indica'n l'espècie, l'edat i si estan esterilitzats.",
    },
  },
  {
    name: 'hasChildren',
    legend: "Hi ha nens a l'habitatge?",
    details: { name: 'childrenDetails', label: "Indica'n les edats." },
  },
  {
    name: 'hasAllergies',
    legend: 'Hi ha algun membre de la família amb al·lèrgia als animals?',
  },
  {
    name: 'familyAgrees',
    legend: "Tots els membres de la família estan d'acord amb l'adopció?",
  },
  {
    name: 'hasCatExperience',
    legend: 'Tens experiència prèvia amb gats?',
  },
];

export const SAFETY_QUESTIONS = {
  windowProtections:
    "L'habitatge disposa d'elements de protecció a finestres, balcons, terrasses o zones exteriors per evitar accidents o fugides? (xarxes de seguretat, mosquiteres reforçades, tancaments, etc.)",
  willingToInstall:
    "Estaries disposat/ada a instal·lar les proteccions abans de formalitzar l'arribada del gat?",
} as const;
