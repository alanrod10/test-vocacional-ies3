# Políticas de Seguridad y Tratamiento Responsable

Este documento define los estándares de ciberseguridad, privacidad Zero-PII, gestión de secretos y protección de exportaciones aplicables a la **Plataforma de Orientación Vocacional y Oferta Académica del IES N.° 3 "Escuela Normal Juan Ignacio Gorriti"**.

---

## 1. Principios de Seguridad

1. **Privacidad por Defecto (Zero-PII):** La plataforma nunca persiste nombres ni apellidos en la base de datos (`firstName: null`, `lastName: null`). El nombre ingresado se utiliza exclusivamente en memoria del navegador para generar el PDF y la tarjeta compartible.
2. **Menor Privilegio (PoLP):** La API tRPC separa endpoints públicos (`publicProcedure`), lectura estadística (`viewerProcedure`) y operaciones de exportación/borrado/reinicio (`adminProcedure`).
3. **Supresión Estadística:** Los desgloses demográficos en `/admin` aplican supresión primaria y complementaria para categorías con $N < 3$ y requieren muestra mínima $N \ge 5$ para mostrarse.

---

## 2. Gestión de Secretos y Credenciales

- Configurar todas las credenciales mediante `.env` (basado en `.env.example`) o en variables de entorno del proveedor (Vercel). Nunca comitear secretos reales.
- Variables críticas: `DATABASE_URL` (con TLS 1.2+ en TiDB Cloud), `JWT_SECRET` ($\ge 32$ caracteres), `ADMIN_ACTION_PASSWORD`, `ADMIN_INITIAL_USER`, `ADMIN_INITIAL_PASSWORD` e `INSTANCE_MODE`.
- Las contraseñas administrativas en `admin_users` se almacenan exclusivamente como hashes **bcrypt** (factor de costo 10).

---

## 3. Sesiones, Cookies, Rate Limiting y Prevención CWE-1236

- **Cookie `admin_session`:** `HttpOnly`, `SameSite=Lax`, `Secure` en producción y firma JWT `HS256`.
- **Rate limiting:** Límite de intentos fallidos en `adminAuth.login` (5 intentos por ventana de 15 minutos) y control de envíos en `vocational.submit` compatible con redes institucionales detrás de NAT.
- **CSV Formula Injection (CWE-1236):** `escapeCsv` en `server/db.ts` antepone un apóstrofe (`'`) a toda celda que comience con `=`, `+`, `-` o `@`.

---

## 4. Contacto ante Incidentes

Ante cualquier vulnerabilidad detectada, reportar de forma reservada a la coordinación académica del **IES N.° 3 "Escuela Normal Juan Ignacio Gorriti"** (`iesn3normaljujuy@gmail.com`) antes de su divulgación pública.
