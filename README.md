# 🏛️ Escribanía RM - Gestión Digital de Trámites 08

<p align="center">
  <img src="public/logo.svg" width="120" alt="Escribanía RM Logo" />
</p>

---

## 📋 Descripción General

**Escribanía RM** es una solución digital de alto nivel diseñada específicamente para el sector notarial argentino. Esta plataforma optimiza el proceso crítico de transferencia vehicular, permitiendo la carga ágil y la generación precisa de los formularios 08 oficiales para **automóviles** y **motocicletas**.

Desarrollada bajo una estética profesional y sobria, la herramienta busca eliminar errores de carga manual y centralizar la gestión de trámites en un entorno seguro y accesible desde cualquier dispositivo.

---

## ✨ Características Principales

### 🚗 Gestión de Trámites Vehiculares
*   **Carga Inteligente**: Interfaz segmentada por pasos para recolectar datos de vendedores, compradores y vehículos de forma fluida.
*   **Generación de PDF**: Motor de renderizado que produce el formulario 08 oficial con los datos mapeados exactamente en su posición legal.

### 📜 Sistema de Historial y Borradores
*   **Control Total**: Acceso centralizado a todos los trámites realizados.
*   **Edición Dinámica**: Posibilidad de guardar borradores para completar o corregir datos en sesiones posteriores sin perder el progreso.

### 📱 Experiencia Mobile-First
*   **Operatividad Total**: Diseño adaptado para ser utilizado desde smartphones y tablets con la misma eficiencia que en una computadora de escritorio.
*   **Navegación Táctica**: Botonera fija y controles optimizados para el uso rápido en oficina o campo.

### 🔒 Seguridad Notarial
*   **Acceso Protegido**: Sistema de autenticación robusto para garantizar que solo personal autorizado acceda a la información sensible de los clientes.
*   **Confidencialidad**: Protección de datos mediante integración segura con Supabase.

---

## 🛠️ Tecnologías Utilizadas

*   **Frontend**: Next.js 16 (App Router)
*   **Estilos**: Tailwind CSS & Framer Motion
*   **Base de Datos & Auth**: Supabase
*   **Generación de Documentos**: PDF-Lib

---

## ⚡ Mantenimiento Activo de Supabase (Keep-Alive)

El mantenimiento se ejecuta **todos los días** mediante **Vercel Cron** (y además puede llamarse desde cualquier servicio externo de cron como respaldo).

- `vercel.json` programa un `GET` diario a `https://<dominio-de-produccion>/api/keep-alive` con la expresión `0 12 * * *` (12:00 UTC / 09:00 Argentina, permitido en Vercel Hobby).
- El endpoint ejecuta consultas `GET` reales sin caché contra PostgreSQL (`tramites_08` y `usuarios`, sin `{ head: true }`) y no devuelve datos sensibles en la respuesta.
- Opcionalmente, si se ejecuta el script `supabase_keep_alive.sql` una sola vez en el SQL Editor de Supabase, el endpoint también realiza una escritura (`UPSERT`) sobre una única fila en `keep_alive_heartbeat` para garantizar actividad de escritura diaria.

### Activación y verificación en Vercel

1. Configurar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en las variables de entorno de **Production** del proyecto.
2. Si se configura `CRON_SECRET`, Vercel lo envía automáticamente como `Authorization: Bearer <CRON_SECRET>` (y servicios externos también pueden enviarlo como `?token=<CRON_SECRET>`).
3. Desplegar estos cambios a **producción** para que se actualice el cron diario.
4. En **Settings → Cron Jobs**, verificar que `/api/keep-alive` figure habilitado con `0 12 * * *` y presionar **Run** para confirmar que responda `200` con `success: true`.
5. (Opcional, doble respaldo) Configurar una petición `GET` diaria en un servicio gratuito como [cron-job.org](https://cron-job.org) apuntando a `https://<tu-dominio>/api/keep-alive`.

Referencias: [Vercel Cron](https://vercel.com/docs/cron-jobs) y [gestión y protección del cron](https://vercel.com/docs/cron-jobs/manage-cron-jobs).

<p align="center">
  <b>© 2026 RM Escribanía Argentina</b><br/>
  <i>Tecnología aplicada a la gestión notarial.</i>
</p>
