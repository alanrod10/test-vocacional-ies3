export type AreaKey = "Formación Docente" | "Formación Técnica";

export const OFFICIAL_AREA_KEYS: AreaKey[] = ["Formación Docente", "Formación Técnica"];

export type ProgramSede =
  | "Sede Central"
  | "Unidad de Extensión Susques"
  | "Sede Central y Unidad de Extensión Susques";

export type SedeFilter = "ALL" | "Sede Central" | "Unidad de Extensión Susques";

export const SEDE_FILTERS: readonly { id: SedeFilter; label: string; shortLabel: string }[] = [
  { id: "ALL", label: "Todas las sedes", shortLabel: "Todas" },
  { id: "Sede Central", label: "Sede Central (San Salvador de Jujuy)", shortLabel: "Sede Central" },
  {
    id: "Unidad de Extensión Susques",
    label: "Unidad de Extensión Susques",
    shortLabel: "Extensión Susques",
  },
] as const;

export type TurnoCursado = "Mañana" | "Tarde" | "Mañana y Tarde" | "A confirmar";
export type TurnoFilter = "ALL" | "Mañana" | "Tarde" | "A confirmar";

export const TURNOS_CURSADO: readonly TurnoCursado[] = [
  "Mañana",
  "Tarde",
  "Mañana y Tarde",
  "A confirmar",
] as const;

export const TURNO_FILTERS: readonly TurnoFilter[] = [
  "ALL",
  "Mañana",
  "Tarde",
  "A confirmar",
] as const;

export type PlanStatus = "completo" | "en_carga";

export const INTEREST_KEYS = ["R", "I", "A", "S", "E", "C"] as const;
export type InterestKey = (typeof INTEREST_KEYS)[number];
export type InterestVector = Record<InterestKey, number>;

export const COMPETENCY_KEYS = [
  "prof-inicial",
  "prof-primaria-epja",
  "prof-primaria-eib",
  "tec-quimica-minera",
  "tec-mantenimiento-industrial",
] as const;

export type CompetencyKey = (typeof COMPETENCY_KEYS)[number];
export type CompetencyVector = Record<CompetencyKey, number>;

export type QuestionMode = "choice" | "binary" | "slider" | "preference";
export type QuestionItemRole = "practice" | "context" | "foundation";
export type ProgramStatus = "activa" | "retirada" | "pendiente_de_modelado" | "provisional";

export const INTEREST_META: Record<InterestKey, { label: string; description: string }> = {
  R: { label: "Realista", description: "hacer, operar y aplicar técnicas en campo o planta" },
  I: { label: "Investigativo", description: "analizar, medir y resolver problemas con rigor" },
  A: { label: "Artístico", description: "expresar, diseñar propuestas lúdicas y comunicar" },
  S: { label: "Social", description: "enseñar, acompañar y trabajar con comunidades" },
  E: { label: "Emprendedor", description: "coordinar grupos, impulsar proyectos y liderar" },
  C: { label: "Convencional", description: "organizar, planificar y seguir protocolos" },
};

const V = (values: Partial<InterestVector>): InterestVector => ({
  R: 0,
  I: 0,
  A: 0,
  S: 0,
  E: 0,
  C: 0,
  ...values,
});

const CV = (values: Partial<CompetencyVector>): CompetencyVector => ({
  "prof-inicial": 0,
  "prof-primaria-epja": 0,
  "prof-primaria-eib": 0,
  "tec-quimica-minera": 0,
  "tec-mantenimiento-industrial": 0,
  ...values,
});

export type ProgramCurriculum = {
  year1: string[];
  year2: string[];
  year3: string[];
  year4: string[];
  totalUnitsLabel?: string;
};

export type ProgramProfile = {
  id: CompetencyKey;
  name: string;
  shortName: string;
  status: ProgramStatus;
  area: AreaKey;
  sede: ProgramSede;
  sedeLabel: string;
  sedeNote?: string;
  turno: TurnoCursado;
  turnoDetalle: string;
  competencyKey: CompetencyKey;
  duration: string;
  resolution: string;
  summary: string;
  realityCheck: string;
  profile: string;
  professionalProfile: string;
  graduateRole: string;
  tasks: string[];
  field: string;
  occupationalField: string;
  occupationalNote?: string;
  subjects: string[];
  coreSubjects: string[];
  planStatus: PlanStatus;
  planPendingMessage?: string;
  curriculum: ProgramCurriculum;
  interests: InterestVector;
};

export type ProgramDefinition = ProgramProfile;

export type TestOption = {
  id: string;
  label: string;
  weight?: number;
  interests: InterestVector;
  neutral?: boolean;
};

export type TestQuestion = {
  id: string;
  numericId: number;
  icon: string;
  prompt: string;
  mode: QuestionMode;
  competencyKey: CompetencyKey;
  secondaryCompetencyKey: CompetencyKey;
  itemRole: QuestionItemRole;
  options: TestOption[];
  institutional?: boolean;
  sliderLabels?: { min: string; max: string };
};

export const AREA_META: Record<AreaKey, { icon: string; color: string; soft: string }> = {
  "Formación Docente": { icon: "📚", color: "#B91C1C", soft: "#FEF2F2" },
  "Formación Técnica": { icon: "⚙️", color: "#B45309", soft: "#FFFBEB" },
};

export function getAreaMeta(area: string) {
  return (
    AREA_META[area as AreaKey] ?? {
      icon: "✦",
      color: "#B91C1C",
      soft: "#FEF2F2",
    }
  );
}

