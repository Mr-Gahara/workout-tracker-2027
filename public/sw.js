// Hanya untuk notifikasi. Tidak menyimpan halaman, jadi web selalu memakai versi terbaru.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  const { title, body, url, tag } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, { body, tag, renotify: true, data: { url }, icon: "/icon-192.png", badge: "/badge.png" }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { url } = event.notification.data;
  event.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: "window" });
    try {
      // Aplikasi yang sudah terbuka dipakai lagi.
      if (open) return await (await open.navigate(url)).focus();
    } catch {
      // Tidak bisa dipindah halamannya, jadi dibuka baru.
    }
    return self.clients.openWindow(url);
  })());
});
