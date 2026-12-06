// Served at /manifest.webmanifest. It lets the family add Carlo App to their
// phone's home screen, where it opens full screen like an app. Icons come
// from scripts/icons.mjs.
export const THEME_COLOR = '#EEF7FF'; // DESIGN.md cloud, the page background

const manifest = () => ({
  id: '/',
  name: 'Carlo App',
  short_name: 'Carlo App',
  description: 'Recuerdos y mensajes de la familia para Carlo.',
  lang: 'es',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: THEME_COLOR,
  theme_color: THEME_COLOR,
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
});

export default manifest;
