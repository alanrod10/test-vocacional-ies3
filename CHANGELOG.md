# Historial de Cambios — Plataforma Vocacional IES N.° 3

## v1.1.0 — Alineación Curricular Oficial 100% (5 Diseños Vigentes) y Limpieza UX de Resoluciones

- **Alineación integral de las 5 carreras (`planStatus: "completo"` en todo el catálogo):**
  - `prof-inicial`: Profesorado de Educación Inicial (`Profesor/a de Educación Inicial` · 4 años · Presencial · 3.840 h cátedra / 2.560 h reloj · 31 UC de 1.° a 4.° año + Taller anual *Sistematización de Experiencias* · Res. N.° 13928-E/19).
  - `prof-primaria-epja`: Profesorado de Educación Primaria con Orientación en EPJA (`Profesor/a de Educación Primaria Orientación en Educación Permanente de Jóvenes y Adultos` · 4 años · Presencial · 4.096 h cátedra / 2.730 h 40 min reloj · 34 UC + Taller anual *Sistematización de Experiencias* · Res. N.° 13968-E/19).
  - `prof-primaria-eib`: Profesorado de Educación Primaria con Orientación en EIB (`Profesor/a de Educación Primaria Orientación en Educación Intercultural Bilingüe` · 4 años · Presencial · 4.096 h cátedra / 2.730 h 40 min reloj · 34 UC + Taller anual *Sistematización de Experiencias* · Res. N.° 13933-E/19).
  - `tec-quimica-minera`: Tecnicatura Superior en Química Minera Sustentable (`Técnico/a Superior en Química Minera Sustentable` · Familia Minería e Hidrocarburos · 3 años · Presencial · 2.912 h cátedra / 1.941 h reloj · 24 espacios curriculares anuales de 1.° a 3.° año · Res. N.° 7557-E/25).
  - `tec-mantenimiento-industrial`: Tecnicatura Superior en Mantenimiento Industrial (`Técnico/a Superior en Mantenimiento Industrial` · Familia Electromecánica · 3 años · Presencial · 2.720 h cátedra / 1.813 h reloj · 26 espacios curriculares anuales de 1.° a 3.° año · Res. N.° 7556-E/25 · CUE 3800543-01).
- **Optimización UX para el aspirante:**
  - Eliminación del ruido visual de resoluciones ministeriales en el Hero, botón de Mayores de 25 años (`Ingreso Mayores de 25 años (sin secundario completo)`), tarjetas externas del explorador, bloque Top 1 / Top 3 y tabla comparativa.
  - Nuevas fichas detalladas con bloque resumen (Título oficial, duración, modalidad presencial, carga horaria, sede y turno), barra visual de **Distribución por campos de formación**, micro-comparador **EPJA vs. EIB**, nota explícita de *Sistematización de Experiencias* en 4.° año y línea discreta de respaldo legal al pie del modal.
  - Subsección ordenada *Marco normativo y validez oficial* en la pestaña **Institución y autoridades**, reservando la cita de Nota Múltiple / Res. 105-E-2026 exclusivamente para la pestaña **Inscripción 2027**.
- **Ajuste fino de redacción de las 15 situaciones del Test v3:** Redacción alineada a los 5 diseños curriculares oficiales conservando sin cambios los 15 IDs, el orden, los pesos simétricos (12 crudos / 12,0000 ponderados) y los factores de rol (`1.04`, `1.00`, `0.96`).
- **Informe PDF (`reportPdf.ts`):** Impresión completa año por año para las 5 carreras (4 años en Profesorados con taller de acompañamiento; 3 años en Tecnicaturas), metadatos legales discretos y compatibilidad Latin-1 100% verificada.

## v1.0.0 — Prototipo Funcional Ciclo 2027 (IES N.° 3 "Escuela Normal Juan Ignacio Gorriti")

- **Identidad institucional integral:** Incorporación del escudo oficial del IES N.° 3 (`escudo-ies3.png`), imagen Open Graph (`og-ies3-2027.png`), paleta Carmesí Institucional + Dorado Sobrio en modo claro y oscuro (con anti-FOUC e impresión forzada en modo claro).
- **Catálogo oficial inicial de 5 carreras con soporte de Sede:** 3 Profesorados en Sede Central y 2 Tecnicaturas Superiores con alcance en Sede Central y Unidad de Extensión Susques.
- **Información de Ingreso 2027:** Preinscripción del 14 al 29 de diciembre vía Plataforma Nexo, requisitos de ingreso de referencia y modal dedicado para Mayores de 25 años sin secundario completo (Res. N.° 114-S.E.-2002).
- **Motor Psicométrico v3 (15 situaciones concretas · 5 perfiles):** Matriz de pesos estrictamente simétrica (12 puntos máximos crudos y 12,0000 ponderados por carrera) verificada en Monte Carlo ($N = 10.000$: 19,51%–20,58% Top-1, empates 1,57%).
- **Módulos transversales:** Informe PDF (`jsPDF`), tarjeta social compartible con QR (`html-to-image`), panel `/admin` Zero-PII con supresión $N < 3$ / $N \ge 5$, exportación dimensional CSV (3 tablas Power BI) y suite completa de Vitest.
