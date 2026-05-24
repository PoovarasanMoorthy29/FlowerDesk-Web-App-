let allTickets = [];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render sidebar and header navbar
    Auth.loadHeaderAndSidebar('My Tickets');

    // 2. Query tickets data
    fetchTicketsData();

    // 3. Bind Filter triggers
    document.getElementById('ticket-search').addEventListener('input', applyFilters);
    document.getElementById('filter-status').addEventListener('change', applyFilters);
    document.getElementById('filter-priority').addEventListener('change', applyFilters);
});

async function fetchTicketsData() {
    try {
        allTickets = await API.get('/api/tickets/my-tickets');
        renderTicketsTable(allTickets);
    } catch (error) {
        console.error('Failed to retrieve tickets log', error);
        Utils.showToast('Retrieve Error', 'Could not sync latest support queries.', 'danger');
    }
}

function renderTicketsTable(tickets) {
    const tbody = document.getElementById('tickets-table-body');
    if (!tbody) return;

    if (tickets.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; color:var(--text-secondary); padding:40px;">
                    <i class="fas fa-folder-open" style="font-size:2rem; margin-bottom:12px; display:block; color:var(--text-muted);"></i>
                    No matching support tickets found.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = tickets.map(ticket => {
        const assignee = ticket.assignedTo 
            ? `${ticket.assignedTo.firstName} ${ticket.assignedTo.lastName}` 
            : '<span style="color:var(--text-muted); font-style:italic;">Awaiting Agent</span>';

        return `
            <tr>
                <td><strong>#${ticket.id}</strong></td>
                <td style="font-weight:600; max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${ticket.title}</td>
                <td><span style="color:var(--text-secondary);">${ticket.category}</span></td>
                <td><span class="badge badge-${ticket.priority.toLowerCase()}">${ticket.priority}</span></td>
                <td><span class="badge badge-${ticket.status.toLowerCase()}">${ticket.status}</span></td>
                <td style="color:var(--text-muted);">${Utils.formatDate(ticket.createdAt)}</td>
                <td>${assignee}</td>
                <td>
                    <a href="ticket-detail.html?id=${ticket.id}" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; border-radius: 6px;">
                        <i class="fas fa-eye"></i> Detail
                    </a>
                </td>
            </tr>
        `;
    }).join('');
}

function applyFilters() {
    const searchQuery = document.getElementById('ticket-search').value.toLowerCase().trim();
    const statusFilter = document.getElementById('filter-status').value;
    const priorityFilter = document.getElementById('filter-priority').value;

    const filtered = allTickets.filter(ticket => {
        const matchesSearch = ticket.title.toLowerCase().includes(searchQuery) || 
                              ticket.category.toLowerCase().includes(searchQuery) ||
                              String(ticket.id).includes(searchQuery);
        
        const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === 'ALL' || ticket.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    renderTicketsTable(filtered);
}