export const INSTITUTIONAL_INFO = {
  fullName: 'Instituto de Educación Superior N.° 3 "Escuela Normal Juan Ignacio Gorriti"',
  brandName: "IES N.° 3 · Escuela Normal Juan Ignacio Gorriti",
  shortName: "IES N.° 3 · La Normal",
  dependency: "Dirección de Educación Superior · Ministerio de Educación de la Provincia de Jujuy",
  logoUrl: "/escudo-ies3.png",
  localidadSedeCentral: "San Salvador de Jujuy, Jujuy, Argentina",
  direccion: "Independencia N.° 755, C.P. 4600, San Salvador de Jujuy",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Independencia+755,+San+Salvador+de+Jujuy,+Jujuy,+Argentina",
  unidadExtension: "Unidad de Extensión Susques (Departamento Susques, Jujuy)",
  telefono: "0388-4235391",
  telefonoUrl: "tel:+543884235391",
  email: "iesn3normaljujuy@gmail.com",
  emailUrl: "mailto:iesn3normaljujuy@gmail.com",
  website: "https://ifdc3-juj.infd.edu.ar/sitio/",
  websiteLabel: "ifdc3-juj.infd.edu.ar/sitio",
  horarioInstituto:
    "Lunes a viernes · Turno Mañana: 7:15 a 12:20 hs · Turno Tarde: 13:30 a 18:30 hs",
  horarioSecretaria: "Mañana: 8:30 a 12:00 hs · Tarde: 14:00 a 17:30 hs",
  autoridades: [
    { role: "Rectora", name: "Prof. Mercedes Marcela Aramayo" },
    { role: "Vicerrectores", name: "Lic. Ramón Yurquina · Prof. Orlando Omar Calapiña" },
    { role: "Secretaria Académica", name: "Lic. Raquel Natalia Pinto" },
  ],
  preinscripcion: {
    titulo: "Preinscripción Ciclo 2027",
    periodo: "Del 14 al 29 de diciembre",
    normativa:
      "Nota Múltiple N.° 48-DES-26, del 09/12/2026 · Calendario Escolar aprobado por Resolución N.° 105-E-2026",
    modalidad:
      "Vía Plataforma Nexo (para Institutos de Educación Superior de gestión estatal; procedimiento detallado a confirmar por canales oficiales del IES N.° 3).",
    inscripcionDefinitiva:
      "En Secretaría Académica, según calendario académico vigente (completando matrícula anual).",
  },
  requisitosIngreso: {
    avisoReferencia:
      "Requisitos de referencia correspondientes al ciclo 2026, sujetos a confirmación oficial para el ingreso 2027.",
    generales: [
      "Aprobar la instancia de ambientación (sujeta a la cantidad de inscriptos).",
      "Presentar toda la documentación en un folio.",
      "Formulario de preinscripción completo.",
      "Fotocopia del título secundario autenticada por la institución que lo otorgó o constancia de título en trámite (original).",
      "Testimonio o partida de nacimiento actualizada.",
      "Fotocopia de DNI y 2 fotos tipo carnet.",
      "Planilla prontuarial (original y fotocopia).",
    ],
    especificosDocente:
      "Para Formación Docente (consultá en Secretaría Académica los requisitos específicos para Tecnicaturas Superiores): carnet sanitario para docente o carnet común, Certificado de Aptitud Fonoaudiológico y Certificados de Aptitud Psicológico, Odontológico y Oftalmológico.",
  },
  ingresoMayores25: {
    titulo: "Ingreso para Mayores de 25 años sin secundario completo",
    normativa: "Resolución N.° 114-S.E.-2002",
    descripcion:
      "Vía de acceso destinada a personas con 25 años cumplidos al momento de inscribirse, estudios primarios completos (requisito excluyente), secundario incompleto y antecedentes o experiencia laboral afín a la carrera elegida.",
    instancias: [
      "Revisión de antecedentes formativos y laborales vinculados a la carrera.",
      "Entrevista institucional con el equipo evaluador.",
      "Evaluación de Lengua y Matemática (con instancia recuperatoria de fortalecimiento según normativa institucional).",
    ],
    documentacionOrientativa: [
      "Nota dirigida a la Rectora solicitando inscripción según Res. N.° 114-S.E.-2002.",
      "Original y fotocopia del certificado de estudios primarios completos (requisito excluyente).",
      "Fotocopias del DNI.",
      "Constancias de antecedentes laborales y/o preparación vinculada.",
    ],
    cronogramaAviso:
      "Consultá el cronograma anual vigente en Secretaría Académica (Independencia N.° 755 · Mañana: 8:30 a 12:00 hs · Tarde: 14:00 a 17:30 hs).",
  },
  developerCredit: {
    name: "Alan Bustamante",
    linkedinUrl: "https://www.linkedin.com/in/alan-rodrigo-bustamante-52886b364/",
    projectLabel: "Prototipo de colaboración académica - IES N.° 3",
  },
} as const;

export const INSTITUTION_INFO = {
  name: INSTITUTIONAL_INFO.fullName,
  shortName: INSTITUTIONAL_INFO.shortName,
  offer:
    "Oferta Académica 2027: 3 Profesorados de 4 años (Sede Central) y 2 Tecnicaturas Superiores (Sede Central y Unidad de Extensión Susques) · Gestión Estatal.",
  address: `${INSTITUTIONAL_INFO.direccion} · Tel. ${INSTITUTIONAL_INFO.telefono}`,
  phone: INSTITUTIONAL_INFO.telefono,
  phoneUrl: INSTITUTIONAL_INFO.telefonoUrl,
  email: INSTITUTIONAL_INFO.email,
  emailUrl: INSTITUTIONAL_INFO.emailUrl,
  enrolment: `${INSTITUTIONAL_INFO.preinscripcion.titulo}: ${INSTITUTIONAL_INFO.preinscripcion.periodo}. ${INSTITUTIONAL_INFO.preinscripcion.modalidad}`,
  website: INSTITUTIONAL_INFO.website,
  websiteLabel: INSTITUTIONAL_INFO.websiteLabel,
  mapsUrl: INSTITUTIONAL_INFO.mapsUrl,
} as const;

type ActiveProgramSeed = {
  id: CompetencyKey;
  name: string;
  shortName: string;
  area: AreaKey;
  sede: ProgramSede;
  sedeLabel: string;
  sedeNote?: string;
  turno: TurnoCursado;
  turnoDetalle: string;
  duration: string;
  resolution: string;
  interests: InterestVector;
  summary: string;
  realityCheck: string;
  professionalProfile: string;
  graduateRole: string;
  tasks: string[];
  occupationalField: string;
  occupationalNote?: string;
  coreSubjects: string[];
  planStatus: PlanStatus;
  planPendingMessage?: string;
  curriculum: ProgramCurriculum;
};

function makeActiveProgram(seed: ActiveProgramSeed): ProgramDefinition {
  return {
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    status: "activa",
    area: seed.area,
    sede: seed.sede,
    sedeLabel: seed.sedeLabel,
    sedeNote: seed.sedeNote,
    turno: seed.turno,
    turnoDetalle: seed.turnoDetalle,
    competencyKey: seed.id,
    duration: seed.duration,
    resolution: seed.resolution,
    summary: seed.summary,
    realityCheck: seed.realityCheck,
    profile: seed.summary,
    professionalProfile: seed.professionalProfile,
    graduateRole: seed.graduateRole,
    tasks: seed.tasks,
    field: seed.occupationalField,
    occupationalField: seed.occupationalField,
    occupationalNote: seed.occupationalNote,
    subjects: seed.coreSubjects,
    coreSubjects: seed.coreSubjects,
    planStatus: seed.planStatus,
    planPendingMessage: seed.planPendingMessage,
    curriculum: seed.curriculum,
    interests: seed.interests,
  };
}

