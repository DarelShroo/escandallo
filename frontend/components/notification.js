/**
 * Sistema de notificaciones tipo Toast.
 * Permite mostrar mensajes de éxito, error, advertencia e información.
 */
export class NotificationSystem {
    constructor() {
        this.container = null;
        this.activeNotifications = [];
        this.maxNotifications = 3;
    }

    getContainer() {
        if (document.getElementById('notification-container')) {
            return document.getElementById('notification-container');
        }
        const container = document.createElement('div');
        container.id = 'notification-container';
        document.body.appendChild(container);
        return container;
    }

    show(title, message, type = 'info', duration = 5000) {
        // Prevent duplicates
        const isDuplicate = this.activeNotifications.some(n =>
            n.title === title && n.message === message && n.type === type
        );

        if (isDuplicate) {
            console.log(`Ignoring duplicate notification: ${title}`);
            return;
        }

        console.log(`Showing notification: ${title} - ${message} (${type})`);
        this.container = this.getContainer();

        // Limit stack size
        if (this.activeNotifications.length >= this.maxNotifications) {
            // Remove the oldest notification
            const oldest = this.activeNotifications.shift();
            if (oldest && oldest.element) {
                this.dismiss(oldest.element, false); // false to not remove from array again
            }
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;

        const icon = this.getIcon(type);

        notification.innerHTML = `
            <div class="notification-icon">${icon}</div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close">&times;</button>
        `;

        // Track this notification
        const notificationObj = { title, message, type, element: notification };
        this.activeNotifications.push(notificationObj);

        // Close button event
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => this.dismiss(notification));

        // Add to container
        this.container.appendChild(notification);

        // Trigger animation
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // Auto dismiss
        if (duration > 0) {
            setTimeout(() => {
                this.dismiss(notification);
            }, duration);
        }
    }

    dismiss(notification, removeFromList = true) {
        if (!notification) return;

        // Remove from tracking array if needed
        if (removeFromList) {
            this.activeNotifications = this.activeNotifications.filter(n => n.element !== notification);
        }

        notification.classList.remove('show');
        notification.classList.add('hide');

        notification.addEventListener('animationend', () => {
            if (notification.parentElement) {
                notification.remove();
            }
        });
    }

    getIcon(type) {
        switch (type) {
            case 'success': return '✓';
            case 'error': return '✕';
            case 'warning': return '⚠';
            case 'info': return 'ℹ';
            default: return 'ℹ';
        }
    }
}

export const notifications = new NotificationSystem();
