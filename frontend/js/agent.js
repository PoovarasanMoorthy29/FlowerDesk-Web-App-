let allGlobalTickets = [];
let currentTab = 'assigned'; // assigned, queue, all

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render sidebar and header navbar
    Auth.loadHeaderAndSidebar('Agent Portal');

    // 2. Load queues
    syncAgentPortal();
});

async function syncAgentPortal() {
    try {
        const userStr = localStorage.getItem('user');
        if (!userStr) return;
        const currentUser = JSON.parse(userStr);

        // Fetch global ticket directory
        allGlobalTickets = await API.get('/api/tickets/all');

        // Compute metrics
        const myActive = allGlobalTickets.filter(t => t.assignedTo && t.assignedTo.id === currentUser.id && (t.status === 'OPEN' || t.status === 'IN_PROGRESS')).length;
        const unassigned = allGlobalTickets.filter(t => t.status === 'OPEN' && !t.assignedTo).length;
        const globalResolved = allGlobalTickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

        document.getElementById('agent-active-count').innerText = myActive;
        document.getElementById('queue-count').innerText = unassigned;
        document.getElementById('global-resolved-count').innerText = globalResolved;

        // Render Active Tab
        renderAgentTicketsTable();

    } catch (e) {
        console.error('Failed to sync agent workspace', e);
        Utils.showToast('Portal Error', 'Failed to retrieve global queue databases.', 'danger');
    }
}

function renderAgentTicketsTable() {
    const tbody = document.getElementById('agent-table-body');
    if (!tbody) return;

    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    const currentUser = JSON.parse(userStr);

    let displayTickets = [];

    if (currentTab === 'assigned') {
        displayTickets = allGlobalTickets.filter(t => t.assignedTo && t.assignedTo.id === currentUser.id && (t.status === 'OPEN' || t.status === 'IN_PROGRESS'));
    } else if (currentTab === 'queue') {
        displayTickets = allGlobalTickets.filter(t => t.status === 'OPEN' && !t.assignedTo);
    } else {
        displayTickets = allGlobalTickets;
    }

    if (displayTickets.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; padding: 40px; color:var(--text-secondary);">
                    <i class="fas fa-inbox" style="font-size:2rem; margin-bottom:12px; display:block; color:var(--text-muted);"></i>
                    No tickets in this section.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = displayTickets.map(t => {
        let actionButtons = `<a href="ticket-detail.html?id=${t.id}" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem; border-radius:6px;" title="View Conversation Thread"><i class="fas fa-comments"></i> Chat</a>`;

        // Action: Self Assign
        if (!t.assignedTo && t.status === 'OPEN') {
            actionButtons += `
                <button class="btn btn-primary" onclick="selfAssignTicket(${t.id})" style="padding:6px 12px; font-size:0.8rem; border-radius:6px;" title="Accept Ticket">
                    <i class="fas fa-user-plus"></i> Accept
                </button>
            `;
        }

        // Action: Resolve ticket
        if (t.assignedTo && t.assignedTo.id === currentUser.id && t.status === 'IN_PROGRESS') {
            actionButtons += `
                <button class="btn btn-success" onclick="openResolveModal(${t.id})" style="padding:6px 12px; font-size:0.8rem; border-radius:6px;" title="Complete Ticket">
                    <i class="fas fa-check-double"></i> Resolve
                </button>
            `;
        }

        return `
            <tr>
                <td><strong>#${t.id}</strong></td>
                <td style="font-weight:600; max-width:180px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${t.title}</td>
                <td><span style="color:var(--text-secondary);">${t.category}</span></td>
                <td><span style="color:var(--text-muted); font-size:0.85rem;">${t.createdBy.department}</span></td>
                <td><span class="badge badge-${t.priority.toLowerCase()}">${t.priority}</span></td>
                <td><span class="badge badge-${t.status.toLowerCase()}">${t.status}</span></td>
                <td>${t.createdBy.firstName} ${t.createdBy.lastName}</td>
                <td>
                    <div class="action-cell">
                        ${actionButtons}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

async function selfAssignTicket(ticketId) {
    Utils.showLoader();
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        await API.put(`/api/tickets/${ticketId}/assign/${user.id}`);
        Utils.showToast('Ticket Accepted', 'You have successfully taken assignment.', 'success');
        await syncAgentPortal();
    } catch (e) {
        Utils.showToast('Assignment Error', e.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

function openResolveModal(ticketId) {
    document.getElementById('resolve-ticket-id').value = ticketId;
    document.getElementById('resolution-notes').value = '';
    document.getElementById('resolve-modal').classList.add('active');
}

function closeResolveModal() {
    document.getElementById('resolve-modal').classList.remove('active');
}

async function handleResolveSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('resolve-ticket-id').value;
    const notes = document.getElementById('resolution-notes').value.trim();

    if (!notes) {
        Utils.showToast('Validation Error', 'Resolution remarks are required.', 'warning');
        return;
    }

    closeResolveModal();
    Utils.showLoader();

    try {
        await API.put(`/api/tickets/${id}/resolve`, { resolutionNotes: notes });
        Utils.showToast('Ticket Resolved!', 'Resolution successfully filed.', 'success');
        await syncAgentPortal();
    } catch (e) {
        Utils.showToast('Resolution Failed', e.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

function switchTab(tab) {
    currentTab = tab;
    
    // Toggle active CSS classes
    document.getElementById('tab-assigned').classList.toggle('active', tab === 'assigned');
    document.getElementById('tab-queue').classList.toggle('active', tab === 'queue');
    document.getElementById('tab-all').classList.toggle('active', tab === 'all');

    renderAgentTicketsTable();
}

function applyAgentFilters() {
    const searchVal = document.getElementById('agent-search').value.toLowerCase().trim();
    
    if (!searchVal) {
        syncAgentPortal();
        return;
    }

    const filtered = allGlobalTickets.filter(t => 
        t.title.toLowerCase().includes(searchVal) || 
        t.createdBy.department.toLowerCase().includes(searchVal) || 
        String(t.id).includes(searchVal)
    );

    allGlobalTickets = filtered;
    renderAgentTicketsTable();
}

// Attach modules to window context
window.switchTab = switchTab;
window.selfAssignTicket = selfAssignTicket;
window.openResolveModal = openResolveModal;
window.closeResolveModal = closeResolveModal;
window.handleResolveSubmit = handleResolveSubmit;
window.applyAgentFilters = applyAgentFilters;
