document.addEventListener('DOMContentLoaded', () => {
    // 1. Render layout header and sidebar
    Auth.loadHeaderAndSidebar('Dashboard');

    // 2. Load recent tickets and stats
    loadDashboardData();

    // 3. Bind Notification controls
    document.getElementById('mark-all-read-btn').addEventListener('click', markAllNotificationsRead);
});

async function loadDashboardData() {
    try {
        const userStr = localStorage.getItem('user');
        if (!userStr) return;
        const user = JSON.parse(userStr);

        // Fetch synced profile
        const profile = await API.get('/api/users/me');
        document.getElementById('welcome-title').innerText = `Welcome Back, ${profile.firstName || profile.username}!`;

        // Fetch User's tickets
        const tickets = await API.get('/api/tickets/my-tickets');
        
        // Compute stats
        const total = tickets.length;
        const pending = tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;
        const resolved = tickets.filter(t => t.status === 'RESOLVED').length;

        document.getElementById('stat-total').innerText = total;
        document.getElementById('stat-pending').innerText = pending;
        document.getElementById('stat-resolved').innerText = resolved;

        // Render Recent 5 tickets
        renderRecentTicketsTable(tickets.slice(0, 5));

        // Load Alerts
        await loadNotificationsList();

    } catch (error) {
        console.error('Failed to load dashboard statistics', error);
        Utils.showToast('Stats Load Error', 'Could not sync latest ticket metrics.', 'danger');
    }
}

function renderRecentTicketsTable(tickets) {
    const tbody = document.getElementById('tickets-table-body');
    if (!tbody) return;

    if (tickets.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; color:var(--text-muted); padding:32px;">
                    <i class="fas fa-folder-open" style="font-size:1.5rem; margin-bottom:10px; display:block;"></i>
                    No tickets found. Need help? File a support ticket above.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = tickets.map(ticket => `
        <tr>
            <td><strong>#${ticket.id}</strong></td>
            <td style="font-weight:600;">${ticket.title}</td>
            <td><span class="badge badge-${ticket.priority.toLowerCase()}">${ticket.priority}</span></td>
            <td><span class="badge badge-${ticket.status.toLowerCase()}">${ticket.status}</span></td>
            <td style="color:var(--text-muted);">${Utils.formatDate(ticket.createdAt)}</td>
            <td>
                <a href="ticket-detail.html?id=${ticket.id}" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; border-radius: 6px;">
                    <i class="fas fa-eye"></i> View Detail
                </a>
            </td>
        </tr>
    `).join('');
}

async function loadNotificationsList() {
    const container = document.getElementById('notifications-panel-inject');
    if (!container) return;

    try {
        const notifications = await API.get('/api/notifications');

        if (notifications.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; color:var(--text-muted); padding:40px 0;">
                    <i class="fas fa-bell-slash" style="font-size:1.5rem; margin-bottom:10px; display:block;"></i>
                    No alerts in queue.
                </div>
            `;
            return;
        }

        container.innerHTML = notifications.map(n => {
            let icon = 'fa-info-circle';
            let typeClass = 'info';

            if (n.type.includes('CREATED')) { icon = 'fa-ticket-alt'; typeClass = 'info'; }
            else if (n.type.includes('ASSIGN')) { icon = 'fa-user-cog'; typeClass = 'warning'; }
            else if (n.type.includes('RESOLVED')) { icon = 'fa-check-circle'; typeClass = 'success'; }
            else if (n.type.includes('CLOSED')) { icon = 'fa-lock'; typeClass = 'danger'; }
            else if (n.type.includes('COMMENT')) { icon = 'fa-comments'; typeClass = 'info'; }

            return `
                <div class="notification-item ${n.isRead ? '' : 'unread'}" id="notif-${n.id}">
                    <div class="notification-icon-container ${typeClass}">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="notification-content">
                        <span class="notification-title">${n.title}</span>
                        <span class="notification-msg">${n.message}</span>
                        <span class="notification-meta">${Utils.formatDate(n.createdAt)}</span>
                    </div>
                    <div class="notification-actions">
                        ${n.isRead ? '' : `
                            <button class="notification-action-btn" title="Mark Read" onclick="markNotificationRead(${n.id})">
                                <i class="fas fa-check"></i>
                            </button>
                        `}
                    </div>
                </div>
            `;
        }).join('');

    } catch (e) {
        console.error('Failed to query notifications', e);
        container.innerHTML = '<div style="text-align:center; color:var(--danger); padding:20px;">Could not load alerts.</div>';
    }
}

async function markNotificationRead(id) {
    try {
        await API.put(`/api/notifications/${id}/read`);
        const item = document.getElementById(`notif-${id}`);
        if (item) {
            item.classList.remove('unread');
            const actionSection = item.querySelector('.notification-actions');
            if (actionSection) actionSection.remove();
        }
        // Update header navbar badge count
        Auth.syncNotificationsCount();
    } catch (e) {
        Utils.showToast('Error', 'Failed to update alert status.', 'danger');
    }
}

async function markAllNotificationsRead() {
    Utils.showLoader();
    try {
        await API.put('/api/notifications/read-all');
        const items = document.querySelectorAll('.notification-item.unread');
        items.forEach(item => {
            item.classList.remove('unread');
            const actions = item.querySelector('.notification-actions');
            if (actions) actions.remove();
        });
        Auth.syncNotificationsCount();
        Utils.showToast('Success', 'Marked all alerts as read.', 'success');
    } catch (e) {
        Utils.showToast('Error', 'Failed to update all alert statuses.', 'danger');
    } finally {
        Utils.hideLoader();
    }
}

// Attach functions to window scope for HTML click events
window.markNotificationRead = markNotificationRead;
