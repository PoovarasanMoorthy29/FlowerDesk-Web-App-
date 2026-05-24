let currentTicketId = null;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render layout components
    Auth.loadHeaderAndSidebar('Ticket Details');

    // 2. Extract ticket ID parameter
    const params = new URLSearchParams(window.location.search);
    currentTicketId = params.get('id');

    if (!currentTicketId) {
        Utils.showToast('Error', 'Missing ticket identification query.', 'danger');
        setTimeout(() => {
            window.location.href = 'tickets.html';
        }, 1500);
        return;
    }

    // 3. Retrieve detail logs
    fetchTicketDetail();
});

async function fetchTicketDetail() {
    try {
        const ticket = await API.get(`/api/tickets/${currentTicketId}`);
        renderTicketDetail(ticket);
        await fetchTicketComments();
    } catch (error) {
        console.error('Failed to retrieve ticket', error);
        Utils.showToast('Retrieve Error', 'Could not sync ticket detail logs.', 'danger');
    }
}

function renderTicketDetail(ticket) {
    // Basic labels
    document.getElementById('ticket-title').innerText = ticket.title;
    document.getElementById('ticket-category').innerText = ticket.category;
    document.getElementById('ticket-date').innerText = Utils.formatDate(ticket.createdAt);
    document.getElementById('ticket-description').innerText = ticket.description;

    // Status Badge
    const statusBadge = document.getElementById('ticket-status-badge');
    statusBadge.className = `badge badge-${ticket.status.toLowerCase()}`;
    statusBadge.innerText = ticket.status;

    // Right Sidebar Metadata
    document.getElementById('meta-id').innerText = `#${ticket.id}`;
    
    const priorityWrapper = document.getElementById('meta-priority');
    priorityWrapper.innerHTML = `<span class="badge badge-${ticket.priority.toLowerCase()}">${ticket.priority}</span>`;

    document.getElementById('meta-reporter').innerText = `${ticket.createdBy.firstName} ${ticket.createdBy.lastName}`;
    document.getElementById('meta-department').innerText = ticket.createdBy.department;
    
    document.getElementById('meta-assignee').innerText = ticket.assignedTo 
        ? `${ticket.assignedTo.firstName} ${ticket.assignedTo.lastName}` 
        : 'Unassigned (Queue)';

    document.getElementById('meta-updated').innerText = Utils.formatDate(ticket.updatedAt);

    // Resolution & Rating Center Layout
    const feedbackArea = document.getElementById('resolution-feedback-area');
    feedbackArea.innerHTML = ''; // reset

    if (ticket.status === 'RESOLVED') {
        // User must rate and close the ticket
        feedbackArea.innerHTML = `
            <div class="card resolution-box">
                <h3 style="font-size:1.1rem; font-weight:700; margin-bottom:10px; color:var(--success);"><i class="fas fa-check-double"></i> Ticket Resolved by IT Agent</h3>
                <p style="font-size:0.95rem; margin-bottom:16px; color:var(--text-primary); white-space:pre-line;">
                    <strong>Resolution Remarks:</strong><br>
                    "${ticket.resolutionNotes}"
                </p>
                <hr style="border:0; border-top:1px solid rgba(16,185,129,0.2); margin-bottom:16px;">
                
                <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:6px;">Rate Support Quality to Close Ticket</h4>
                <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:12px;">Please rate the solution speed and communication quality.</p>
                
                <form id="rating-form" onsubmit="handleRatingSubmit(event)">
                    <div class="star-rating">
                        <input type="radio" id="star5" name="rating" value="5" required><label for="star5" title="5 stars"><i class="fas fa-star"></i></label>
                        <input type="radio" id="star4" name="rating" value="4"><label for="star4" title="4 stars"><i class="fas fa-star"></i></label>
                        <input type="radio" id="star3" name="rating" value="3"><label for="star3" title="3 stars"><i class="fas fa-star"></i></label>
                        <input type="radio" id="star2" name="rating" value="2"><label for="star2" title="2 stars"><i class="fas fa-star"></i></label>
                        <input type="radio" id="star1" name="rating" value="1"><label for="star1" title="1 star"><i class="fas fa-star"></i></label>
                    </div>
                    
                    <div class="form-group" style="margin-top:16px;">
                        <label class="form-label" for="feedback">Additional Comments (Optional)</label>
                        <textarea class="form-control" id="feedback" placeholder="Your experience helps us improve our internal IT support..."></textarea>
                    </div>
                    
                    <button class="btn btn-success" type="submit" style="margin-top:12px; width:100%;"><i class="fas fa-lock"></i> Close & Submit Feedback</button>
                </form>
            </div>
        `;
    } else if (ticket.status === 'CLOSED') {
        // Summarize closed ticket rating
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<i class="fas fa-star" style="color: ${i <= ticket.rating ? 'var(--warning)' : '#334155'};"></i>`;
        }

        feedbackArea.innerHTML = `
            <div class="card" style="background-color: rgba(255,255,255,0.01);">
                <h3 style="font-size:1.1rem; font-weight:700; margin-bottom:10px; color:var(--text-secondary);"><i class="fas fa-archive"></i> Ticket Closed</h3>
                <p style="font-size:0.95rem; margin-bottom:14px; color:var(--text-secondary); white-space:pre-line;">
                    <strong>Resolution Remarks:</strong><br>
                    "${ticket.resolutionNotes || 'No notes left'}"
                </p>
                <hr style="border:0; border-top:1px solid var(--border-dark); margin-bottom:14px;">
                
                <h4 style="font-size:0.9rem; font-weight:700; margin-bottom:8px;">Customer Satisfaction Review</h4>
                <div class="rating-display" style="margin-bottom:8px;">
                    ${stars} <span style="font-size:0.9rem; color:var(--text-secondary); font-weight:600; margin-left:6px;">(${ticket.rating}/5 stars)</span>
                </div>
                <p style="font-size:0.9rem; color:var(--text-secondary); font-style:italic;">
                    "${ticket.feedback || 'No satisfaction comments left.'}"
                </p>
            </div>
        `;

        // If ticket is CLOSED, disable comment submissions!
        const commentForm = document.getElementById('comment-form');
        if (commentForm) {
            commentForm.innerHTML = '<div style="text-align:center; padding:10px; color:var(--text-muted); font-size:0.9rem; width:100%; font-style:italic;"><i class="fas fa-lock"></i> Discussion thread closed.</div>';
        }
    }
}

async function fetchTicketComments() {
    const container = document.getElementById('comments-thread-inject');
    if (!container) return;

    try {
        const comments = await API.get(`/api/tickets/${currentTicketId}/comments`);

        if (comments.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:20px 0; color:var(--text-muted); font-style:italic;">
                    No comments found. Type below to begin the discussion thread.
                </div>
            `;
            return;
        }

        container.innerHTML = comments.map(c => {
            const isMe = c.user.username === JSON.parse(localStorage.getItem('user')).username;

            return `
                <div class="comment-item" style="${isMe ? 'border-left: 3px solid var(--primary);' : ''}">
                    <div class="comment-header">
                        <div class="comment-author">
                            <img class="comment-author-avatar" src="${c.user.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=flowerdesk'}" alt="Avatar">
                            <span>${c.user.firstName} ${c.user.lastName} <small style="color:var(--text-muted); font-weight:500;">(${c.user.username})</small></span>
                        </div>
                        <span class="comment-time">${Utils.formatDate(c.createdAt)}</span>
                    </div>
                    <div class="comment-body">${c.content}</div>
                </div>
            `;
        }).join('');

        // Auto-scroll comments thread container to bottom
        container.scrollTop = container.scrollHeight;

    } catch (e) {
        console.error('Failed to load comments', e);
        container.innerHTML = '<div style="color:var(--danger); text-align:center;">Could not retrieve conversation stream.</div>';
    }
}

