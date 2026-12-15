# Ficha Técnica — Motor Psicométrico v3 y Oferta Académica 2027 (IES N.° 3 · v1.1)

- **Institución:** Instituto de Educación Superior N.° 3 "Escuela Normal Juan Ignacio Gorriti" (Sede Central en San Salvador de Jujuy + Unidad de Extensión Susques)
- **Versión funcional:** `v1.1.0` (Alineación Curricular Oficial 100% + Optimización UX)
- **Catálogo:** `2027.01-ies3-oferta-5` (5 carreras oficiales con `planStatus: "completo"`: 3 Profesorados de 4 años + 2 Tecnicaturas Superiores de 3 años · Modalidad Presencial)
- **Cuestionario:** `2027.01-ies3-escenarios-15` (15 situaciones concretas en 3 rondas intercaladas de 5)
- **Motor:** `2027.01-ies3-v3-simetrico`

## Oferta Curricular Oficial Verificada (5 Diseños Curriculares Vigentes)

| ID | Carrera | Título oficial | Duración | Carga horaria | Estructura curricular | Respaldo normativo |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `prof-inicial` | Profesorado de Educación Inicial | Profesor/a de Educación Inicial | 4 años | 3.840 h cátedra (2.560 h reloj) | 31 UC (`8+8+9+6`) + Taller *Sistematización de Experiencias* | Res. N.° 13928-E/19 |
| `prof-primaria-epja` | Profesorado de Educación Primaria con Orientación en EPJA | Profesor/a de Educación Primaria Orientación en Educación Permanente de Jóvenes y Adultos | 4 años | 4.096 h cátedra (2.730 h 40 min reloj) | 34 UC (`9+9+9+7`) + Taller *Sistematización de Experiencias* | Res. N.° 13968-E/19 |
| `prof-primaria-eib` | Profesorado de Educación Primaria con Orientación en EIB | Profesor/a de Educación Primaria Orientación en Educación Intercultural Bilingüe | 4 años | 4.096 h cátedra (2.730 h 40 min reloj) | 34 UC (`9+9+9+7`) + Taller *Sistematización de Experiencias* | Res. N.° 13933-E/19 |
| `tec-quimica-minera` | Tecnicatura Superior en Química Minera Sustentable | Técnico/a Superior en Química Minera Sustentable | 3 años | 2.912 h cátedra (1.941 h reloj) | 24 espacios anuales (`7+10+7`) | Res. N.° 7557-E/25 |
| `tec-mantenimiento-industrial` | Tecnicatura Superior en Mantenimiento Industrial | Técnico/a Superior en Mantenimiento Industrial | 3 años | 2.720 h cátedra (1.813 h reloj) | 26 espacios anuales (`8+9+9`) | Res. N.° 7556-E/25 (CUE 3800543-01) |

## Matriz de Simetría de Pesos

Cada uno de los 5 perfiles recibe exactamente:
- **3 situaciones primarias** con peso `3` (`3 × 3 = 9`) distribuidas en las 3 rondas (`1.04`, `1.00`, `0.96`).
- **3 situaciones secundarias** con peso `1` (`3 × 1 = 3`) de afinidad vocacional natural dentro de su misma área formativa (Docencia entre sí; Tecnicaturas entre sí), también balanceadas en las 3 rondas (`1.04`, `1.00`, `0.96`).
- **Suma máxima idéntica:** `12` puntos crudos (`12.0000` ponderados por rol) en los 5 perfiles.

## Calibración Monte Carlo ($N = 10.000$, semilla `12345`)

- Distribución uniforme teórica: `20.00%` por carrera (rango de control `[17.5%, 22.5%]`).
- Rango observado: `19.51%` a `20.58%` de Top-1 en las 5 carreras.
- Empates exactos en 1.er puesto: `1.57%` (`< 5.0%`).
- Recuperación de arquetipos puros y con ruido: `5/5` (`100%`).
- Control de señal nula (`opt_0` en las 15 situaciones): `hasScorableSignal = false` y puntaje `0`.
- Atenuación de respuestas planas (`opt_1` en las 15 situaciones): `39.9` (*Afinidad Baja*, nunca inflado a *Afinidad Alta*).
