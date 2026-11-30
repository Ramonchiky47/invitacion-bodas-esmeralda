# Invitación 55 Aniversario · Bodas de Esmeralda

App de invitaciones personalizadas para el 55 aniversario de Armando Villanueva y Elisa Carrera (9 de enero de 2027, Crowne Plaza Monterrey).

## Qué hace

- `/invite/[slug]` — invitación personalizada por invitado, con clima estimado y botones de RSVP (Asistiré / No asistiré / Estoy pendiente). Cada invitado tiene su propio link.
- La vista previa del link (WhatsApp, correo, Facebook) muestra una imagen generada con el nombre del invitado, no el link en texto plano.
- `/admin` — panel con la lista de invitados, su estado, y quién lleva 7+ días sin responder (para volver a invitarlos). Protegido con contraseña.
- `/admin/guests/new` — agregar invitados uno por uno o pegando una lista.

## Configurar variables de entorno

Copia `.env.example` a `.env.local` (para desarrollo) y, para producción, cárgalas en Vercel (Project Settings → Environment Variables):

- `SUPABASE_URL` — URL del proyecto (Supabase → Project Settings → API → Project URL).
- `SUPABASE_SERVICE_ROLE_KEY` — clave secreta (Supabase → Project Settings → API → service_role). **Nunca la compartas ni la subas a git.**
- `EVENT_DATE` / `EVENT_CITY` — ya configurados para el evento.
- `WEATHERAPI_KEY` — clave gratuita de [weatherapi.com](https://www.weatherapi.com/).
- `ADMIN_PASSWORD` — contraseña para entrar a `/admin`.
- `ADMIN_SECRET` — cualquier cadena larga y aleatoria, solo para firmar la sesión del panel.

## Desarrollo local

```
npm install
npm run dev
```

## Desplegar

```
git push          # al repo en GitHub
vercel --prod     # o conectar el repo desde el dashboard de Vercel
```