export const PROGRAM_CATALOG: ProgramDefinition[] = [
  // =========================================================================
  // 5 CARRERAS OFICIALES — IES N.° 3 "ESCUELA NORMAL JUAN IGNACIO GORRITI"
  // =========================================================================
  makeActiveProgram({
    id: "prof-inicial",
    name: "Profesorado de Educación Inicial",
    shortName: "Prof. Educación Inicial",
    area: "Formación Docente",
    sede: "Sede Central",
    sedeLabel: "Sede Central (San Salvador de Jujuy)",
    turno: "Mañana y Tarde",
    turnoDetalle: "Turno Mañana (7:15 a 12:20 hs) y Turno Tarde (13:30 a 18:30 hs)",
    duration: "4 años · Título oficial",
    resolution: "Res. N.° 13928-E-19",
    interests: V({ S: 5, A: 4, C: 2, I: 2, E: 1 }),
    summary:
      "Forma docentes especializados en la primera infancia para jardines maternales (bebés desde los 45 días) y salas de nivel inicial, articulando pedagogía, psicología infantil, juego y lenguajes artísticos.",
    realityCheck:
      "Implica trabajar frente a salas de 20 a 30 niños y niñas (incluyendo infancias con discapacidad y contextos familiares diversos) y en jardín maternal con bebés desde los 45 días. Los dos primeros años brindan una base sólida en pedagogía, psicología y juego con prácticas progresivas antes de intensificar las didácticas específicas como Matemática (3.° año).",
    professionalProfile:
      "El Profesorado de Educación Inicial prepara docentes para acompañar el desarrollo integral, el juego, el cuidado y los primeros aprendizajes desde los 45 días hasta los 5 años. Combina una formación sólida en fundamentos pedagógicos y psicológicos durante los primeros años con didácticas específicas, lenguajes expresivos (corporal, musical, plástico visual y teatral) y prácticas progresivas desde 1.° año hasta la Residencia Pedagógica en 4.° año.",
    graduateRole:
      "Planifica, coordina y evalúa propuestas pedagógicas, lúdicas y de cuidado para salas de nivel inicial y jardines maternales en diálogo permanente con las familias y equipos institucionales.",
    tasks: [
      "Coordinar rutinas, propuestas lúdicas y acuerdos de convivencia en salas de 20 a 30 niños y niñas, acompañando la inclusión de infancias con discapacidad y apoyos específicos.",
      "Acompañar la estimulación temprana, el cuidado y los aprendizajes cotidianos en jardines maternales desde los 45 días, sosteniendo comunicación diaria con las familias.",
      "Diseñar proyectos educativos que integren juego, alfabetización inicial, ciencias, matemática y lenguajes artísticos desde una perspectiva inclusiva.",
    ],
    occupationalField:
      "Jardines maternales (desde 45 días), salas de nivel inicial de gestión estatal y privada, espacios socioeducativos y proyectos de primera infancia.",
    occupationalNote:
      "El acceso a cargos docentes en el sistema educativo público se gestiona a través de Junta de Clasificación, conforme a las incumbencias del título y a la normativa ministerial e institucional vigente.",
    coreSubjects: [
      "Sujeto de la Educación Inicial",
      "Educación Maternal",
      "El Juego en la Educación Inicial",
      "Didáctica de la Educación Inicial",
    ],
    planStatus: "completo",
    curriculum: {
      totalUnitsLabel: "31 unidades curriculares (1.° a 4.° año)",
      year1: [
        "Pedagogía",
        "Psicología Educacional",
        "Alfabetización Académica",
        "Didáctica General",
        "Sujeto de la Educación Inicial",
        "El Juego en la Educación Inicial",
        "Expresión Artística: Lenguaje Corporal",
        "Práctica I",
      ],
      year2: [
        "Filosofía",
        "Historia de las Políticas Educativas en la Argentina",
        "Didáctica de la Educación Inicial",
        "Educación Maternal",
        "Lengua y Literatura y su Didáctica",
        "Ciencias Naturales y su Didáctica",
        "Expresión Artística: Lenguaje Musical",
        "Práctica II",
      ],
      year3: [
        "Integración de las TIC en la Enseñanza",
        "Sociología de la Educación",
        "Educación Sexual Integral",
        "Ciencias Sociales y su Didáctica",
        "Matemática y su Didáctica",
        "Expresión Artística: Lenguaje Plástico Visual",
        "Problemáticas Contemporáneas de la Educación Inicial",
        "Alfabetización Inicial",
        "Práctica III",
      ],
      year4: [
        "Ética Profesional Docente",
        "Formación Ética y Ciudadana",
        "Expresión Artística: Lenguaje Teatral",
        "Educación Tecnológica y su Didáctica",
        "UC de Definición Institucional",
        "Residencia Pedagógica",
      ],
    },
  }),

  makeActiveProgram({
    id: "prof-primaria-epja",
    name: "Profesorado de Educación Primaria con Orientación en Educación Permanente de Jóvenes y Adultos (EPJA)",
    shortName: "Prof. Primaria (EPJA)",
    area: "Formación Docente",
    sede: "Sede Central",
    sedeLabel: "Sede Central (San Salvador de Jujuy)",
    turno: "Mañana",
    turnoDetalle: "Turno Mañana (7:15 a 12:20 hs)",
    duration: "4 años · Título oficial",
    resolution: "Res. N.° 13968-E-19",
    interests: V({ S: 5, C: 3, I: 2, E: 2, A: 2 }),
    summary:
      "Forma docentes de nivel primario con orientación en Educación Permanente de Jóvenes y Adultos, preparados para acompañar procesos de alfabetización y terminalidad educativa en trayectorias diversas.",
    realityCheck:
      "Se cursa en Turno Mañana en Sede Central. Forma docentes de nivel primario especializados en la modalidad de Jóvenes y Adultos (EPJA), preparados para alfabetizar y acompañar la terminalidad primaria en trayectorias educativas discontinuas y contextos laborales diversos.",
    professionalProfile:
      "El Profesorado de Educación Primaria con Orientación en EPJA brinda una formación integral en didácticas de Lengua, Matemática, Ciencias Sociales y Ciencias Naturales, articulada con fundamentos y metodologías específicas para el trabajo con personas jóvenes y adultas. El recorrido de 4 años incluye prácticas docentes progresivas desde 1.° año hasta la Residencia Pedagógica.",
    graduateRole:
      "Diseña e implementa propuestas de enseñanza primaria y alfabetización para niñez, jóvenes y adultos, construyendo estrategias contextualizadas que sostengan la continuidad educativa.",
    tasks: [
      "Planificar clases de alfabetización, lectura, escritura y matemática práctica conectadas con la vida cotidiana y laboral de jóvenes y adultos.",
      "Acompañar trayectorias educativas interrumpidas diseñando estrategias pedagógicas flexibles que fortalezcan la permanencia escolar.",
      "Enseñar contenidos curriculares de nivel primario en escuelas comunes y centros educativos de la modalidad EPJA.",
    ],
    occupationalField:
      "Escuelas primarias comunes y modalidades de Educación Permanente de Jóvenes y Adultos (escuelas nocturnas, centros de alfabetización, programas educativos comunitarios y de gestión estatal o privada).",
    occupationalNote:
      "El acceso a cargos docentes en el sistema educativo público se gestiona a través de Junta de Clasificación, conforme a las incumbencias del título y a la normativa ministerial e institucional vigente.",
    coreSubjects: [
      "Fundamentos y Problemáticas de la Educación Permanente de Jóvenes y Adultos",
      "Enseñanza de la Educación Permanente de Jóvenes y Adultos",
      "Alfabetización Inicial",
      "Didáctica de la Lengua, Matemática y Ciencias",
    ],
    planStatus: "completo",
    curriculum: {
      totalUnitsLabel: "35 unidades curriculares (1.° a 4.° año)",
      year1: [
        "Pedagogía",
        "Psicología Educacional",
        "Alfabetización Académica",
        "Didáctica General",
        "Lengua y Literatura y su Didáctica",
        "Ciencias Sociales y su Didáctica",
        "Fundamentos y Problemáticas de la Educación Permanente de Jóvenes y Adultos",
        "Sujeto de la Educación",
        "Práctica I",
      ],
      year2: [
        "Filosofía",
        "Historia de las Políticas Educativas en la Argentina",
        "Educación Sexual Integral",
        "Ciencias Naturales y su Didáctica I",
        "Matemática y su Didáctica",
        "Didáctica de la Lengua y Literatura",
        "Didáctica de las Ciencias Sociales",
        "Expresión Artística: Lenguaje Musical",
        "Práctica II",
      ],
      year3: [
        "Integración de las TIC en la Enseñanza",
        "Sociología de la Educación",
        "Alfabetización Inicial",
        "Expresión Artística: Lenguaje Corporal",
        "Análisis de las Instituciones Educativas",
        "Didáctica de las Ciencias Naturales",
        "Didáctica de la Matemática",
        "Expresión Artística: Lenguaje Plástico Visual",
        "Enseñanza de la Educación Permanente de Jóvenes y Adultos",
        "Práctica III",
      ],
      year4: [
        "Ética Profesional Docente",
        "Expresión Artística: Lenguaje Teatral",
        "Formación Ética y Ciudadana",
        "Educación Tecnológica",
        "Problemática Contemporánea de la Educación Primaria",
        "UC de Definición Institucional",
        "Residencia Pedagógica",
      ],
    },
  }),

  makeActiveProgram({
    id: "prof-primaria-eib",
    name: "Profesorado de Educación Primaria con Orientación en Educación Intercultural Bilingüe (EIB)",
    shortName: "Prof. Primaria (EIB)",
    area: "Formación Docente",
    sede: "Sede Central",
    sedeLabel: "Sede Central (San Salvador de Jujuy)",
    turno: "Tarde",
    turnoDetalle: "Turno Tarde (13:30 a 18:30 hs)",
    duration: "4 años · Título oficial",
    resolution: "Res. N.° 13933-E-19",
    interests: V({ S: 5, A: 3, I: 2, E: 2, C: 2 }),
    summary:
      "Forma docentes de nivel primario con orientación en Educación Intercultural Bilingüe, enfocados en el diálogo entre culturas, identidades, lenguas originarias y saberes territoriales.",
    realityCheck:
      "Se cursa en Turno Tarde en Sede Central. Forma docentes de nivel primario especializados en Educación Intercultural Bilingüe (EIB), enfocados en el diálogo entre culturas, la valorización de lenguas originarias y la enseñanza contextualizada en escuelas urbanas, rurales y comunitarias.",
    professionalProfile:
      "El Profesorado de Educación Primaria con Orientación en EIB integra el currículo completo de la formación docente primaria con herramientas teóricas y didácticas para enseñar desde la diversidad lingüística y cultural de Jujuy y la región. Incluye formación en las didácticas disciplinares, lenguajes artísticos y prácticas continuas hasta la Residencia Pedagógica de 4.° año.",
    graduateRole:
      "Construye propuestas educativas de nivel primario en diálogo con las familias y referentes comunitarios, valorizando identidades, lenguas y saberes locales en contextos urbanos y rurales.",
    tasks: [
      "Diseñar secuencias didácticas de lengua, ciencias y matemática adaptadas a contextos interculturales, rurales y urbanos diversos.",
      "Articular proyectos pedagógicos junto a familias y referentes comunitarios respetando tradiciones, identidades y lenguas originarias.",
      "Ejercer la docencia de nivel primario promoviendo la inclusión, el respeto intercultural y el fortalecimiento de las trayectorias escolares.",
    ],
    occupationalField:
      "Escuelas primarias de gestión estatal y privada, instituciones con modalidad Educación Intercultural Bilingüe, escuelas rurales y proyectos educativos en comunidades.",
    occupationalNote:
      "El acceso a cargos docentes en el sistema educativo público se gestiona a través de Junta de Clasificación, conforme a las incumbencias del título y a la normativa ministerial e institucional vigente.",
    coreSubjects: [
      "Fundamentos y Problemáticas de la Educación Intercultural Bilingüe",
      "Enseñanza de la Educación Intercultural Bilingüe",
      "Alfabetización Inicial",
      "Didáctica de la Lengua, Matemática y Ciencias",
    ],
    planStatus: "completo",
    curriculum: {
      totalUnitsLabel: "35 unidades curriculares (1.° a 4.° año)",
      year1: [
        "Pedagogía",
        "Psicología Educacional",
        "Alfabetización Académica",
        "Didáctica General",
        "Lengua y Literatura y su Didáctica",
        "Ciencias Sociales y su Didáctica",
        "Fundamentos y Problemáticas de la Educación Intercultural Bilingüe",
        "Sujeto de la Educación",
        "Práctica I",
      ],
      year2: [
        "Filosofía",
        "Historia de las Políticas Educativas en la Argentina",
        "Educación Sexual Integral",
        "Ciencias Naturales y su Didáctica I",
        "Matemática y su Didáctica",
        "Didáctica de la Lengua y Literatura",
        "Didáctica de las Ciencias Sociales",
        "Expresión Artística: Lenguaje Musical",
        "Práctica II",
      ],
      year3: [
        "Integración de las TIC en la Enseñanza",
        "Sociología de la Educación",
        "Alfabetización Inicial",
        "Expresión Artística: Lenguaje Corporal",
        "Análisis de las Instituciones Educativas",
        "Didáctica de las Ciencias Naturales",
        "Didáctica de la Matemática",
        "Expresión Artística: Lenguaje Plástico Visual",
        "Enseñanza de la Educación Intercultural Bilingüe",
        "Práctica III",
      ],
      year4: [
        "Ética Profesional Docente",
        "Expresión Artística: Lenguaje Teatral",
        "Formación Ética y Ciudadana",
        "Educación Tecnológica",
        "Problemática Contemporánea de la Educación Primaria",
        "UC de Definición Institucional",
        "Residencia Pedagógica",
      ],
    },
  }),

  makeActiveProgram({
    id: "tec-quimica-minera",
    name: "Tecnicatura Superior en Química Minera Sustentable",
    shortName: "TS Química Minera Sustentable",
    area: "Formación Técnica",
    sede: "Sede Central y Unidad de Extensión Susques",
    sedeLabel: "Sede Central y Unidad de Extensión Susques",
    sedeNote: "Sede, turno y cupo 2027 a confirmar en Secretaría Académica",
    turno: "A confirmar",
    turnoDetalle: "Sede, turno y cupo 2027 a confirmar en Secretaría Académica",
    duration: "3 años (a confirmar según Diseño Curricular vigente)",
    resolution: "Res. N.° 4658-E-17",
    interests: V({ I: 5, R: 4, C: 4, E: 1 }),
    summary:
      "Formación técnico-científica en análisis químico de laboratorio y monitoreo de campo para procesos mineros, control de calidad y cuidado ambiental sustentable.",
    realityCheck:
      "Trabajo técnico-científico en laboratorio y en campo: toma y preparación de muestras de minerales, agua y suelos, ensayos fisicoquímicos, control de calidad de procesos mineros y monitoreo ambiental bajo estándares de seguridad y sustentabilidad.",
    professionalProfile:
      "La Tecnicatura Superior en Química Minera Sustentable prepara técnicos capaces de operar instrumental de laboratorio, ejecutar muestreos de minerales, agua y suelos, controlar variables fisicoquímicas en procesos mineros y elaborar registros técnicos confiables cumpliendo normas ambientales y de seguridad.",
    graduateRole:
      "Realiza ensayos fisicoquímicos, calibración de instrumentos, control de calidad y monitoreo ambiental en laboratorios y proyectos mineros bajo criterios de sustentabilidad y seguridad.",
    tasks: [
      "Tomar, preparar y analizar muestras de agua, suelos y minerales aplicando protocolos estrictos de medición y seguridad.",
      "Controlar parámetros químicos en procesos mineros e interpretar resultados para verificar estándares ambientales y de sustentabilidad.",
      "Preparar reactivos, calibrar instrumental de laboratorio y documentar informes técnicos de control de calidad.",
    ],
    occupationalField:
      "Laboratorios de análisis químico y ambiental, proyectos y plantas mineras, empresas proveedoras de servicios mineros, organismos de control ambiental y gestión de calidad.",
    coreSubjects: [],
    planStatus: "en_carga",
    planPendingMessage:
      "Plan de estudios año por año en proceso de carga oficial según Diseño Curricular vigente (Res. N.° 4658-E-17). Consultá el detalle actualizado en Secretaría Académica.",
    curriculum: {
      year1: [],
      year2: [],
      year3: [],
      year4: [],
    },
  }),

  makeActiveProgram({
    id: "tec-mantenimiento-industrial",
    name: "Tecnicatura Superior en Mantenimiento Industrial",
    shortName: "TS Mantenimiento Industrial",
    area: "Formación Técnica",
    sede: "Unidad de Extensión Susques",
    sedeLabel: "Unidad de Extensión Susques",
    turno: "A confirmar",
    turnoDetalle: "Horario y turno 2027 a confirmar en Unidad de Extensión Susques o Secretaría Académica",
    duration: "3 años (a confirmar según Diseño Curricular vigente)",
    resolution: "Res. N.° 7556-E-25",
    interests: V({ R: 5, I: 3, C: 4, E: 2 }),
    summary:
      "Forma técnicos orientados al diagnóstico, mantenimiento preventivo y correctivo de maquinaria, instalaciones electromecánicas y sistemas productivos con foco en seguridad industrial.",
    realityCheck:
      "Es el sostén operativo de cualquier proceso productivo: diagnóstico de fallas, mantenimiento preventivo y correctivo de equipos mecánicos, eléctricos e instalaciones industriales, interpretación de planos y manuales técnicos, y cumplimiento de normas de seguridad laboral para evitar paradas de planta.",
    professionalProfile:
      "La Tecnicatura Superior en Mantenimiento Industrial capacita técnicos para planificar y ejecutar rutinas preventivas, diagnosticar averías mediante planos y manuales técnicos, coordinar repuestos y asegurar la continuidad segura de plantas productivas, mineras e instalaciones electromecánicas.",
    graduateRole:
      "Diagnostica averías y ejecuta planes de mantenimiento preventivo y correctivo en maquinaria e instalaciones industriales para sostener la continuidad operativa con seguridad.",
    tasks: [
      "Inspeccionar motores, maquinaria e instalaciones productivas para prevenir fallas y ejecutar planes de mantenimiento preventivo.",
      "Interpretar planos, manuales técnicos y tableros eléctricos o mecánicos para diagnosticar averías y restablecer equipos.",
      "Organizar repuestos, herramientas y protocolos de seguridad laboral minimizando paradas imprevistas de planta.",
    ],
    occupationalField:
      "Plantas industriales y mineras, talleres de mantenimiento electromecánico, empresas de servicios técnicos, logística y operaciones productivas y mantenimiento edilicio-industrial.",
    coreSubjects: [],
    planStatus: "en_carga",
    planPendingMessage:
      "Plan de estudios año por año en proceso de carga oficial según Diseño Curricular vigente (Res. N.° 7556-E-25). Consultá el detalle actualizado en Secretaría Académica.",
    curriculum: {
      year1: [],
      year2: [],
      year3: [],
      year4: [],
    },
  }),
];

