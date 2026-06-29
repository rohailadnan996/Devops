self.addEventListener('push', function(event) {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'TaskFlow Notification';
  const options = {
    body: data.message || 'You have a new update.',
    icon: 'app_icon.svg',
    badge: 'app_icon.svg',
    data: data.url || './'
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});
