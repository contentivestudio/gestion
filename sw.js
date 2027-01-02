// Contentive · Gestión. Este archivo deja la app lista para instalarse y para recibir avisos al celular.
// A propósito NO guarda copias de la app ni de los datos: cada apertura trae la última versión publicada.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Avisos: quedan preparados para cuando el servidor empiece a mandarlos.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { titulo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Contentive', { body: d.detalle || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.id || undefined, data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) return c.focus(); return self.clients.openWindow(url); }));
});
