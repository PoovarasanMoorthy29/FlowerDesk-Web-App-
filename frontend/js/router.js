const Router = {
    // Route Safeguards & Guards
    checkAuth() {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        
        const path = window.location.pathname;
        const page = path.substring(path.lastIndexOf('/') + 1);

        const publicPages = ['index.html', 'login.html', 'register.html', ''];
        const isPublicPage = publicPages.includes(page);

        // 1. Force Redirect unauthenticated users
        if (!token && !isPublicPage) {
            window.location.href = 'login.html';
            return;
        }

        // 2. Prevent logged in users from visiting Login/Register
        if (token && (page === 'login.html' || page === 'register.html')) {
            this.redirectToDashboard(user);
            return;
        }

        // 3. Admin Area Guard
        if (page === 'admin.html') {
            if (!user || !user.roles.includes('ROLE_ADMIN')) {
                alert('Access Denied: Admins Only!');
                this.redirectToDashboard(user);
                return;
            }
        }

        // 4. Agent Area Guard
        if (page === 'agent.html') {
            if (!user || (!user.roles.includes('ROLE_AGENT') && !user.roles.includes('ROLE_ADMIN'))) {
                alert('Access Denied: Agents Only!');
                this.redirectToDashboard(user);
                return;
            }
        }
    },

    redirectToDashboard(user) {
        if (!user) {
            window.location.href = 'login.html';
            return;
        }
        if (user.roles.includes('ROLE_ADMIN')) {
            window.location.href = 'admin.html';
        } else if (user.roles.includes('ROLE_AGENT')) {
            window.location.href = 'agent.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    }
};

// Auto bootstrapper for guards
document.addEventListener('DOMContentLoaded', () => {
    Router.checkAuth();
});

window.Router = Router;
