import {
  INSTITUTIONAL_INFO,
  INSTITUTION_INFO,
  PROGRAMS,
  type ProgramProfile,
} from "@shared/vocational";
import { detectTies, getAffinityBand } from "./affinityBands";

type RankingItem = { program: string; score: number; area: string };

export type VocationalReport = {
  participant: { name: string; age: number };
  winner: RankingItem;
  topThree: RankingItem[];
  profile: Partial<ProgramProfile> & {
    area: string;
    profile: string;
    graduateRole: string;
    tasks: string[];
    subjects: string[];
    field: string;
  };
};

async function fetchAsDataUrl(url: string) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function sanitizePdfText(input: string): string {
  return input
    .split("\n")
    .map((line) =>
      line
        .replace(/[\u00AB\u00BB\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u2014\u2013]/g, "-")
        .replace(/\u2022/g, "-")
        .replace(/\u2026/g, "...")
        .replace(/\u2192/g, "->")
        .replace(/[^\u0020-\u00FF]/g, "")
        .replace(/ {2,}/g, " ")
        .trim()
    )
    .join("\n");
}

function safeFileName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export async function downloadVocationalReport(report: VocationalReport) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const crimsonDark = "#7F1D1D";
  const crimson = "#B91C1C";
  const textDark = "#111827";
  const soft = "#FEF2F2";
  const gold = "#B45309";
  const pageBottomLimit = 274; // Reserva margen seguro para el pie de autoría en y=285..292
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageBottomLimit) {
      doc.addPage();
      y = 18;
    }
  };

  const logo = await fetchAsDataUrl(INSTITUTIONAL_INFO.logoUrl);
  if (logo) doc.addImage(logo, "PNG", 15, 11, 18, 21);
  doc.setFillColor(crimsonDark);
  doc.roundedRect(38, 12, 157, 20, 4, 4, "F");
  doc.setTextColor("#FFFFFF");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(sanitizePdfText("Informe de Orientación Vocacional · Ciclo 2027"), 44, 20.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.3);
  doc.text(
    sanitizePdfText(
      'IES N.° 3 "Escuela Normal Juan Ignacio Gorriti" · Sede Central y Extensión Susques'
    ),
    44,
    27
  );
  y = 42;

  const addTitle = (title: string) => {
    ensureSpace(16);
    doc.setFillColor(soft);
    doc.roundedRect(15, y - 5, 180, 9, 2, 2, "F");
    doc.setTextColor(crimson);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(sanitizePdfText(title), 19, y + 1);
    y += 10.5;
  };

  const addText = (rawText: string, emphasis = false, fontSize = 9.5) => {
    const text = sanitizePdfText(rawText);
    doc.setTextColor(textDark);
    doc.setFont("helvetica", emphasis ? "bold" : "normal");
    doc.setFontSize(fontSize);
    const lines: string[] = doc.splitTextToSize(text, 172);
    const lineHeight = fontSize >= 10.5 ? 5.4 : fontSize <= 8.5 ? 4.3 : 4.8;
    ensureSpace(lines.length * lineHeight + 3);
    doc.text(lines, 19, y, { lineHeightFactor: 1.28 });
    y += lines.length * lineHeight + 3.2;
  };

  addTitle("Datos de la consulta");
  addText(`Nombre: ${report.participant.name}`);
  addText(`Edad: ${report.participant.age} años`);
  addText(`Fecha de emisión: ${new Date().toLocaleDateString("es-AR", { dateStyle: "long" })}`);

  const ties = detectTies(report.topThree);
  const winnerTie = ties[0] && report.topThree[0]?.score === report.topThree[1]?.score;
  const winnerTieNote = winnerTie ? " · [Empate en 1.er lugar]" : "";

  const catalogWinner = PROGRAMS[report.winner.program];
  const winnerOfficialTitle = report.profile.officialTitle ?? catalogWinner?.officialTitle;
  const winnerModality = report.profile.modality ?? catalogWinner?.modality ?? "Presencial";
  const winnerSede = report.profile.sedeLabel ?? catalogWinner?.sedeLabel ?? "Sede Central";
  const winnerTurno = report.profile.turnoDetalle ?? catalogWinner?.turnoDetalle;
  const winnerDuration = report.profile.duration ?? catalogWinner?.duration ?? "Título oficial";
  const winnerWorkload = report.profile.workload?.label ?? catalogWinner?.workload?.label;
  const winnerLegalFootnote =
    report.profile.legalFootnote ??
    catalogWinner?.legalFootnote ??
    (report.profile.resolution ?? catalogWinner?.resolution
      ? `Validez oficial · ${report.profile.resolution ?? catalogWinner?.resolution}`
      : undefined);

  const metadataParts = [
    ...(winnerOfficialTitle ? [`Título oficial: ${winnerOfficialTitle}`] : []),
    `Tipo: ${report.winner.area}`,
    `Nivel: ${getAffinityBand(report.winner.score)}${winnerTieNote}`,
    `Duración: ${winnerDuration}`,
    `Modalidad: ${winnerModality}`,
    ...(winnerWorkload ? [`Carga horaria: ${winnerWorkload}`] : []),
    `Sede: ${winnerSede}`,
    ...(winnerTurno ? [`Cursado: ${winnerTurno}`] : []),
  ];

  addTitle("Carrera con mayor afinidad (#1)");
  addText(report.winner.program, true, 11);
  addText(`${metadataParts.join(" · ")}.`);

  addTitle("Realidad del cursado y de la práctica profesional");
  addText(report.profile.realityCheck ?? report.profile.professionalProfile ?? report.profile.profile);

  addTitle("Perfil de egreso y tareas destacadas");
  addText(report.profile.graduateRole);
  if (report.profile.tasks.length > 0) {
    addText(report.profile.tasks.map((task) => `- ${task}`).join("\n"));
  }

  const curriculum = report.profile.curriculum ?? catalogWinner?.curriculum;

  if (curriculum?.year1?.length) {
    if (report.profile.subjects.length > 0) {
      addTitle("Espacios curriculares clave");
      addText(report.profile.subjects.map((subject) => `- ${subject}`).join("\n"));
    }

    const yearRangeLabel = curriculum.year4?.length ? "1.° a 4.° año" : "1.° a 3.° año";
    addTitle(`Plan de estudios oficial (${yearRangeLabel})`);
    if (curriculum.totalUnitsLabel) {
      addText(
        `Estructura curricular: ${curriculum.totalUnitsLabel}${
          winnerWorkload ? ` · Carga horaria: ${winnerWorkload}` : ""
        }.`,
        false,
        8.5
      );
    }
    addText(`1.° año: ${curriculum.year1.join(" · ")}`, false, 8.5);
    if (curriculum.year2?.length) {
      addText(`2.° año: ${curriculum.year2.join(" · ")}`, false, 8.5);
    }
    if (curriculum.year3?.length) {
      addText(`3.° año: ${curriculum.year3.join(" · ")}`, false, 8.5);
    }
    if (curriculum.year4?.length) {
      const year4Items = curriculum.residencyWorkshop
        ? [
            ...curriculum.year4,
            `${curriculum.residencyWorkshop.name} (${curriculum.residencyWorkshop.roleLabel})`,
          ]
        : curriculum.year4;
      addText(`4.° año: ${year4Items.join(" · ")}`, false, 8.5);
    }
  }

  if (winnerLegalFootnote) {
    addText(`Respaldo normativo: ${winnerLegalFootnote}.`, false, 8);
  }

  addTitle("Ámbito laboral");
  addText(report.profile.field);
  const occNote = report.profile.occupationalNote ?? catalogWinner?.occupationalNote;
  if (occNote) {
    addText(`Nota institucional: ${occNote}`, false, 8.5);
  }

  // Comparativa Top 3 (#1 + alternativas #2 y #3 con sede)
  addTitle("Comparativa de tus 3 afinidades destacadas (#1, #2 y #3)");
  report.topThree.forEach((item, index) => {
    const tieTag = ties[index] ? " · [Empate]" : "";
    const linkedProfile = PROGRAMS[item.program];
    const sedeTag = linkedProfile?.sedeLabel ? ` · Sede: ${linkedProfile.sedeLabel}` : "";
    const headerLine = `${index + 1}. ${item.program} - ${getAffinityBand(item.score)}${sedeTag}${tieTag}`;
    const detailLine = linkedProfile
      ? `Tipo: ${item.area} | Duración: ${linkedProfile.duration} | Ámbito laboral: ${linkedProfile.field}`
      : `Tipo: ${item.area}`;

    addText(headerLine, true, 9.2);
    addText(detailLine, false, 8.3);
  });

  if (ties.some(Boolean)) {
    addText(
      "Nota sobre empates: Las carreras señaladas con [Empate] obtuvieron el mismo nivel de afinidad según tus respuestas; te sugerimos comparar sus planes y sedes de cursado.",
      false,
      8.5
    );
  }

  addTitle("Información institucional, Preinscripción 2027 y contacto");
  addText(`${INSTITUTION_INFO.name}. ${INSTITUTION_INFO.offer}`);
  addText(
    `${INSTITUTIONAL_INFO.preinscripcion.titulo}: ${INSTITUTIONAL_INFO.preinscripcion.periodo}. ${INSTITUTIONAL_INFO.preinscripcion.modalidad}`,
    true,
    8.8
  );
  addText(
    `Sede Central: ${INSTITUTIONAL_INFO.direccion} · Extensión: ${INSTITUTIONAL_INFO.unidadExtension} · Tel. ${INSTITUTIONAL_INFO.telefono} · Correo: ${INSTITUTIONAL_INFO.email} · Web: ${INSTITUTIONAL_INFO.website}`,
    false,
    8.3
  );
  addText(
    `Atención Secretaría Académica: ${INSTITUTIONAL_INFO.horarioSecretaria}. También existe vía de ingreso para mayores de 25 años sin secundario completo: consultá el cronograma anual vigente en Secretaría Académica.`,
    false,
    8.3
  );
  addText(
    `Marco normativo de referencia: Preinscripción (${INSTITUTIONAL_INFO.preinscripcion.normativa}) · Ingreso mayores de 25 años (${INSTITUTIONAL_INFO.ingresoMayores25.normativa}).`,
    false,
    7.8
  );

  // Pie institucional unificado en la página final (respetando margen A4 estricto)
  doc.setDrawColor(gold);
  doc.line(15, 285, 195, 285);
  doc.setTextColor("#4B5563");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text(
    sanitizePdfText(
      `Desarrollo: ${INSTITUTIONAL_INFO.developerCredit.name} (${INSTITUTIONAL_INFO.developerCredit.linkedinUrl}) · ${INSTITUTIONAL_INFO.developerCredit.projectLabel}`
    ),
    15,
    290.5
  );

  doc.save(`informe-ies3-${safeFileName(report.participant.name || "ingresante")}.pdf`);
}
