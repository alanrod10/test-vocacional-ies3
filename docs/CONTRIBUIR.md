# Contribuir al repositorio institucional (IES N.° 3)

Cada cambio debe comenzar con una descripción clara de su objetivo, impacto esperado y verificación de que preserva la privacidad Zero-PII. Las modificaciones sobre reglas psicométricas, administración o persistencia deben revisarse junto con la coordinación académica del IES N.° 3.

## Secuencia de integración

1. Crear una rama descriptiva y evitar modificaciones directas sobre la rama principal.
2. Actualizar las pruebas relevantes y ejecutar `pnpm check`, `pnpm exec vitest run` y `pnpm build`.
3. Revisar accesibilidad, contraste en modo claro/oscuro, vista móvil, impresión y preferencia de reducción de movimiento.
4. Evaluar si el cambio requiere incrementar `CATALOG_VERSION`, `QUESTIONNAIRE_VERSION` o `ENGINE_VERSION`.
5. Confirmar que no se agregaron CSV reales, respaldos, claves ni datos personales al repositorio.

Todo cambio de contenido curricular debe validar el nombre oficial de la carrera, su sede, su resolución ministerial y evitar la carga de materias no confirmadas oficialmente.