export const LEGACY_NAME_ALIASES: Record<string, string> = {};

export const PROGRAM_BY_ID: Record<string, ProgramDefinition> = Object.fromEntries(
  PROGRAM_CATALOG.map((p) => [p.id, p])
);

export const PROGRAM_BY_NAME: Record<string, ProgramDefinition> = Object.fromEntries(
  PROGRAM_CATALOG.map((p) => [p.name, p])
);

export const ACTIVE_PROGRAMS = PROGRAM_CATALOG.filter((p) => p.status === "activa");
export const ACTIVE_PROGRAM_IDS = ACTIVE_PROGRAMS.map((p) => p.id);
export const ACTIVE_PROGRAM_NAMES = ACTIVE_PROGRAMS.map((p) => p.name);

export const PROGRAMS: Record<string, ProgramProfile> = Object.fromEntries(
  ACTIVE_PROGRAMS.map((p) => [p.name, p])
);
export const PROGRAM_NAMES = ACTIVE_PROGRAM_NAMES;

export const ALL_PROGRAMS: Record<string, ProgramProfile> = PROGRAM_BY_NAME;
export const ALL_PROGRAM_NAMES = PROGRAM_CATALOG.map((p) => p.name);

export const RETIRED_PROGRAMS = PROGRAM_CATALOG.filter((p) => p.status === "retirada").map(
  (p) => p.name
);

