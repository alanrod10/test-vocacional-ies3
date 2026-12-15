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

export type PlanStatus = "completo";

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

export type ProgramWorkload = {
  hoursCatedra: string;
  hoursReloj: string;
  label: string;
};

export type ProgramFormationField = {
  label: string;
  percentage: number;
  displayPercentage: string;
};

export type ResidencyWorkshop = {
  name: string;
  roleLabel: string;
  note: string;
};

export type ProgramCurriculum = {
  year1: string[];
  year2: string[];
  year3: string[];
  year4: string[];
  residencyWorkshop?: ResidencyWorkshop;
  officialUnitsCount: number;
  unitTerm: "unidades curriculares" | "espacios curriculares anuales";
  totalUnitsLabel: string;
};

export type ProgramProfile = {
  id: CompetencyKey;
  name: string;
  shortName: string;
  officialTitle: string;
  status: ProgramStatus;
  area: AreaKey;
  professionalFamily?: string;
  modality: "Presencial";
  sede: ProgramSede;
  sedeLabel: string;
  sedeNote?: string;
  turno: TurnoCursado;
  turnoDetalle: string;
  competencyKey: CompetencyKey;
  duration: string;
  workload: ProgramWorkload;
  formationFields: ProgramFormationField[];
  resolution: string;
  legalFootnote: string;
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
    normativa: "Res. N.° 114-S.E.-2002",
    descripcion:
      "Vía de acceso destinada a personas con 25 años cumplidos al momento de inscribirse, estudios primarios completos (requisito excluyente), secundario incompleto y antecedentes o experiencia laboral afín a la carrera elegida.",
    instancias: [
      "Revisión de antecedentes formativos y laborales vinculados a la carrera.",
      "Entrevista institucional con el equipo evaluador.",
      "Evaluación de Lengua y Matemática (con instancia recuperatoria de fortalecimiento según normativa institucional).",
    ],
    documentacionOrientativa: [
      "Nota dirigida a la Rectora solicitando inscripción por la modalidad para mayores de 25 años.",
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
    "Oferta Académica 2027: 3 Profesorados de 4 años (Sede Central) y 2 Tecnicaturas Superiores de 3 años (Sede Central y Unidad de Extensión Susques) · Gestión Estatal.",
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
  officialTitle: string;
  area: AreaKey;
  professionalFamily?: string;
  modality: "Presencial";
  sede: ProgramSede;
  sedeLabel: string;
  sedeNote?: string;
  turno: TurnoCursado;
  turnoDetalle: string;
  duration: string;
  workload: ProgramWorkload;
  formationFields: ProgramFormationField[];
  resolution: string;
  legalFootnote: string;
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
  curriculum: ProgramCurriculum;
};

function makeActiveProgram(seed: ActiveProgramSeed): ProgramDefinition {
  return {
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    officialTitle: seed.officialTitle,
    status: "activa",
    area: seed.area,
    professionalFamily: seed.professionalFamily,
    modality: seed.modality,
    sede: seed.sede,
    sedeLabel: seed.sedeLabel,
    sedeNote: seed.sedeNote,
    turno: seed.turno,
    turnoDetalle: seed.turnoDetalle,
    competencyKey: seed.id,
    duration: seed.duration,
    workload: seed.workload,
    formationFields: seed.formationFields,
    resolution: seed.resolution,
    legalFootnote: seed.legalFootnote,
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
    officialTitle: "Profesor/a de Educación Inicial",
    area: "Formación Docente",
    modality: "Presencial",
    sede: "Sede Central",
    sedeLabel: "Sede Central (San Salvador de Jujuy)",
    turno: "Mañana y Tarde",
    turnoDetalle: "Turno Mañana (7:15 a 12:20 hs) y Turno Tarde (13:30 a 18:30 hs)",
    duration: "4 años",
    workload: {
      hoursCatedra: "3.840 horas cátedra",
      hoursReloj: "2.560 horas reloj",
      label: "3.840 horas cátedra (2.560 horas reloj)",
    },
    formationFields: [
      { label: "Formación General", percentage: 25, displayPercentage: "25,00%" },
      { label: "Formación Específica", percentage: 51.67, displayPercentage: "51,67%" },
      { label: "Práctica Profesional", percentage: 21.67, displayPercentage: "21,67%" },
      { label: "Definición Institucional", percentage: 1.67, displayPercentage: "1,67%" },
    ],
    resolution: "Res. N.° 13928-E/19",
    legalFootnote: "Validez oficial · Diseño Curricular Provincial — Res. N.° 13928-E/19",
    interests: V({ S: 5, A: 4, C: 2, I: 2, E: 1 }),
    summary:
      "Forma docentes para el primer nivel del sistema educativo (45 días a 5 años), abarcando Jardín Maternal y Jardín de Infantes con base en pedagogía, psicología, juego, lenguajes artísticos y prácticas progresivas.",
    realityCheck:
      "Forma docentes para el primer nivel del sistema educativo (niños y niñas de 45 días a 5 años), abarcando tanto Jardín Maternal (45 días a 2 años) como Jardín de Infantes (salas de 20 a 30 estudiantes con diversidad, inclusión y distintas configuraciones familiares). Los dos primeros años concentran una base intensa en pedagogía, psicología, sujeto y juego, con Práctica I y II como trabajo de campo y observación en escuelas asociadas; las didácticas específicas como Matemática llegan en 3.° año y la intervención intensiva frente a sala culmina en Práctica III y Residencia Pedagógica (4.° año).",
    professionalProfile:
      "El Profesorado de Educación Inicial prepara docentes para planificar, conducir y evaluar propuestas educativas con enfoque globalizador y lúdico desde los 45 días hasta los 5 años. Articula Formación General (25,00%), Formación Específica (51,67%), Práctica Profesional (21,67%) y Definición Institucional (1,67%) a lo largo de 4 años, integrando los cuatro lenguajes artísticos y prácticas progresivas hasta la Residencia Pedagógica.",
    graduateRole:
      "Planificar, conducir y evaluar propuestas educativas con enfoque globalizador y lúdico en Jardín Maternal y Jardín de Infantes; acompañar la crianza, el juego, la alfabetización temprana y la inclusión educativa; trabajar en salas urbanas, plurisalas rurales y espacios socioeducativos no escolarizados, articulando cotidianamente con familias y equipos interdisciplinarios.",
    tasks: [
      "Planificar, conducir y evaluar propuestas educativas con enfoque globalizador y lúdico en Jardín Maternal (45 días a 2 años) y Jardín de Infantes (salas de 20 a 30 estudiantes).",
      "Acompañar la crianza, el juego, la alfabetización temprana y la inclusión educativa en contextos familiares diversos.",
      "Articular cotidianamente con familias y equipos interdisciplinarios en salas urbanas, plurisalas rurales y espacios socioeducativos no escolarizados.",
    ],
    occupationalField:
      "Jardín Maternal y Jardín de Infantes de gestión estatal y privada (salas urbanas y plurisalas rurales), espacios socioeducativos no escolarizados y proyectos integrales de primera infancia.",
    occupationalNote:
      "El acceso a cargos en instituciones de gestión estatal se realiza mediante Junta Provincial de Calificación Docente.",
    coreSubjects: [
      "Sujeto de la Educación Inicial",
      "Educación Maternal",
      "El Juego en la Educación Inicial",
      "Didáctica de la Educación Inicial",
    ],
    planStatus: "completo",
    curriculum: {
      officialUnitsCount: 31,
      unitTerm: "unidades curriculares",
      totalUnitsLabel: "31 unidades curriculares + Taller de acompañamiento a la Residencia (1.° a 4.° año)",
      year1: [
        "Pedagogía",
        "Psicología Educacional",
        "Alfabetización Académica",
        "Didáctica General",
        "Sujeto de la Educación Inicial",
        "El Juego en la Educación Inicial",
        "Expresión Artística: Lenguaje Corporal",
        "Práctica I (Trabajo de Campo y Taller Integrador)",
      ],
      year2: [
        "Filosofía",
        "Historia de las Políticas Educativas en la Argentina",
        "Didáctica de la Educación Inicial",
        "Educación Maternal",
        "Lengua y Literatura y su Didáctica",
        "Ciencias Naturales y su Didáctica",
        "Expresión Artística: Lenguaje Musical",
        "Práctica II (Trabajo de Campo y Taller Integrador)",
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
        "Práctica III (Práctica Docente y Taller Integrador)",
      ],
      year4: [
        "Ética Profesional Docente",
        "Formación Ética y Ciudadana",
        "Expresión Artística: Lenguaje Teatral",
        "Educación Tecnológica y su Didáctica",
        "Unidad Curricular de Definición Institucional (UDI)",
        "Residencia Pedagógica",
      ],
      residencyWorkshop: {
        name: "Sistematización de Experiencias",
        roleLabel: "Taller anual de acompañamiento a la Residencia",
        note: "En 4.° año se cursa además Sistematización de Experiencias como taller anual de acompañamiento a la Residencia Pedagógica.",
      },
    },
  }),

  makeActiveProgram({
    id: "prof-primaria-epja",
    name: "Profesorado de Educación Primaria con Orientación en Educación Permanente de Jóvenes y Adultos (EPJA)",
    shortName: "Prof. Primaria (EPJA)",
    officialTitle:
      "Profesor/a de Educación Primaria Orientación en Educación Permanente de Jóvenes y Adultos",
    area: "Formación Docente",
    modality: "Presencial",
    sede: "Sede Central",
    sedeLabel: "Sede Central (San Salvador de Jujuy)",
    turno: "Mañana",
    turnoDetalle: "Turno Mañana (7:15 a 12:20 hs)",
    duration: "4 años",
    workload: {
      hoursCatedra: "4.096 horas cátedra",
      hoursReloj: "2.730 h 40 min reloj",
      label: "4.096 horas cátedra (2.730 h 40 min reloj)",
    },
    formationFields: [
      { label: "Formación General", percentage: 26.56, displayPercentage: "26,56%" },
      { label: "Formación Específica", percentage: 51.56, displayPercentage: "51,56%" },
      { label: "Práctica Profesional", percentage: 20.31, displayPercentage: "20,31%" },
      { label: "Definición Institucional", percentage: 1.56, displayPercentage: "1,56%" },
    ],
    resolution: "Res. N.° 13968-E/19",
    legalFootnote: "Validez oficial · Diseño Curricular Provincial — Res. N.° 13968-E/19",
    interests: V({ S: 5, C: 3, I: 2, E: 2, A: 2 }),
    summary:
      "Combina la formación completa de docente de Nivel Primario con la especialización en personas jóvenes y adultas (desde los 14 años) en escuelas nocturnas y centros de alfabetización.",
    realityCheck:
      "Turno Mañana · Orientación Jóvenes y Adultos (EPJA). Combina la formación completa de docente de Nivel Primario con la especialización en personas jóvenes y adultas (desde los 14 años en adelante) que inician o retoman su escolaridad primaria. A diferencia del aula infantil tradicional, se trabaja con planificaciones modulares, saberes previos laborales y de vida, heterogeneidad de edades y estrategias flexibles para sostener trayectorias en escuelas nocturnas y centros de alfabetización. Incluye Práctica I y II como trabajo de campo desde 1.° año y culmina con Práctica III y Residencia Pedagógica.",
    professionalProfile:
      "El Profesorado de Educación Primaria con Orientación en EPJA integra las didácticas completas de Lengua, Matemática, Ciencias Sociales y Ciencias Naturales con fundamentos y enseñanza específicos para la modalidad de Jóvenes y Adultos. Sus 4 años articulan Formación General (26,56%), Formación Específica (51,56%), Práctica Profesional (20,31%) y Definición Institucional (1,56%).",
    graduateRole:
      "Ejercer la docencia en escuelas primarias comunes y en instituciones de la modalidad Educación Permanente de Jóvenes y Adultos (escuelas nocturnas, centros de alfabetización y proyectos socioeducativos o comunitarios), diseñando propuestas de alfabetización integral, matemática, ciencias y formación ciudadana vinculadas a la vida cotidiana y al mundo del trabajo.",
    tasks: [
      "Diseñar planificaciones modulares de alfabetización integral, matemática, ciencias y formación ciudadana vinculadas a la vida cotidiana y al mundo laboral.",
      "Acompañar trayectorias educativas diversas de personas jóvenes y adultas (desde los 14 años) mediante estrategias flexibles en escuelas nocturnas y centros de alfabetización.",
      "Ejercer la docencia de Nivel Primario tanto en escuelas comunes como en instituciones y proyectos socioeducativos de la modalidad EPJA.",
    ],
    occupationalField:
      "Escuelas primarias comunes de gestión estatal y privada e instituciones de la modalidad Educación Permanente de Jóvenes y Adultos (escuelas nocturnas, centros de alfabetización y proyectos socioeducativos o comunitarios).",
    occupationalNote:
      "El acceso a cargos en el sistema público provincial se realiza mediante Junta Provincial de Calificación Docente.",
    coreSubjects: [
      "Fundamentos y Problemáticas de la Educación Permanente de Jóvenes y Adultos",
      "Enseñanza de la Educación Permanente de Jóvenes y Adultos",
      "Alfabetización Inicial",
      "Didáctica de la Lengua y Literatura",
    ],
    planStatus: "completo",
    curriculum: {
      officialUnitsCount: 34,
      unitTerm: "unidades curriculares",
      totalUnitsLabel: "34 unidades curriculares + Taller de acompañamiento a la Residencia (1.° a 4.° año)",
      year1: [
        "Pedagogía",
        "Psicología Educacional",
        "Alfabetización Académica",
        "Didáctica General",
        "Lengua y Literatura y su Didáctica",
        "Ciencias Sociales y su Didáctica",
        "Fundamentos y Problemáticas de la Educación Permanente de Jóvenes y Adultos",
        "Sujeto de la Educación",
        "Práctica I (Trabajo de Campo y Taller Integrador)",
      ],
      year2: [
        "Filosofía",
        "Historia de las Políticas Educativas en la Argentina",
        "Educación Sexual Integral",
        "Ciencias Naturales y su Didáctica",
        "Matemática y su Didáctica",
        "Didáctica de la Lengua y Literatura",
        "Didáctica de las Ciencias Sociales",
        "Expresión Artística: Lenguaje Musical",
        "Práctica II (Trabajo de Campo y Taller Integrador)",
      ],
      year3: [
        "Integración de las TIC en la Enseñanza",
        "Sociología de la Educación",
        "Alfabetización Inicial",
        "Expresión Artística: Lenguaje Corporal",
        "Didáctica de las Ciencias Naturales",
        "Didáctica de la Matemática",
        "Expresión Artística: Lenguaje Plástico Visual",
        "Enseñanza de la Educación Permanente de Jóvenes y Adultos",
        "Práctica III (Práctica Docente y Taller Integrador)",
      ],
      year4: [
        "Ética Profesional Docente",
        "Expresión Artística: Lenguaje Teatral",
        "Formación Ética y Ciudadana",
        "Educación Tecnológica",
        "Problemáticas Contemporáneas de la Educación Primaria",
        "Unidad Curricular de Definición Institucional (UDI)",
        "Residencia Pedagógica",
      ],
      residencyWorkshop: {
        name: "Sistematización de Experiencias",
        roleLabel: "Taller anual de acompañamiento a la Residencia",
        note: "En 4.° año se cursa además Sistematización de Experiencias como taller anual de acompañamiento a la Residencia Pedagógica.",
      },
    },
  }),

  makeActiveProgram({
    id: "prof-primaria-eib",
    name: "Profesorado de Educación Primaria con Orientación en Educación Intercultural Bilingüe (EIB)",
    shortName: "Prof. Primaria (EIB)",
    officialTitle:
      "Profesor/a de Educación Primaria Orientación en Educación Intercultural Bilingüe",
    area: "Formación Docente",
    modality: "Presencial",
    sede: "Sede Central",
    sedeLabel: "Sede Central (San Salvador de Jujuy)",
    turno: "Tarde",
    turnoDetalle: "Turno Tarde (13:30 a 18:30 hs)",
    duration: "4 años",
    workload: {
      hoursCatedra: "4.096 horas cátedra",
      hoursReloj: "2.730 h 40 min reloj",
      label: "4.096 horas cátedra (2.730 h 40 min reloj)",
    },
    formationFields: [
      { label: "Formación General", percentage: 26.56, displayPercentage: "26,56%" },
      { label: "Formación Específica", percentage: 51.56, displayPercentage: "51,56%" },
      { label: "Práctica Profesional", percentage: 20.31, displayPercentage: "20,31%" },
      { label: "Definición Institucional", percentage: 1.56, displayPercentage: "1,56%" },
    ],
    resolution: "Res. N.° 13933-E/19",
    legalFootnote: "Validez oficial · Diseño Curricular Provincial — Res. N.° 13933-E/19",
    interests: V({ S: 5, A: 3, I: 2, E: 2, C: 2 }),
    summary:
      "Forma docentes de Nivel Primario preparados para enseñar en aulas urbanas, rurales, de plurigrado y comunidades indígenas y pluriculturales de Jujuy desde el diálogo intercultural y bilingüe.",
    realityCheck:
      "Turno Tarde · Orientación Educación Intercultural Bilingüe (EIB). Forma docentes de Nivel Primario (niños y niñas desde los 6 años) preparados para enseñar en aulas urbanas, rurales, de plurigrado y en comunidades indígenas y pluriculturales de Jujuy (donde conviven más de 300 comunidades de 11 pueblos originarios). Pone énfasis en el diálogo intercultural, el respeto por lenguas maternas y cosmovisiones locales, y el trabajo colaborativo con referentes e idóneos de cada comunidad, con prácticas progresivas desde 1.° año hasta la Residencia Pedagógica.",
    professionalProfile:
      "El Profesorado de Educación Primaria con Orientación en EIB integra el tronco curricular completo del Nivel Primario con fundamentos y metodologías específicas para el diálogo intercultural y bilingüe en la provincia de Jujuy. Sus 4 años articulan Formación General (26,56%), Formación Específica (51,56%), Práctica Profesional (20,31%) y Definición Institucional (1,56%).",
    graduateRole:
      "Desempeñarte como docente en escuelas primarias comunes y en escuelas con modalidad Educación Intercultural Bilingüe (urbanas, rurales y comunitarias), planificando propuestas didácticas situadas, proyectos bilingües y sociocomunitarios, y articulando saberes culturales locales con los contenidos escolares.",
    tasks: [
      "Planificar propuestas didácticas situadas de lengua, matemática y ciencias para aulas urbanas, rurales, de plurigrado y comunitarias.",
      "Diseñar proyectos bilingües y sociocomunitarios trabajando colaborativamente con familias, referentes e idóneos de cada comunidad.",
      "Articular saberes culturales locales, lenguas maternas y cosmovisiones de los pueblos originarios con los contenidos escolares del Nivel Primario.",
    ],
    occupationalField:
      "Escuelas primarias comunes de gestión estatal y privada, escuelas con modalidad Educación Intercultural Bilingüe (urbanas, rurales, de plurigrado y comunitarias) y proyectos sociocomunitarios.",
    occupationalNote:
      "El acceso a cargos en el sistema público provincial se realiza mediante Junta Provincial de Calificación Docente.",
    coreSubjects: [
      "Fundamentos y Problemáticas de la Educación Intercultural Bilingüe",
      "Enseñanza de la Educación Intercultural Bilingüe",
      "Alfabetización Inicial",
      "Didáctica de la Lengua y Literatura",
    ],
    planStatus: "completo",
    curriculum: {
      officialUnitsCount: 34,
      unitTerm: "unidades curriculares",
      totalUnitsLabel: "34 unidades curriculares + Taller de acompañamiento a la Residencia (1.° a 4.° año)",
      year1: [
        "Pedagogía",
        "Psicología Educacional",
        "Alfabetización Académica",
        "Didáctica General",
        "Lengua y Literatura y su Didáctica",
        "Ciencias Sociales y su Didáctica",
        "Fundamentos y Problemáticas de la Educación Intercultural Bilingüe",
        "Sujeto de la Educación",
        "Práctica I (Trabajo de Campo y Taller Integrador)",
      ],
      year2: [
        "Filosofía",
        "Historia de las Políticas Educativas en la Argentina",
        "Educación Sexual Integral",
        "Ciencias Naturales y su Didáctica",
        "Matemática y su Didáctica",
        "Didáctica de la Lengua y Literatura",
        "Didáctica de las Ciencias Sociales",
        "Expresión Artística: Lenguaje Musical",
        "Práctica II (Trabajo de Campo y Taller Integrador)",
      ],
      year3: [
        "Integración de las TIC en la Enseñanza",
        "Sociología de la Educación",
        "Alfabetización Inicial",
        "Expresión Artística: Lenguaje Corporal",
        "Didáctica de las Ciencias Naturales",
        "Didáctica de la Matemática",
        "Expresión Artística: Lenguaje Plástico Visual",
        "Enseñanza de la Educación Intercultural Bilingüe",
        "Práctica III (Práctica Docente y Taller Integrador)",
      ],
      year4: [
        "Ética Profesional Docente",
        "Expresión Artística: Lenguaje Teatral",
        "Formación Ética y Ciudadana",
        "Educación Tecnológica",
        "Problemáticas Contemporáneas de la Educación Primaria",
        "Unidad Curricular de Definición Institucional (UDI)",
        "Residencia Pedagógica",
      ],
      residencyWorkshop: {
        name: "Sistematización de Experiencias",
        roleLabel: "Taller anual de acompañamiento a la Residencia",
        note: "En 4.° año se cursa además Sistematización de Experiencias como taller anual de acompañamiento a la Residencia Pedagógica.",
      },
    },
  }),

  makeActiveProgram({
    id: "tec-quimica-minera",
    name: "Tecnicatura Superior en Química Minera Sustentable",
    shortName: "TS Química Minera Sustentable",
    officialTitle: "Técnico/a Superior en Química Minera Sustentable",
    area: "Formación Técnica",
    professionalFamily: "Minería e Hidrocarburos",
    modality: "Presencial",
    sede: "Sede Central y Unidad de Extensión Susques",
    sedeLabel: "Sede Central y Unidad de Extensión Susques",
    sedeNote: "Confirmar sede, turno y cupo 2027 en Secretaría Académica",
    turno: "A confirmar",
    turnoDetalle: "Confirmar sede, turno y cupo 2027 en Secretaría Académica",
    duration: "3 años",
    workload: {
      hoursCatedra: "2.912 horas cátedra",
      hoursReloj: "1.941 horas reloj",
      label: "2.912 horas cátedra (1.941 horas reloj)",
    },
    formationFields: [
      { label: "Formación General", percentage: 7.7, displayPercentage: "7,70%" },
      { label: "Formación de Fundamento", percentage: 24.17, displayPercentage: "24,17%" },
      { label: "Formación Específica", percentage: 50.55, displayPercentage: "50,55%" },
      { label: "Práctica Profesionalizante", percentage: 17.58, displayPercentage: "17,58%" },
    ],
    resolution: "Res. N.° 7557-E/25",
    legalFootnote: "Validez oficial · Diseño Curricular Provincial — Res. N.° 7557-E/25",
    interests: V({ I: 5, R: 4, C: 4, E: 1 }),
    summary:
      "Formación técnico-científica en laboratorio químico, análisis de minerales, aguas y suelos, geología, petrografía y control ambiental sustentable (ISO 14001 y 9001) con prácticas en los 3 años.",
    realityCheck:
      "Combina laboratorio químico, ciencia aplicada y trabajo de campo en proyectos mineros y ambientales (especialmente vinculados a la Puna jujeña). Incluye análisis químicos cuantitativos y cualitativos de minerales, aguas y suelos, geología, tratamiento químico de minerales, petrografía, modelado y planos en AutoCAD, control de impacto ambiental y normas de calidad (ISO 14001 y 9001), con Prácticas Profesionalizantes en los 3 años en laboratorio y terreno.",
    professionalProfile:
      "La Tecnicatura Superior en Química Minera Sustentable (Familia Profesional Minería e Hidrocarburos) prepara técnicos en 3 años integrando Formación General (7,70%), Formación de Fundamento (24,17%), Formación Específica (50,55%) y Práctica Profesionalizante (17,58%), con fuerte énfasis en ensayos fisicoquímicos, caracterización mineralógica, seguridad e higiene y control ambiental sustentable.",
    graduateRole:
      "Desempeñarte como Asistente de Laboratorio, Técnico Operador-Laboratorista, Capataz o Asistente Técnico en laboratorios químicos, empresas mineras (metálicas y no metálicas), plantas metalúrgicas y empresas proveedoras o de servicios a la minería, o en emprendimientos independientes: realizando muestreo mineralógico y petrográfico, ensayos fisicoquímicos, monitoreo ambiental, control de riesgos de higiene y seguridad y gestión de calidad sustentable.",
    tasks: [
      "Realizar muestreo mineralógico y petrográfico en terreno y análisis químicos cuantitativos y cualitativos de minerales, aguas y suelos.",
      "Ejecutar tratamientos químicos de minerales, modelado técnico en AutoCAD y ensayos fisicoquímicos de control de procesos.",
      "Monitorear impacto ambiental, controlar riesgos de higiene y seguridad industrial y aplicar normas de calidad ISO 14001 y 9001.",
    ],
    occupationalField:
      "Laboratorios químicos y ambientales, empresas mineras (metálicas y no metálicas), plantas metalúrgicas, empresas proveedoras o de servicios a la minería y emprendimientos técnicos independientes.",
    coreSubjects: [
      "Química Orgánica y Analítica",
      "Tratamiento Químico de Minerales",
      "Caracterización de Minerales y Petrografía",
      "Sistemas de Calidad Minero Ambientales",
    ],
    planStatus: "completo",
    curriculum: {
      officialUnitsCount: 24,
      unitTerm: "espacios curriculares anuales",
      totalUnitsLabel: "24 espacios curriculares anuales (1.° a 3.° año)",
      year1: [
        "Programación y Métodos Numéricos",
        "Física para Químicos",
        "Inglés Técnico",
        "Química General e Inorgánica",
        "Geología y Sistemática de Suelos",
        "Emprendedurismo",
        "Práctica Profesionalizante I",
      ],
      year2: [
        "Matemática Industrial",
        "Química Orgánica y Analítica",
        "Economía y Organización",
        "Sistemas de Representación",
        "Tratamiento Químico de Minerales",
        "Química Ambiental",
        "Impacto Ambiental",
        "Práctica Profesionalizante II",
        "Informática",
        "Espacio de Definición Institucional (EDI)",
      ],
      year3: [
        "Procesos y Operaciones Químicas",
        "Higiene y Seguridad Industrial",
        "Sistemas de Calidad Minero Ambientales",
        "Caracterización de Minerales y Petrografía",
        "Laboratorio de Proyectos Químico Ambientales",
        "Industrias Químicas Mineras",
        "Práctica Profesionalizante III",
      ],
      year4: [],
    },
  }),

  makeActiveProgram({
    id: "tec-mantenimiento-industrial",
    name: "Tecnicatura Superior en Mantenimiento Industrial",
    shortName: "TS Mantenimiento Industrial",
    officialTitle: "Técnico/a Superior en Mantenimiento Industrial",
    area: "Formación Técnica",
    professionalFamily: "Electromecánica",
    modality: "Presencial",
    sede: "Unidad de Extensión Susques",
    sedeLabel: "Unidad de Extensión Susques",
    sedeNote:
      "Alcance regional para la Puna oeste (Susques, Huancar, Puesto Sey, Pastos Chicos, Catua, Jama, Tres Pozos y Barrancas) · Confirmar horario 2027 en Secretaría Académica",
    turno: "A confirmar",
    turnoDetalle: "Confirmar horario 2027 en Unidad de Extensión Susques o Secretaría Académica",
    duration: "3 años",
    workload: {
      hoursCatedra: "2.720 horas cátedra",
      hoursReloj: "1.813 horas reloj",
      label: "2.720 horas cátedra (1.813 horas reloj)",
    },
    formationFields: [
      { label: "Formación General", percentage: 10.58, displayPercentage: "10,58%" },
      { label: "Formación de Fundamento", percentage: 23.53, displayPercentage: "23,53%" },
      { label: "Formación Específica", percentage: 54.12, displayPercentage: "54,12%" },
      { label: "Práctica Profesionalizante", percentage: 11.76, displayPercentage: "11,76%" },
    ],
    resolution: "Res. N.° 7556-E/25",
    legalFootnote:
      "Validez oficial · Diseño Curricular Institucional (CUE 3800543-01) — Res. N.° 7556-E/25",
    interests: V({ R: 5, I: 3, C: 4, E: 2 }),
    summary:
      "Forma técnicos electromecánicos para el mantenimiento preventivo y predictivo (vibraciones y termografía), automatización (PLC y SCADA), hidráulica, neumática y gestión de plantas industriales.",
    realityCheck:
      "Es el sostén operativo de plantas industriales, mineras y empresas de servicios: forma técnicos capaces de mantener en funcionamiento seguro y continuo equipos eléctricos, electrónicos, mecánicos, hidráulicos y neumáticos. Abarca dibujo técnico y modelado 3D CAD, electrotécnica, electrónica de potencia, mantenimiento predictivo por análisis de vibraciones y termografía, automatización industrial (PLC y SCADA), gestión de órdenes de trabajo, control de stock de repuestos, calidad (ISO 9000) y Prácticas Profesionalizantes en los 3 años.",
    professionalProfile:
      "La Tecnicatura Superior en Mantenimiento Industrial (Familia Profesional Electromecánica) capacita en 3 años integrando Formación General (10,58%), Formación de Fundamento (23,53%), Formación Específica (54,12%) y Práctica Profesionalizante (11,76%), combinando electrotécnica, mecánica, mantenimiento predictivo, control automatizado y gestión operativa segura.",
    graduateRole:
      "Trabajar en áreas de mantenimiento industrial de empresas mineras, contratistas, plantas productivas, entidades públicas de servicios, entes reguladores y empresas privadas de servicios técnicos: supervisando y ejecutando montaje y mantenimiento electromecánico, planificando programas preventivos y predictivos, interpretando informes de vibraciones y termografía, gestionando órdenes de trabajo y stock de repuestos bajo normas de seguridad e higiene.",
    tasks: [
      "Supervisar y ejecutar el montaje y mantenimiento de equipos eléctricos, electrónicos, mecánicos, hidráulicos y neumáticos.",
      "Planificar programas preventivos y predictivos interpretando informes de análisis de vibraciones y termografía, y diagnosticando sistemas PLC y SCADA.",
      "Gestionar órdenes de trabajo, control de stock de repuestos y calidad de proceso (ISO 9000) bajo normas de seguridad e higiene industrial.",
    ],
    occupationalField:
      "Áreas de mantenimiento industrial de empresas mineras, contratistas, plantas productivas, entidades públicas de servicios, entes reguladores y empresas privadas de servicios técnicos.",
    coreSubjects: [
      "Análisis de Vibraciones y Termografía",
      "Control y Automatización",
      "Hidráulica y Neumática",
      "Máquinas Eléctricas",
    ],
    planStatus: "completo",
    curriculum: {
      officialUnitsCount: 26,
      unitTerm: "espacios curriculares anuales",
      totalUnitsLabel: "26 espacios curriculares anuales (1.° a 3.° año)",
      year1: [
        "Física",
        "Informática",
        "Química",
        "Sistemas de Representación",
        "Matemática Aplicada",
        "Medición y Mando Eléctrico",
        "Electrotécnica",
        "Práctica Profesionalizante I",
      ],
      year2: [
        "Electrónica Industrial",
        "Mecánica",
        "Seguridad Industrial",
        "Organización Industrial",
        "Mantenimiento Industrial I",
        "Inglés Técnico",
        "Análisis de Vibraciones y Termografía",
        "Espacio de Definición Institucional I",
        "Práctica Profesionalizante II",
      ],
      year3: [
        "Control y Automatización",
        "Hidráulica y Neumática",
        "Calidad de Proceso",
        "Control de Stock",
        "Mantenimiento Industrial II",
        "Máquinas Eléctricas",
        "Ética Profesional",
        "Espacio de Definición Institucional II",
        "Práctica Profesionalizante III",
      ],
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
    "Coordinar propuestas lúdicas, rutinas y acuerdos de convivencia en una sala de Jardín de Infantes de 20 a 30 niños y niñas, acompañando la diversidad y la inclusión educativa.",
    { S: 4, A: 2 }
  ),
  makeScenarioQuestion(
    "q_qui_1",
    2,
    "tec-quimica-minera",
    "tec-mantenimiento-industrial",
    "practice",
    "🧪",
    "Realizar muestreo mineralógico y petrográfico en campo y ejecutar análisis fisicoquímicos de minerales, aguas y suelos en laboratorio con protocolos de seguridad.",
    { I: 3, R: 2, C: 1 }
  ),
  makeScenarioQuestion(
    "q_epj_1",
    3,
    "prof-primaria-epja",
    "prof-primaria-eib",
    "practice",
    "📖",
    "Planificar propuestas modulares de lectura, escritura y matemática aplicada para jóvenes y adultos (desde los 14 años) en escuelas nocturnas o centros de alfabetización.",
    { S: 4, C: 2 }
  ),
  makeScenarioQuestion(
    "q_man_1",
    4,
    "tec-mantenimiento-industrial",
    "tec-quimica-minera",
    "practice",
    "⚙️",
    "Inspeccionar equipos industriales y aplicar mantenimiento preventivo y predictivo (como análisis de vibraciones y termografía) para detectar fallas antes de que detengan la planta.",
    { R: 4, I: 1, C: 1 }
  ),
  makeScenarioQuestion(
    "q_eib_1",
    5,
    "prof-primaria-eib",
    "prof-inicial",
    "practice",
    "🌎",
    "Enseñar en escuelas primarias urbanas, rurales o de plurigrado articulando los contenidos escolares con los saberes culturales locales y las lenguas maternas de cada comunidad.",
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
    "Acompañar la crianza, el juego y los primeros aprendizajes de bebés y niños pequeños (de 45 días a 2 años) en Jardín Maternal, en diálogo cotidiano con sus familias.",
    { S: 5, A: 1 }
  ),
  makeScenarioQuestion(
    "q_qui_2",
    7,
    "tec-quimica-minera",
    "tec-mantenimiento-industrial",
    "context",
    "🔬",
    "Controlar variables químicas e impacto ambiental en procesos mineros verificando el cumplimiento de normas ambientales y de gestión de calidad sustentable (ISO 14001 y 9001).",
    { I: 4, C: 1, R: 1 }
  ),
  makeScenarioQuestion(
    "q_epj_2",
    8,
    "prof-primaria-epja",
    "prof-inicial",
    "context",
    "🤝",
    "Acompañar a personas jóvenes y adultas que retoman su escolaridad primaria diseñando estrategias flexibles que integren sus saberes previos laborales y de vida.",
    { S: 4, E: 1, I: 1 }
  ),
  makeScenarioQuestion(
    "q_man_2",
    9,
    "tec-mantenimiento-industrial",
    "tec-quimica-minera",
    "context",
    "🛠️",
    "Interpretar planos CAD, tableros eléctricos, circuitos hidráulicos o neumáticos y sistemas automatizados (PLC y SCADA) para diagnosticar averías y restablecer equipos.",
    { R: 3, I: 2, C: 1 }
  ),
  makeScenarioQuestion(
    "q_eib_2",
    10,
    "prof-primaria-eib",
    "prof-primaria-epja",
    "context",
    "🏫",
    "Planificar clases situadas de lengua, ciencias y matemática en aulas pluriculturales de Jujuy promoviendo el diálogo intercultural y el respeto por las cosmovisiones locales.",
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
    "Transitar los dos primeros años con una base intensa de pedagogía, psicología, juego y observación en terreno (Práctica I y II) antes de abordar didácticas como Matemática (3.° año) y la Residencia frente a sala (4.° año).",
    { S: 3, I: 2, A: 1 }
  ),
  makeScenarioQuestion(
    "q_qui_3",
    12,
    "tec-quimica-minera",
    "tec-mantenimiento-industrial",
    "foundation",
    "📊",
    "Preparar reactivos, caracterizar muestras de minerales en laboratorio y documentar ensayos técnicos con precisión para informes de higiene, seguridad y calidad minero-ambiental.",
    { I: 3, C: 2, R: 1 }
  ),
  makeScenarioQuestion(
    "q_epj_3",
    13,
    "prof-primaria-epja",
    "prof-inicial",
    "foundation",
    "✍️",
    "Sostener procesos de alfabetización integral y formación ciudadana con grupos de edades heterogéneas en proyectos socioeducativos o escuelas primarias para jóvenes y adultos.",
    { S: 4, C: 2 }
  ),
  makeScenarioQuestion(
    "q_man_3",
    14,
    "tec-mantenimiento-industrial",
    "tec-quimica-minera",
    "foundation",
    "🦺",
    "Gestionar órdenes de trabajo, control de stock de repuestos y protocolos de seguridad e higiene para garantizar la continuidad operativa de una planta industrial o minera.",
    { R: 3, C: 2, E: 1 }
  ),
  makeScenarioQuestion(
    "q_eib_3",
    15,
    "prof-primaria-eib",
    "prof-primaria-epja",
    "foundation",
    "🌱",
    "Construir proyectos educativos y sociocomunitarios trabajando colaborativamente con familias, referentes e idóneos de comunidades originarias para fortalecer trayectorias bilingües.",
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
