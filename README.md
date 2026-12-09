# Muscari Decor

Sitio de arte floral y decoración para [muscari.mx](https://muscari.mx), construido con React, TypeScript y Vite. La API de análisis de espacios y cartas personalizadas corre en Cloudflare Pages Functions.

## Desarrollo local

1. Instala Node.js 20.19+ y npm.
2. Instala dependencias: `npm install`.
3. Copia `.env.example` a `.env` y completa la configuración de Firebase, Google Drive y WhatsApp.
4. Copia `.dev.vars.example` a `.dev.vars` y agrega tu `GEMINI_API_KEY`.
5. Inicia Cloudflare Pages localmente: `npm run dev`.

El comando `dev` genera primero los archivos del frontend y luego ejecuta Wrangler con las Functions locales.

## Publicar en Cloudflare Pages

1. Sube este repositorio a GitHub y en Cloudflare abre **Workers & Pages → Create application → Pages → Connect to Git**.
2. Selecciona este repositorio y la rama `main`. Usa `npm run build` como comando de compilación y `dist` como directorio de salida.
3. En **Settings → Variables and Secrets**, configura:
   - `GEMINI_API_KEY` como secreto.
   - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` y `VITE_FIREBASE_APP_ID` como variables de compilación.
   - `VITE_WHATSAPP_NUMBER` como número internacional con código de país y solo dígitos (por ejemplo, prefijo `52` para México).
4. En **Settings → Custom domains**, agrega `muscari.mx` y sigue las instrucciones de Cloudflare para crear o ajustar el registro DNS y activar HTTPS.
5. En Firebase Authentication, autoriza `muscari.mx` como dominio y habilita Google. Configura el consentimiento de OAuth y los permisos de Google Drive para el proyecto.

Las variables `VITE_*` se incorporan al bundle del navegador durante la compilación. No pongas secretos en ellas; reserva `GEMINI_API_KEY` para los secretos del servidor de Cloudflare. El número de WhatsApp se omite de la interfaz de envío hasta que esté configurado.

## Comprobaciones

- `npm run lint` — verificación de TypeScript.
- `npm test` — pruebas de utilidades.
- `npm run build` — compilación de producción.