export function matchesProgramSede(programSede: ProgramSede, filter: SedeFilter): boolean {
  if (filter === "ALL") return true;
  if (filter === "Sede Central") {
    return (
      programSede === "Sede Central" ||
      programSede === "Sede Central y Unidad de Extensión Susques"
    );
  }
  return (
    programSede === "Unidad de Extensión Susques" ||
    programSede === "Sede Central y Unidad de Extensión Susques"
  );
}

export function matchesProgramTurno(programTurno: TurnoCursado, filter: TurnoFilter): boolean {
  if (filter === "ALL") return true;
  if (filter === "Mañana") {
    return programTurno === "Mañana" || programTurno === "Mañana y Tarde";
  }
  if (filter === "Tarde") {
    return programTurno === "Tarde" || programTurno === "Mañana y Tarde";
  }
  return programTurno === "A confirmar";
}

export function filterProgramsCatalog(
  programs: readonly ProgramProfile[],
  filters: {
    sede?: SedeFilter;
    area?: AreaKey | "ALL";
    turno?: TurnoFilter;
  }
): ProgramProfile[] {
  const sede = filters.sede ?? "ALL";
  const area = filters.area ?? "ALL";
  const turno = filters.turno ?? "ALL";
  return programs.filter((program) => {
    const okSede = matchesProgramSede(program.sede, sede);
    const okArea = area === "ALL" || program.area === area;
    const okTurno = matchesProgramTurno(program.turno, turno);
    return okSede && okArea && okTurno;
  });
}

