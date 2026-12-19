/* eslint-disable no-undef */
// Firebase Cloud Messaging Background Service Worker for IRIS Queen Nature
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBS3zKEA6zosmy8tLRTyJ38BPLlUQS30gU',
  authDomain: 'iris-clinic-app.firebaseapp.com',
  projectId: 'iris-clinic-app',
  storageBucket: 'iris-clinic-app.firebasestorage.app',
  messagingSenderId: '372749467528',
  appId: '1:372749467528:web:1e90ecab74274ec965843d',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || payload?.data?.title || 'IRIS Queen Nature';
  const body = payload?.notification?.body || payload?.data?.body || 'คุณมีการแจ้งเตือนใหม่';
  const clickUrl = payload?.fcmOptions?.link || payload?.data?.clickUrl || 'https://iris-clinic-app.web.app/';

  self.registration.showNotification(title, {
    body,
    icon: '/pwa-192.png',
    badge: '/pwa-192.png',
    tag: payload?.data?.notifId || 'iris-notif',
    renotify: true,
    data: { clickUrl, ...(payload?.data || {}) },
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.clickUrl || 'https://iris-clinic-app.web.app/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith('https://iris-clinic-app.web.app') && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return null;
    })
  );
});

