let globalUsersList = [];
let globalAuditLogs = [];
let adminActiveTab = 'users'; // users, audit

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render layout components
    Auth.loadHeaderAndSidebar('Admin Panel');

    // 2. Fetch administration datasets
    syncAdminDashboard();
});

async function syncAdminDashboard() {
    try {
        // Fetch dashboard statistics
        const stats = await API.get('/api/admin/stats');
        document.getElementById('admin-total-tickets').innerText = stats.totalTickets;
        document.getElementById('admin-total-users').innerText = stats.totalUsers;
        document.getElementById('admin-total-agents').innerText = stats.totalAgents;

        // Fetch User and Audit logs
        await fetchUsersDirectory();
        await fetchAuditTrails();

    } catch (e) {
        console.error('Failed to sync administration panel', e);
        Utils.showToast('Sync Error', 'Failed to retrieve administrative databases.', 'danger');
    }
}

async function fetchUsersDirectory() {
    try {
        globalUsersList = await API.get('/api/admin/users');
        renderUsersDirectoryTable(globalUsersList);
    } catch (e) {
        console.error('Failed to fetch user directory', e);
    }
}

async function fetchAuditTrails() {
    try {
        globalAuditLogs = await API.get('/api/admin/audit-logs');
        renderAuditTrailsTable();
    } catch (e) {
        console.error('Failed to fetch audit trails', e);
    }
}

