const Auth = {
    async login(username, password) {
        Utils.showLoader();
        try {
            const data = await API.post('/api/auth/login', { username, password });
            
            // Save token and profile session
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({
                id: data.id,
                username: data.username,
                email: data.email,
                roles: data.roles
            }));

            Utils.showToast('Welcome back!', `Logged in successfully as ${data.username}`, 'success');
            
            // Redirect based on roles
            setTimeout(() => {
                Router.redirectToDashboard(data);
            }, 1000);
        } catch (error) {
            Utils.showToast('Login Failed', error.message, 'danger');
        } finally {
            Utils.hideLoader();
        }
    },

    async register(userData) {
        Utils.showLoader();
        try {
            await API.post('/api/auth/register', userData);
            Utils.showToast('Registration Successful!', 'Account created successfully. Please login.', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } catch (error) {
            Utils.showToast('Registration Failed', error.message, 'danger');
        } finally {
            Utils.hideLoader();
        }
    },

    logout() {
        Utils.showLoader();
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        Utils.showToast('Logged Out', 'Successfully cleared sessions.', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    },

    // Dynamic UI Injector for common areas
    async loadHeaderAndSidebar(activePageTitle) {
        // Theme initialization
        const isLightTheme = localStorage.getItem('theme') === 'light';
        if (isLightTheme) {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }

        const userStr = localStorage.getItem('user');
        if (!userStr) return;
        const user = JSON.parse(userStr);

        // Fetch complete profile details (avatar etc) from server
        let profile = user;
        try {
            profile = await API.get('/api/users/me');
        } catch (e) {
            console.error('Failed to sync profile', e);
        }

        const sidebarElement = document.getElementById('sidebar-inject');
        const headerElement = document.getElementById('header-inject');

        if (sidebarElement) {
            const isAdmin = user.roles.includes('ROLE_ADMIN');
            const isAgent = user.roles.includes('ROLE_AGENT');

            let menuItems = `
                <li class="sidebar-item ${activePageTitle === 'Dashboard' ? 'active' : ''}">
                    <a href="dashboard.html"><i class="fas fa-chart-line"></i><span>Dashboard</span></a>
                </li>
                <li class="sidebar-item ${activePageTitle === 'My Tickets' ? 'active' : ''}">
                    <a href="tickets.html"><i class="fas fa-ticket-alt"></i><span>My Tickets</span></a>
                </li>
                <li class="sidebar-item ${activePageTitle === 'Raise Ticket' ? 'active' : ''}">
                    <a href="create-ticket.html"><i class="fas fa-plus-circle"></i><span>Raise Ticket</span></a>
                </li>
            `;

            if (isAgent || isAdmin) {
                menuItems += `
                    <li class="sidebar-item ${activePageTitle === 'Agent Portal' ? 'active' : ''}">
                        <a href="agent.html"><i class="fas fa-user-shield"></i><span>Agent Portal</span></a>
                    </li>
                `;
            }

            if (isAdmin) {
                menuItems += `
                    <li class="sidebar-item ${activePageTitle === 'Admin Panel' ? 'active' : ''}">
                        <a href="admin.html"><i class="fas fa-cogs"></i><span>Admin Panel</span></a>
                    </li>
                `;
            }

            menuItems += `
                <li class="sidebar-item ${activePageTitle === 'My Profile' ? 'active' : ''}">
                    <a href="profile.html"><i class="fas fa-user-circle"></i><span>My Profile</span></a>
                </li>
                <li class="sidebar-item" style="margin-top: auto;">
                    <a href="#" id="logout-btn"><i class="fas fa-sign-out-alt"></i><span>Log Out</span></a>
                </li>
            `;

            sidebarElement.innerHTML = `
                <div class="sidebar-brand">
                    <i class="fas fa-seedling"></i>
                    <span>FlowerDesk</span>
                </div>
                <ul class="sidebar-menu">
                    ${menuItems}
                </ul>
                <div class="sidebar-footer">
                    <img class="user-avatar" src="${profile.avatarUrl || 'https://api.dicebear.com/7.x/bottts/svg?seed=flowerdesk'}" alt="Avatar">
                    <div class="user-info">
                        <span class="user-name">${profile.firstName ? `${profile.firstName} ${profile.lastName}` : profile.username}</span>
                        <span class="user-role">${isAdmin ? 'Administrator' : isAgent ? 'IT Agent' : 'User'}</span>
                    </div>
                </div>
            `;

            document.getElementById('logout-btn').addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        if (headerElement) {
            headerElement.innerHTML = `
                <div class="header-title">
                    <h1>${activePageTitle}</h1>
                </div>
                <div class="header-actions">
                    <div class="theme-toggle" id="theme-toggle-btn" style="cursor: pointer; color: var(--text-secondary); font-size: 1.25rem;" title="Toggle Light/Dark Mode">
                        <i class="fas ${isLightTheme ? 'fa-moon' : 'fa-sun'}"></i>
                    </div>
                    <div class="notification-bell" id="notification-bell-btn">
                        <i class="fas fa-bell"></i>
                        <span class="notification-badge" id="notification-count" style="display:none;">0</span>
                    </div>
                    <div style="font-size: 0.95rem; font-weight: 500;">
                        Hi, <span style="font-weight: 700; color: var(--primary);">${profile.firstName || profile.username}</span>
                    </div>
                </div>
            `;

            // Bootstrap Theme Toggle click listener
            const toggleBtn = document.getElementById('theme-toggle-btn');
            if (toggleBtn) {
                toggleBtn.addEventListener('click', () => {
                    const body = document.body;
                    const icon = toggleBtn.querySelector('i');
                    if (body.classList.contains('light-theme')) {
                        body.classList.remove('light-theme');
                        localStorage.setItem('theme', 'dark');
                        if (icon) icon.className = 'fas fa-sun';
                    } else {
                        body.classList.add('light-theme');
                        localStorage.setItem('theme', 'light');
                        if (icon) icon.className = 'fas fa-moon';
                    }
                });
            }

            // Bootstrap Notification Click Events
            document.getElementById('notification-bell-btn').addEventListener('click', () => {
                window.location.href = 'dashboard.html#notifications';
            });

            this.syncNotificationsCount();
        }
    },

    async syncNotificationsCount() {
        try {
            const notifications = await API.get('/api/notifications');
            const unreadCount = notifications.filter(n => !n.isRead).length;
            const badge = document.getElementById('notification-count');
            if (badge) {
                if (unreadCount > 0) {
                    badge.innerText = unreadCount;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            }
        } catch (e) {
            console.error('Failed to sync notifications count', e);
        }
    }
};

window.Auth = Auth;
