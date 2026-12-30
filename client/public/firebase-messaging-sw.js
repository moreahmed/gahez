importScripts('https://www.gstatic.com/firebasejs/10.6.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.6.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyAW9-stfHKFRwQR6dxZPgw5uP_k9pWHI_Y",
    authDomain: "ordrmate.firebaseapp.com",
    projectId: "ordrmate",
    storageBucket: "ordrmate.firebasestorage.app",
    messagingSenderId: "95702205905",
    appId: "1:95702205905:web:bb74ee4484842ec7c88cf0"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('Received background message ', payload);
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/favicon.ico',
        data: payload.data || {},
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const data = event.notification.data || {};
    const type = data.type || '';
    const orderId = data.orderId || '';
    let url = '/';

    if (type === 'DELIVER_CONFIRMATION' && orderId) {
        url = `/order/confirm-delivery/${orderId}`;
    }

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url === url && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(url);
            }
        })
    );
});
