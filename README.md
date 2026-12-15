# Test Vocacional y Oferta Académica 2027 — IES N.° 3 "Escuela Normal Juan Ignacio Gorriti"

> **Prototipo Funcional v1.1 — Plataforma de Orientación Vocacional y Exploración Curricular Oficial.** Aplicación web institucional para el **Instituto de Educación Superior N.° 3 "Escuela Normal Juan Ignacio Gorriti"** (Sede Central en San Salvador de Jujuy + Unidad de Extensión Susques, Jujuy, Argentina).

La plataforma acompaña a aspirantes del ciclo 2027 mediante un **cuestionario situacional de 15 escenarios reales (2 a 3 minutos)** impulsado por el **Motor Psicométrico v3 simétrico**, un **Explorador interactivo con filtro por sede** para los **3 Profesorados de 4 años** y **2 Tecnicaturas Superiores de 3 años** (las 5 carreras alineadas al 100% con sus Diseños Curriculares oficiales vigentes), información clara de **Preinscripción 2027 por Plataforma Nexo** e **Ingreso para Mayores de 25 años (sin secundario completo)**, y un **Panel Institucional (`/admin`)** con analítica Zero-PII y exportación dimensional para Power BI.

---

## Alcance Funcional (Prototipo v1.1 · Ciclo 2027)

| Área | Implementación |
| :--- | :--- |
| **Oferta Académica 2027 (5 planes completos)** | Catálogo `2027.01-ies3-oferta-5` con las **5 carreras en `planStatus: "completo"`**, modalidad **Presencial**, carga horaria oficial y distribución porcentual por campos de formación: **Educación Inicial** (`31 UC + Taller`, 4 años), **Primaria EPJA** (`34 UC + Taller`, 4 años), **Primaria EIB** (`34 UC + Taller`, 4 años), **Química Minera Sustentable** (`24 espacios`, 3 años) y **Mantenimiento Industrial** (`26 espacios`, 3 años). |
| **UX centrada en el estudiante** | Interfaz libre de sobrecarga normativa en el Hero, tarjetas externas, podio Top 1 / Top 3 y tabla comparativa, priorizando **Título Oficial, Duración, Modalidad Presencial, Sede y Turno** + micro-comparador **EPJA vs. EIB**. Respaldos legales ordenados en el pie de cada ficha, pestaña *Institución y autoridades* e informe PDF. |
| **Filtro por Sede** | Etiquetas y filtro interactivo por **Todas**, **Sede Central (San Salvador de Jujuy)** y **Unidad de Extensión Susques**. |
| **Motor Psicométrico v3** | Cuestionario `2027.01-ies3-escenarios-15` (15 situaciones concretas intercaladas en 3 rondas de 5) y motor `2027.01-ies3-v3-simetrico` con matriz estrictamente simétrica (3 primarios × 3 + 3 secundarios × 1 = 12 puntos máximos por carrera). Verificado en Monte Carlo ($N = 10.000$): Top-1 entre **19,51% y 20,58%**, empates exactos **1,57%** y recuperación **5/5**. |
| **Resultados, PDF y Tarjeta QR** | Bloque protagonista #1 + alternativas afines #2 y #3 (siempre con sede), descarga de informe PDF (`jsPDF`, Latin-1 seguro) con escudo oficial y plan completo año por año (4 años en Profesorados; 3 años en Tecnicaturas), y tarjeta social PNG (`html-to-image`) con QR compartible. |
| **Privacidad Zero-PII** | `firstName` y `lastName` solo existen en memoria del navegador para el PDF y la tarjeta social; en TiDB Cloud / MySQL se persisten como `null`. Supresión estadística $N < 3$ + complementaria y umbral demográfico $N \ge 5$ en `/admin`. |
| **Exportación Power BI** | Tablas dimensionales `FactEvaluaciones` (15 col.), `FactAfinidades` (8 col.) y `FactRespuestas` (7 col.) con sanitización contra inyección de fórmulas CSV (CWE-1236). |

---

## Puesta en Marcha Local y Validación

### Requisitos Previos
- **Node.js** `>= 20.11.0` (ver `.nvmrc`)
- **pnpm** `10.x`
- **TiDB Cloud Starter** o **MySQL 8.0** local

### Comandos Principales

```bash
# 1. Instalar dependencias
pnpm install

# 2. Configurar variables de entorno (.env a partir de .env.example)
cp .env.example .env

# 3. Sincronizar esquema y ejecutar en desarrollo
pnpm db:push
pnpm dev

# 4. Compuertas de calidad
pnpm check               # Verificación estricta de TypeScript
pnpm exec vitest run     # Suite completa de tests + Monte Carlo N=10.000
pnpm build               # Compila SPA (dist/public) y servidor Express (dist/index.js)
```

---

## Datos Institucionales de Referencia

- **Institución:** Instituto de Educación Superior N.° 3 "Escuela Normal Juan Ignacio Gorriti"
- **Sede Central:** Independencia N.° 755, C.P. 4600, San Salvador de Jujuy
- **Unidad de Extensión:** Unidad de Extensión Susques (Departamento Susques, Jujuy)
- **Teléfono:** `0388-4235391` · **Correo:** `iesn3normaljujuy@gmail.com`
- **Sitio Web Oficial:** [https://ifdc3-juj.infd.edu.ar/sitio/](https://ifdc3-juj.infd.edu.ar/sitio/)
- **Preinscripción 2027:** Del 14 al 29 de diciembre vía Plataforma Nexo (Nota Múltiple N.° 48-DES-26, del 09/12/2026 · Resolución N.° 105-E-2026)

---

## Autoría

**Desarrollo:** [Alan Bustamante](https://www.linkedin.com/in/alan-rodrigo-bustamante-52886b364/) — *Prototipo de colaboración académica - IES N.° 3*.
