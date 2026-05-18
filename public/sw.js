/* 
  ---------------------------------------------------------
  Eco Guardian Service Worker
  Handles background push notifications for air quality,
  EcoSwap alerts, and challenge reminders.
  ---------------------------------------------------------
*/

self.addEventListener('push', (event) => {
  let data = {
    title: 'Eco Guardian Alert',
    body: 'Something green is happening!',
    icon: '/favicon.ico', // Fallback icon
    badge: '/favicon.ico',
    tag: 'eco-action-alert'
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      { action: 'explore', title: 'View Details' },
      { action: 'close', title: 'Dismiss' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  // Basic deep linking logic
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
