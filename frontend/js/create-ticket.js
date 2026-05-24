document.addEventListener('DOMContentLoaded', () => {
    // Render sidebar and header navbar
    Auth.loadHeaderAndSidebar('Raise Ticket');
});

async function handleCreateTicketSubmit(event) {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const priority = document.getElementById('priority').value;
    const description = document.getElementById('description').value.trim();

    if (title.length < 5) {
        Utils.showToast('Validation Error', 'Ticket subject must be at least 5 characters.', 'warning');
        return;
    }

    if (!category || !priority) {
        Utils.showToast('Validation Error', 'Please select a valid category and priority.', 'warning');
        return;
    }

    if (!description) {
        Utils.showToast('Validation Error', 'Please write a detailed description of the issue.', 'warning');
        return;
    }

    Utils.showLoader();

    try {
        const ticketData = {
            title,
            category,
            priority,
            description
        };

        const ticket = await API.post('/api/tickets', ticketData);
        Utils.showToast('Ticket Raised!', `Ticket #${ticket.id} raised successfully.`, 'success');
        
        setTimeout(() => {
            window.location.href = 'tickets.html';
        }, 1500);

    } catch (error) {
        Utils.showToast('Submission Failed', error.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

window.handleCreateTicketSubmit = handleCreateTicketSubmit;
