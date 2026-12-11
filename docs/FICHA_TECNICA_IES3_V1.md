# Ficha Técnica — Motor Psicométrico v3 y Oferta Académica 2027 (IES N.° 3)

- **Institución:** Instituto de Educación Superior N.° 3 "Escuela Normal Juan Ignacio Gorriti" (San Salvador de Jujuy + Unidad de Extensión Susques)
- **Catálogo:** `2027.01-ies3-oferta-5` (5 perfiles oficiales: 3 Profesorados de 4 años + 2 Tecnicaturas Superiores)
- **Cuestionario:** `2027.01-ies3-escenarios-15` (15 situaciones concretas en 3 rondas intercaladas de 5)
- **Motor:** `2027.01-ies3-v3-simetrico`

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