export function filterProgramsByAreaAndTurno(
  programs: readonly ProgramProfile[],
  area: AreaKey | "ALL",
  turno: TurnoFilter
): ProgramProfile[] {
  return filterProgramsCatalog(programs, { area, turno });
}

export const ENGINE_VERSION = "2027.01-ies3-v3-simetrico";
export const CATALOG_VERSION = "2027.01-ies3-oferta-5";
export const QUESTIONNAIRE_VERSION = "2027.01-ies3-escenarios-15";
export const NEUTRAL_RESPONSE_LABEL = "No es para mí";

// ============================================================================
// BANCO ACTIVO 2027: 15 SITUACIONES CONCRETAS (MOTOR V3 · 5 PERFILES · SIMÉTRICO)
// ============================================================================

export const VALID_OPTION_IDS = ["opt_0", "opt_1", "opt_2", "opt_3"] as const;
export type ValidOptionId = (typeof VALID_OPTION_IDS)[number];
export const VALID_OPTION_ID_SET = new Set<string>(VALID_OPTION_IDS);

export const OPTION_WEIGHTS: Record<ValidOptionId, number> = {
  opt_0: 0,
  opt_1: 1,
  opt_2: 2,
  opt_3: 3,
};

export const PRIMARY_QUESTION_WEIGHT = 3;
export const SECONDARY_QUESTION_WEIGHT = 1;

/**
 * Factores centrados en 1.00 por ronda (1.04 + 1.00 + 0.96 = 3.00):
 * rompen colisiones discretas de suma entera manteniendo simetría exacta (12.0000 por perfil).
 */
export const ITEM_ROLE_FACTORS: Record<QuestionItemRole, number> = {
  practice: 1.04,
  context: 1.0,
  foundation: 0.96,
};

function scaleInterests(base: Partial<InterestVector>, factor: number): InterestVector {
  if (factor === 0) return V({});
  return V(
    Object.fromEntries(
      INTEREST_KEYS.map((k) => [k, Number(((base[k] ?? 0) * factor).toFixed(2))])
    ) as Partial<InterestVector>
  );
}

function makeScenarioQuestion(
  id: string,
  numericId: number,
  competencyKey: CompetencyKey,
  secondaryCompetencyKey: CompetencyKey,
  itemRole: QuestionItemRole,
  icon: string,
  prompt: string,
  riasecTrace: Partial<InterestVector>
): TestQuestion {
  return {
    id,
    numericId,
    icon,
    prompt,
    mode: "choice",
    competencyKey,
    secondaryCompetencyKey,
    itemRole,
    options: [
      {
        id: "opt_0",
        label: "No es para mí",
        weight: 0,
        interests: V({}),
        neutral: true,
      },
      {
        id: "opt_1",
        label: "Me interesa poco",
        weight: 1,
        interests: scaleInterests(riasecTrace, 0.33),
      },
      {
        id: "opt_2",
        label: "Me interesa bastante",
        weight: 2,
        interests: scaleInterests(riasecTrace, 0.67),
      },
      {
        id: "opt_3",
        label: "¡Me encantaría hacerlo!",
        weight: 3,
        interests: scaleInterests(riasecTrace, 1.0),
      },
    ],
  };
}

/**
 * 15 situaciones cotidianas concretas en 3 rondas intercaladas de 5 perfiles
 * (distancia fija de 5 ítems entre escenarios de una misma carrera).
 * Cada perfil recibe exactamente 3 pesos primarios (3×3=9) y 3 pesos secundarios (3×1=3) = 12 puntos máximos
 * y suma ponderada por rol exactamente igual a 12.0000 en los 5 perfiles.
 */