async function handleCommentSubmit(event) {
    event.preventDefault();

    const input = document.getElementById('comment-input');
    const content = input.value.trim();

    if (!content) return;

    const btn = document.getElementById('comment-submit-btn');
    btn.disabled = true;

    try {
        await API.post(`/api/tickets/${currentTicketId}/comments`, { content });
        input.value = ''; // clear
        await fetchTicketComments();
    } catch (error) {
        Utils.showToast('Message Error', 'Could not post comment response.', 'danger');
    } finally {
        btn.disabled = false;
    }
}

async function handleRatingSubmit(event) {
    event.preventDefault();

    const ratingInputs = document.getElementsByName('rating');
    let ratingVal = null;

    for (const input of ratingInputs) {
        if (input.checked) {
            ratingVal = parseInt(input.value);
            break;
        }
    }

    if (!ratingVal) {
        Utils.showToast('Validation Error', 'Please select a star rating first.', 'warning');
        return;
    }

    const feedbackVal = document.getElementById('feedback').value.trim();

    Utils.showLoader();

    try {
        await API.put(`/api/tickets/${currentTicketId}/rate`, {
            rating: ratingVal,
            feedback: feedbackVal
        });

        Utils.showToast('Ticket Closed!', 'Thank you for your rating feedback!', 'success');
        
        setTimeout(() => {
            window.location.reload();
        }, 1500);

    } catch (error) {
        Utils.showToast('Error', error.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

// Attach submits to window
window.handleCommentSubmit = handleCommentSubmit;
window.handleRatingSubmit = handleRatingSubmit;
