self.addEventListener("push", function (event) {
    const data = event.data ? event.data.json() : {};
    const title = data.title || "svhub · Nhắc sự kiện";
    const options = {
        body: data.body || "Sự kiện bạn quan tâm sắp diễn ra!",
        icon: "/assets/icons/bell.svg",
        data: { url: data.url || "/detail" }
    };

    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", function (event) {
    event.notification.close();
    event.waitUntil(clients.openWindow(event.notification.data.url));
});