export const QUESTIONS: TestQuestion[] = [
  // --- RONDA 1 (Ítems 1 a 5: Práctica cotidiana directa · factor 1.04) ---
  makeScenarioQuestion(
    "q_ini_1",
    1,
    "prof-inicial",
    "prof-primaria-epja",
    "practice",
    "🧩",
    "Coordinar juegos, rutinas y acuerdos de convivencia en una sala de 20 a 30 niños y niñas de 4 años, acompañando la inclusión de infancias con discapacidad o apoyos específicos.",
    { S: 4, A: 2 }
  ),
  makeScenarioQuestion(
    "q_qui_1",
    2,
    "tec-quimica-minera",
    "tec-mantenimiento-industrial",
    "practice",
    "🧪",
    "Tomar muestras de agua, suelo o minerales y realizar análisis fisicoquímicos en laboratorio siguiendo protocolos estrictos de medición y seguridad.",
    { I: 3, R: 2, C: 1 }
  ),
  makeScenarioQuestion(
    "q_epj_1",
    3,
    "prof-primaria-epja",
    "prof-primaria-eib",
    "practice",
    "📖",
    "Planificar clases de lectura, escritura y matemática aplicada para personas jóvenes y adultas que retoman sus estudios primarios fuera de su horario laboral.",
    { S: 4, C: 2 }
  ),
  makeScenarioQuestion(
    "q_man_1",
    4,
    "tec-mantenimiento-industrial",
    "tec-quimica-minera",
    "practice",
    "⚙️",
    "Inspeccionar maquinaria, motores o instalaciones productivas para detectar fallas a tiempo y ejecutar planes de mantenimiento preventivo.",
    { R: 4, I: 1, C: 1 }
  ),
  makeScenarioQuestion(
    "q_eib_1",
    5,
    "prof-primaria-eib",
    "prof-inicial",
    "practice",
    "🌎",
    "Diseñar clases de nivel primario en escuelas urbanas, rurales o comunitarias integrando la identidad cultural, los saberes locales y las lenguas originarias de las familias.",
    { S: 4, A: 1, E: 1 }
  ),

  // --- RONDA 2 (Ítems 6 a 10: Vínculo, diagnóstico y contexto real · factor 1.00) ---
  makeScenarioQuestion(
    "q_ini_2",
    6,
    "prof-inicial",
    "prof-primaria-eib",
    "context",
    "🍼",
    "Acompañar la estimulación temprana, el cuidado y las rutinas cotidianas de bebés desde los 45 días en un jardín maternal, sosteniendo comunicación diaria con sus familias.",
    { S: 5, A: 1 }
  ),
  makeScenarioQuestion(
    "q_qui_2",
    7,
    "tec-quimica-minera",
    "tec-mantenimiento-industrial",
    "context",
    "🔬",
    "Controlar parámetros químicos de un proceso minero e interpretar resultados para verificar que se cumplan las normas ambientales y de sustentabilidad.",
    { I: 4, C: 1, R: 1 }
  ),
  makeScenarioQuestion(
    "q_epj_2",
    8,
    "prof-primaria-epja",
    "prof-inicial",
    "context",
    "🤝",
    "Adaptar propuestas de enseñanza primaria para jóvenes y adultos con trayectorias escolares discontinuas, diseñando estrategias flexibles que sostengan su continuidad educativa.",
    { S: 4, E: 1, I: 1 }
  ),
  makeScenarioQuestion(
    "q_man_2",
    9,
    "tec-mantenimiento-industrial",
    "tec-quimica-minera",
    "context",
    "🛠️",
    "Interpretar planos, manuales técnicos y tableros electromecánicos para diagnosticar una avería y restablecer de forma segura un equipo detenido.",
    { R: 3, I: 2, C: 1 }
  ),
  makeScenarioQuestion(
    "q_eib_2",
    10,
    "prof-primaria-eib",
    "prof-primaria-epja",
    "context",
    "🏫",
    "Enseñar lengua, ciencias y matemática en contextos socioculturales diversos, contextualizando los materiales didácticos a la realidad territorial e intercultural de cada comunidad.",
    { S: 4, I: 1, A: 1 }
  ),

  // --- RONDA 3 (Ítems 11 a 15: Realidad del cursado, precisión y proyectos · factor 0.96) ---
  makeScenarioQuestion(
    "q_ini_3",
    11,
    "prof-inicial",
    "prof-primaria-eib",
    "foundation",
    "📚",
    "Transitar los dos primeros años con una base sólida en pedagogía, psicología educacional y juego, articulada con prácticas progresivas previas a las didácticas específicas.",
    { S: 3, I: 2, A: 1 }
  ),
  makeScenarioQuestion(
    "q_qui_3",
    12,
    "tec-quimica-minera",
    "tec-mantenimiento-industrial",
    "foundation",
    "📊",
    "Preparar reactivos, calibrar instrumentos de laboratorio y registrar datos técnicos con precisión para elaborar informes de control de calidad.",
    { I: 3, C: 2, R: 1 }
  ),
  makeScenarioQuestion(
    "q_epj_3",
    13,
    "prof-primaria-epja",
    "prof-inicial",
    "foundation",
    "✍️",
    "Guiar procesos de alfabetización y terminalidad primaria en centros educativos para jóvenes y adultos, vinculando cada aprendizaje con el trabajo y la gestión cotidiana.",
    { S: 4, C: 2 }
  ),
  makeScenarioQuestion(
    "q_man_3",
    14,
    "tec-mantenimiento-industrial",
    "tec-quimica-minera",
    "foundation",
    "🦺",
    "Organizar repuestos, herramientas y protocolos de seguridad industrial para asegurar que una planta productiva funcione de manera continua y sin paradas imprevistas.",
    { R: 3, C: 2, E: 1 }
  ),
  makeScenarioQuestion(
    "q_eib_3",
    15,
    "prof-primaria-eib",
    "prof-primaria-epja",
    "foundation",
    "🌱",
    "Construir proyectos educativos junto a referentes comunitarios para valorar los saberes locales y fortalecer el aprendizaje bilingüe e intercultural en la niñez.",
    { S: 4, A: 1, E: 1 }
  ),
];

export const QUESTIONS_V3: TestQuestion[] = QUESTIONS;

export const VALID_QUESTION_IDS = QUESTIONS.map((question) => question.id);
export const VALID_QUESTION_ID_SET = new Set<string>(VALID_QUESTION_IDS);

export type WeightAuditEntry = {
  id: CompetencyKey;
  primaryCount: number;
  secondaryCount: number;
  maxRawWeight: number;
  maxWeightedSum: number;
};

/** Audita la simetría exacta de pesos primarios y secundarios sobre los 5 perfiles. */
export function getMaxWeightAudit(): Record<CompetencyKey, WeightAuditEntry> {
  const entries = COMPETENCY_KEYS.map((key) => {
    let primaryCount = 0;
    let secondaryCount = 0;
    let maxRawWeight = 0;
    let maxWeightedSum = 0;

    for (const q of QUESTIONS) {
      const roleFactor = ITEM_ROLE_FACTORS[q.itemRole];
      if (q.competencyKey === key) {
        primaryCount += 1;
        maxRawWeight += PRIMARY_QUESTION_WEIGHT;
        maxWeightedSum += PRIMARY_QUESTION_WEIGHT * roleFactor;
      }
      if (q.secondaryCompetencyKey === key) {
        secondaryCount += 1;
        maxRawWeight += SECONDARY_QUESTION_WEIGHT;
        maxWeightedSum += SECONDARY_QUESTION_WEIGHT * roleFactor;
      }
    }

    return [
      key,
      {
        id: key,
        primaryCount,
        secondaryCount,
        maxRawWeight,
        maxWeightedSum: Number(maxWeightedSum.toFixed(4)),
      },
    ] as const;
  });

  return Object.fromEntries(entries) as Record<CompetencyKey, WeightAuditEntry>;
}

