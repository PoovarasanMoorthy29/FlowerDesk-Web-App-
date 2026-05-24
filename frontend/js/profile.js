document.addEventListener('DOMContentLoaded', () => {
    // 1. Render layout components
    Auth.loadHeaderAndSidebar('My Profile');

    // 2. Fetch profile contact card
    fetchUserProfile();
});

async function fetchUserProfile() {
    try {
        const user = await API.get('/api/users/me');

        document.getElementById('profile-full-name').innerText = user.firstName 
            ? `${user.firstName} ${user.lastName}` 
            : user.username;
        document.getElementById('profile-email-label').innerText = user.email;

        // Static Readonly Inputs
        document.getElementById('username-static').value = user.username;
        document.getElementById('email-static').value = user.email;

        // Editable Inputs
        document.getElementById('profile-firstName').value = user.firstName || '';
        document.getElementById('profile-lastName').value = user.lastName || '';
        document.getElementById('profile-department').value = user.department || '';
        document.getElementById('profile-phoneNumber').value = user.phoneNumber || '';
        document.getElementById('profile-avatarUrl').value = user.avatarUrl || '';

        // Avatar Image Preview
        if (user.avatarUrl) {
            document.getElementById('profile-avatar-display').src = user.avatarUrl;
        }

    } catch (e) {
        console.error('Failed to retrieve user profile card', e);
        Utils.showToast('Profile Error', 'Could not sync contact coordinates.', 'danger');
    }
}

function previewAvatarUrl() {
    const url = document.getElementById('profile-avatarUrl').value.trim();
    const display = document.getElementById('profile-avatar-display');
    if (url && display) {
        display.src = url;
    }
}

async function handleProfileSubmit(event) {
    event.preventDefault();

    const firstName = document.getElementById('profile-firstName').value.trim();
    const lastName = document.getElementById('profile-lastName').value.trim();
    const department = document.getElementById('profile-department').value.trim();
    const phoneNumber = document.getElementById('profile-phoneNumber').value.trim();
    const avatarUrl = document.getElementById('profile-avatarUrl').value.trim();

    Utils.showLoader();

    try {
        const updatePayload = {
            firstName,
            lastName,
            department,
            phoneNumber,
            avatarUrl
        };

        const updated = await API.put('/api/users/me', updatePayload);
        Utils.showToast('Profile Updated!', 'Contact information saved successfully.', 'success');
        
        // Re-inject sidebar footer profile details instantly
        Auth.loadHeaderAndSidebar('My Profile');
        
        // Refresh values on display card
        document.getElementById('profile-full-name').innerText = `${updated.firstName} ${updated.lastName}`;

    } catch (e) {
        Utils.showToast('Update Failed', e.message, 'danger');
    } finally {
        Utils.hideLoader();
    }
}

// Map events
window.previewAvatarUrl = previewAvatarUrl;
window.handleProfileSubmit = handleProfileSubmit;
