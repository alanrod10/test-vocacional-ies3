# Historial de Cambios — Plataforma Vocacional IES N.° 3

## v1.0.0 — Prototipo Funcional Ciclo 2027 (IES N.° 3 "Escuela Normal Juan Ignacio Gorriti")

- **Identidad institucional integral:** Incorporación del escudo oficial del IES N.° 3 (`escudo-ies3.png`), imagen Open Graph (`og-ies3-2027.png`), paleta Carmesí Institucional + Dorado Sobrio en modo claro y oscuro (con anti-FOUC e impresión forzada en modo claro).
- **Catálogo oficial de 5 carreras con soporte de Sede:**
  - `prof-inicial`: Profesorado de Educación Inicial (Res. N.° 13928-E-19 · Sede Central · 31 UC exactas de 1.° a 4.° año).
  - `prof-primaria-epja`: Profesorado de Educación Primaria con Orientación en EPJA (Res. N.° 13968-E-19 · Sede Central · 35 UC exactas de 1.° a 4.° año).
  - `prof-primaria-eib`: Profesorado de Educación Primaria con Orientación en EIB (Res. N.° 13933-E-19 · Sede Central · 35 UC exactas de 1.° a 4.° año).
  - `tec-quimica-minera`: Tecnicatura Superior en Química Minera Sustentable (Res. N.° 4658-E-17 · Sede Central y Unidad de Extensión Susques · estado `planStatus: "en_carga"` sin materias inventadas).
  - `tec-mantenimiento-industrial`: Tecnicatura Superior en Mantenimiento Industrial (Res. N.° 7556-E-25 · Unidad de Extensión Susques · estado `planStatus: "en_carga"` sin materias inventadas).
- **Información de Ingreso 2027:** Preinscripción del 14 al 29 de diciembre vía Plataforma Nexo (Nota Múltiple N.° 48-DES-26, del 09/12/2026 · Resolución N.° 105-E-2026), requisitos de ingreso de referencia y modal dedicado para Mayores de 25 años sin secundario completo (Res. N.° 114-S.E.-2002).
- **Motor Psicométrico v3 (15 situaciones concretas · 5 perfiles):** Matriz de pesos estrictamente simétrica (12 puntos máximos crudos y 12,0000 ponderados por carrera) verificada en Monte Carlo ($N = 10.000$: 19,51%–20,58% Top-1, empates 1,57%).
- **Módulos transversales:** Informe PDF (`jsPDF`), tarjeta social compartible con QR (`html-to-image`), panel `/admin` Zero-PII con supresión $N < 3$ / $N \ge 5$, exportación dimensional CSV (3 tablas Power BI) y suite completa de Vitest.