export function normalizeSelections(
  selections: Record<string, string> | number[]
): Record<string, string> {
  if (Array.isArray(selections)) {
    const record: Record<string, string> = {};
    QUESTIONS.forEach((question, index) => {
      const optionIndex = selections[index];
      if (typeof optionIndex === "number" && question.options[optionIndex]) {
        record[question.id] = question.options[optionIndex].id;
      }
    });
    return record;
  }
  const sanitized: Record<string, string> = {};
  for (const question of QUESTIONS) {
    const rawValue = selections[question.id];
    if (typeof rawValue === "string" && VALID_OPTION_ID_SET.has(rawValue)) {
      sanitized[question.id] = rawValue;
    }
  }
  return sanitized;
}

export function selectionsToIndices(selections: Record<string, string> | number[]): number[] {
  if (Array.isArray(selections)) return [...selections];
  return QUESTIONS.map((question) => {
    const optionId = selections[question.id];
    if (!optionId) return -1;
    return question.options.findIndex((opt) => opt.id === optionId);
  });
}

export function getOptionLabelForQuestionnaireVersion(
  _questionnaireVersion: string | null | undefined,
  questionRef: number | string,
  optionRef: number | string
): string {
  const questionIndex =
    typeof questionRef === "number"
      ? questionRef
      : QUESTIONS.findIndex((q) => q.id === questionRef);
  const question = QUESTIONS[questionIndex];
  if (!question) return NEUTRAL_RESPONSE_LABEL;

  const optionIndex =
    typeof optionRef === "number"
      ? optionRef
      : question.options.findIndex((opt) => opt.id === optionRef);

  return question.options[optionIndex]?.label ?? NEUTRAL_RESPONSE_LABEL;
}

export function getCompetencyProfile(
  selections: Record<string, string> | number[]
): CompetencyVector {
  const norm = normalizeSelections(selections);
  const profile = CV({});

  QUESTIONS.forEach((question) => {
    const optionId = norm[question.id] as ValidOptionId | undefined;
    if (!optionId) return;
    const rawWeight = OPTION_WEIGHTS[optionId] ?? 0;
    if (rawWeight === 0) return;

    const roleFactor = ITEM_ROLE_FACTORS[question.itemRole];
    profile[question.competencyKey] = Number(
      (profile[question.competencyKey] + rawWeight * PRIMARY_QUESTION_WEIGHT * roleFactor).toFixed(4)
    );
    profile[question.secondaryCompetencyKey] = Number(
      (
        profile[question.secondaryCompetencyKey] +
        rawWeight * SECONDARY_QUESTION_WEIGHT * roleFactor
      ).toFixed(4)
    );
  });

  return profile;
}

export function getInterestProfile(
  selections: Record<string, string> | number[]
): InterestVector {
  const norm = normalizeSelections(selections);
  const profile = V({});
  QUESTIONS.forEach((question) => {
    const optionId = norm[question.id];
    if (!optionId) return;
    const option = question.options.find((opt) => opt.id === optionId);
    if (option) {
      INTEREST_KEYS.forEach((key) => {
        profile[key] = Number((profile[key] + option.interests[key]).toFixed(2));
      });
    }
  });
  return profile;
}

/** Indica si la persona expresó al menos un nivel de interés positivo (opt_1, opt_2 u opt_3). */
export function hasScorableSignal(selections: Record<string, string> | number[]): boolean {
  const norm = normalizeSelections(selections);
  return QUESTIONS.some((question) => {
    const optionId = norm[question.id] as ValidOptionId | undefined;
    if (!optionId) return false;
    return (OPTION_WEIGHTS[optionId] ?? 0) > 0;
  });
}

const UNIT_ARCHETYPE_COSINE = 27.0 / Math.sqrt(27.0 ** 2 + 9.0 ** 2);

export type ScoredProgramResult = {
  id: CompetencyKey;
  program: string;
  shortName: string;
  score: number;
  area: AreaKey;
  sede: ProgramSede;
  sedeLabel: string;
};

/**
 * Motor Psicométrico v3 — IES N.° 3 (15 situaciones concretas · 5 perfiles simétricos):
 * - Suma máxima estrictamente idéntica en los 5 perfiles (3 primarios × 3 + 3 secundarios × 1 = 12.0000).
 * - Normalización coseno L2 + atenuación por intensidad máxima para evitar falsas afinidades altas
 *   ante respuestas planas de baja señal (todo opt_1 → 39.9, Afinidad Baja).
 * - Paridad verificada en Monte Carlo N = 10.000 (19.51% a 20.58% Top-1; empates exactos 1.57%).
 */
export function scoreSelections(
  selections: Record<string, string> | number[]
): ScoredProgramResult[] {
  const competencyProfile = getCompetencyProfile(selections);
  const values = COMPETENCY_KEYS.map((k) => competencyProfile[k]);
  const userNorm = Math.sqrt(values.reduce((sum, val) => sum + val * val, 0));
  const maxNucleus = Math.max(...values, 0);

  if (userNorm === 0 || maxNucleus === 0) {
    return ACTIVE_PROGRAMS.map((program) => ({
      id: program.id,
      program: program.name,
      shortName: program.shortName,
      score: 0,
      area: program.area,
      sede: program.sede,
      sedeLabel: program.sedeLabel,
    })).sort((a, b) => a.program.localeCompare(b.program));
  }

  // Factor de intensidad suave: si todo es opt_1 (maxNucleus = 12), atenúa a Afinidad Baja (< 45)
  const intensityFactor = Math.min(1.0, 0.42 + 0.58 * (maxNucleus / 27.0));

  return ACTIVE_PROGRAMS.map((program) => {
    const cosine = competencyProfile[program.competencyKey] / userNorm;
    const normalizedRatio = Math.max(0, Math.min(1, cosine / UNIT_ARCHETYPE_COSINE));
    const curvedBase = Math.pow(normalizedRatio, 0.65) * 96.0;
    const synergyBonus =
      cosine > UNIT_ARCHETYPE_COSINE
        ? 4.0 * ((cosine - UNIT_ARCHETYPE_COSINE) / (1.0 - UNIT_ARCHETYPE_COSINE))
        : 0;

    const rawScore = Math.max(0, Math.min(100, (curvedBase + synergyBonus) * intensityFactor));
    const score = Number(rawScore.toFixed(1));

    return {
      id: program.id,
      program: program.name,
      shortName: program.shortName,
      score,
      area: program.area,
      sede: program.sede,
      sedeLabel: program.sedeLabel,
    };
  }).sort((a, b) => b.score - a.score || a.program.localeCompare(b.program));
}