function renderUsersDirectoryTable(users) {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:20px;">No users found.</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(u => {
        const rolesBadges = u.roles.map(r => {
            let badgeClass = 'badge-low'; // user
            if (r === 'ROLE_AGENT') badgeClass = 'badge-medium';
            if (r === 'ROLE_ADMIN') badgeClass = 'badge-critical';
            return `<span class="badge ${badgeClass}" style="margin-right:4px;">${r.replace('ROLE_', '')}</span>`;
        }).join('');

        const statusBadge = u.isActive 
            ? '<span class="badge badge-resolved">Active</span>' 
            : '<span class="badge badge-closed">Inactive</span>';

        return `
            <tr>
                <td><strong>#${u.id}</strong></td>
                <td><img class="comment-author-avatar" src="${u.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=flowerdesk'}" alt="Avatar"></td>
                <td style="font-weight:700;">${u.username}</td>
                <td>${u.firstName} ${u.lastName}</td>
                <td style="color:var(--text-secondary);">${u.department}</td>
                <td>${rolesBadges}</td>
                <td>${statusBadge}</td>
                <td>
                    <div class="action-cell">
                        <button class="btn btn-secondary" onclick="openUserEditModal(${u.id})" style="padding:6px 12px; font-size:0.8rem; border-radius:6px;" title="Edit Access Matrix"><i class="fas fa-edit"></i> Manage</button>
                        <button class="btn btn-danger" onclick="deleteUserAccount(${u.id})" style="padding:6px 12px; font-size:0.8rem; border-radius:6px;" title="Suspend User"><i class="fas fa-user-slash"></i> Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function renderAuditTrailsTable() {
    const tbody = document.getElementById('audit-table-body');
    if (!tbody) return;

    if (globalAuditLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:20px;">No audit trail recorded.</td></tr>';
        return;
    }

    tbody.innerHTML = globalAuditLogs.map(log => `
        <tr>
            <td><strong>#${log.id}</strong></td>
            <td style="font-weight:600;">${log.user ? log.user.username : 'System'}</td>
            <td><strong style="color:var(--primary); font-size:0.85rem;">${log.action}</strong></td>
            <td><span class="badge badge-medium">${log.entity}</span></td>
            <td style="max-width:260px; font-size:0.85rem; color:var(--text-secondary);">${log.details}</td>
            <td style="color:var(--text-muted); font-size:0.8rem;">${Utils.formatDate(log.createdAt)}</td>
            <td style="font-family:monospace; font-size:0.85rem; color:var(--text-muted);">${log.ipAddress || '127.0.0.1'}</td>
        </tr>
    `).join('');
}

function openUserEditModal(id) {
    const user = globalUsersList.find(u => u.id === id);
    if (!user) return;

    document.getElementById('edit-user-id').value = user.id;
    document.getElementById('user-modal-title').innerText = `Manage User: ${user.username}`;
    document.getElementById('edit-firstName').value = user.firstName || '';
    document.getElementById('edit-lastName').value = user.lastName || '';
    document.getElementById('edit-department').value = user.department || '';
    document.getElementById('edit-phoneNumber').value = user.phoneNumber || '';
    document.getElementById('edit-status').value = String(user.isActive);

    // Reset Checkboxes
    document.getElementById('role-user').checked = user.roles.includes('ROLE_USER');
    document.getElementById('role-agent').checked = user.roles.includes('ROLE_AGENT');
    document.getElementById('role-admin').checked = user.roles.includes('ROLE_ADMIN');

    document.getElementById('user-edit-modal').classList.add('active');
}

function closeUserEditModal() {
    document.getElementById('user-edit-modal').classList.remove('active');
}

async function handleUserEditSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('edit-user-id').value;
    const firstName = document.getElementById('edit-firstName').value.trim();
    const lastName = document.getElementById('edit-lastName').value.trim();
    const department = document.getElementById('edit-department').value.trim();
    const phoneNumber = document.getElementById('edit-phoneNumber').value.trim();
    const isActive = document.getElementById('edit-status').value === 'true';

    // Accumulate Checked Roles
    const roles = [];
    if (document.getElementById('role-user').checked) roles.push('ROLE_USER');
    if (document.getElementById('role-agent').checked) roles.push('ROLE_AGENT');
    if (document.getElementById('role-admin').checked) roles.push('ROLE_ADMIN');

    if (roles.length === 0) {
        Utils.showToast('Validation Error', 'User must be assigned at least one role.', 'warning');
        return;
    }

    closeUserEditModal();
    Utils.showLoader();

    try {
        const updatePayload = {
            firstName,
            lastName,
            department,
            phoneNumber,
            isActive,
            roles
        };

        await API.put(`/api/admin/users/${id}`, updatePayload);
        Utils.showToast('Success', 'User profile and roles updated successfully.', 'success');
        await syncAdminDashboard();
    } catch (e) {
        Utils.showToast('Error', e.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

async function deleteUserAccount(id) {
    const doubleCheck = confirm('Are you sure you want to suspend and delete this user profile? This action is audited and irreversible.');
    if (!doubleCheck) return;

    Utils.showLoader();
    try {
        await API.delete(`/api/admin/users/${id}`);
        Utils.showToast('User Suspended', 'User profile was deleted successfully.', 'success');
        await syncAdminDashboard();
    } catch (e) {
        Utils.showToast('Error', e.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

function switchAdminTab(tab) {
    adminActiveTab = tab;
    
    // Toggle active state on buttons
    document.getElementById('tab-users').classList.toggle('active', tab === 'users');
    document.getElementById('tab-audit').classList.toggle('active', tab === 'audit');

    // Toggle panels visibility
    document.getElementById('users-directory-area').style.display = tab === 'users' ? 'block' : 'none';
    document.getElementById('audit-trail-area').style.display = tab === 'audit' ? 'block' : 'none';
}

function applyUserFilters() {
    const query = document.getElementById('user-search').value.toLowerCase().trim();
    if (!query) {
        renderUsersDirectoryTable(globalUsersList);
        return;
    }

    const filtered = globalUsersList.filter(u => 
        u.username.toLowerCase().includes(query) ||
        u.firstName.toLowerCase().includes(query) ||
        u.lastName.toLowerCase().includes(query) ||
        u.department.toLowerCase().includes(query)
    );

    renderUsersDirectoryTable(filtered);
}

// Map triggers to window scope
window.switchAdminTab = switchAdminTab;
window.openUserEditModal = openUserEditModal;
window.closeUserEditModal = closeUserEditModal;
window.handleUserEditSubmit = handleUserEditSubmit;
window.deleteUserAccount = deleteUserAccount;
window.applyUserFilters = applyUserFilters;
