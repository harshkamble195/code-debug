/**
 * app.js - Global Web App Shell & Shared Interactions
 * Manages theme toggling, active roles, notification toasts, and keyboard shortcuts.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize UI Elements
    initTheme();
    initSidebarCollapser();
    initRoleSwitcher();
    initKeyboardShortcuts();
    initMobileNav();
});

// --- THEME MANAGEMENT ---
function initTheme() {
    const settings = window.Storage.getSettings();
    const body = document.body;
    const themeCheckbox = document.getElementById('theme-toggle-checkbox');

    if (settings.theme === 'dark') {
        body.classList.add('dark');
        if (themeCheckbox) themeCheckbox.checked = true;
    } else {
        body.classList.remove('dark');
        if (themeCheckbox) themeCheckbox.checked = false;
    }

    if (themeCheckbox) {
        themeCheckbox.addEventListener('change', () => {
            const isDark = themeCheckbox.checked;
            body.classList.toggle('dark', isDark);
            
            const currentSettings = window.Storage.getSettings();
            currentSettings.theme = isDark ? 'dark' : 'light';
            window.Storage.saveSettings(currentSettings);
            
            window.showToast(
                'Theme Updated', 
                `Switched to ${isDark ? 'Dark' : 'Light'} Mode`, 
                'info'
            );
        });
    }
}

// --- SIDEBAR COLLAPSE ---
function initSidebarCollapser() {
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.querySelector('.sidebar-toggle-btn');
    
    if (!sidebar || !toggleBtn) return;

    // Load state from session storage to persist across pages
    const isCollapsed = sessionStorage.getItem('sidebar_collapsed') === 'true';
    if (isCollapsed) {
        sidebar.classList.add('collapsed');
    }

    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        sessionStorage.setItem('sidebar_collapsed', sidebar.classList.contains('collapsed'));
        // Trigger resize event to resize any charts
        window.dispatchEvent(new Event('resize'));
    });
}

// --- PERSONA ROLE SWITCHER ---
function initRoleSwitcher() {
    const profileWidget = document.querySelector('.user-profile-widget');
    if (!profileWidget) return;

    // Create dropdown menu element dynamically
    const dropdownMenu = document.createElement('ul');
    dropdownMenu.className = 'role-dropdown-menu';
    
    const users = window.Storage.getUsers();
    const settings = window.Storage.getSettings();
    
    // Set current active user details in sidebar
    updateSidebarProfile(settings.currentUser);

    users.forEach(user => {
        const item = document.createElement('li');
        item.className = 'role-dropdown-item';
        item.innerHTML = `
            <span class="role-title">${user.name}</span>
            <span class="role-desc">${user.role}</span>
        `;
        
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            settings.currentUser = user.name;
            window.Storage.saveSettings(settings);
            
            updateSidebarProfile(user.name);
            dropdownMenu.classList.remove('active');
            
            window.showToast(
                'Persona Switched', 
                `Logged in as ${user.name} (${user.role})`, 
                'success'
            );
            
            // Reload page after a delay to update all UI data components for this persona
            setTimeout(() => {
                window.location.reload();
            }, 600);
        });
        
        dropdownMenu.appendChild(item);
    });

    profileWidget.appendChild(dropdownMenu);

    profileWidget.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdownMenu.classList.toggle('active');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        dropdownMenu.classList.remove('active');
    });
}

function updateSidebarProfile(userName) {
    const users = window.Storage.getUsers();
    const user = users.find(u => u.name === userName) || users[0];
    
    const avatarEl = document.querySelector('.user-profile-widget .avatar');
    const nameEl = document.querySelector('.user-profile-widget .user-name');
    const roleEl = document.querySelector('.user-profile-widget .user-role');

    if (avatarEl) {
        avatarEl.textContent = user.avatar;
        avatarEl.style.backgroundColor = getAvatarColor(user.avatar);
    }
    if (nameEl) nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = user.role;
}

function getAvatarColor(initials) {
    const colors = {
        'AM': '#0052cc', // Blue
        'JP': '#8b5cf6', // Purple
        'SC': '#36b37e', // Green
        'DM': '#ff7a00', // Orange
        'ER': '#ec4899'  // Pink
    };
    return colors[initials] || '#6b7280';
}

// --- MOBILE NAV SYSTEM ---
function initMobileNav() {
    const sidebar = document.querySelector('.sidebar');
    
    // Create floating header for mobile if it does not exist
    if (window.innerWidth <= 768 && !document.querySelector('.mobile-header-bar')) {
        const mobileHeader = document.createElement('div');
        mobileHeader.className = 'mobile-header-bar';
        mobileHeader.innerHTML = `
            <button class="mobile-menu-btn">
                <i class="fas fa-bars"></i>
            </button>
            <div class="logo">
                <img src="assets/logo.png" alt="BugBuster" style="width: 24px; height: 24px; border-radius: 4px; object-fit: cover;">
                <span>BugBuster</span>
            </div>
            <div class="theme-toggle-container">
                <label class="switch">
                    <input type="checkbox" id="mobile-theme-toggle">
                    <span class="slider"></span>
                </label>
            </div>
        `;
        document.body.prepend(mobileHeader);

        const menuBtn = mobileHeader.querySelector('.mobile-menu-btn');
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('mobile-open');
        });

        // Close sidebar on body click
        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('mobile-open') && !sidebar.contains(e.target)) {
                sidebar.classList.remove('mobile-open');
            }
        });

        // Mobile theme sync
        const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
        const settings = window.Storage.getSettings();
        if (mobileThemeToggle) {
            mobileThemeToggle.checked = settings.theme === 'dark';
            mobileThemeToggle.addEventListener('change', () => {
                const isDark = mobileThemeToggle.checked;
                document.body.classList.toggle('dark', isDark);
                settings.theme = isDark ? 'dark' : 'light';
                window.Storage.saveSettings(settings);
                
                // Sync desktop toggle checkbox if present
                const desktopToggle = document.getElementById('theme-toggle-checkbox');
                if (desktopToggle) desktopToggle.checked = isDark;

                window.showToast('Theme Updated', `Switched to ${isDark ? 'Dark' : 'Light'} Mode`, 'info');
            });
        }
    }
}

// --- KEYBOARD SHORTCUTS ENGINE ---
function initKeyboardShortcuts() {
    // Bind global keydown events
    document.addEventListener('keydown', (e) => {
        // Exclude shortcuts if user is typing in form controls
        const activeTag = document.activeElement.tagName.toLowerCase();
        if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
            if (e.key === 'Escape') {
                document.activeElement.blur();
            }
            return;
        }

        const key = e.key.toLowerCase();

        switch (key) {
            case 'c':
                // Open Create Bug Modal if function exists
                if (typeof window.openCreateBugModal === 'function') {
                    e.preventDefault();
                    window.openCreateBugModal();
                } else {
                    // Redirect to bugs page and pass a query param to open modal automatically
                    window.location.href = 'bugs.html?action=create';
                }
                break;
            case '/':
                // Focus search bar
                const searchInput = document.getElementById('global-search-input') || document.getElementById('search-filter-input');
                if (searchInput) {
                    e.preventDefault();
                    searchInput.focus();
                }
                break;
            case 'd':
                window.location.href = 'dashboard.html';
                break;
            case 'b':
                window.location.href = 'bugs.html';
                break;
            case 'a':
                window.location.href = 'analytics.html';
                break;
            case '?':
                e.preventDefault();
                showShortcutsModal();
                break;
            case 'escape':
                // Close modals
                closeAllModalsAndDrawers();
                break;
        }
    });
}

function closeAllModalsAndDrawers() {
    // Close Modals
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(m => m.classList.remove('active'));
    
    // Close Detail Drawer
    const drawer = document.querySelector('.details-drawer');
    const drawerOverlay = document.querySelector('.details-drawer-overlay');
    if (drawer) drawer.classList.remove('active');
    if (drawerOverlay) drawerOverlay.classList.remove('active');
}

function showShortcutsModal() {
    let modal = document.getElementById('keyboard-shortcuts-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'keyboard-shortcuts-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content modal-confirm">
                <div class="modal-header">
                    <h3 class="modal-title"><i class="fas fa-keyboard"></i> Keyboard Shortcuts</h3>
                    <button class="modal-close-btn" onclick="this.closest('.modal-overlay').classList.remove('active')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="shortcuts-legend">
                        <div class="shortcut-item">
                            <span>Open Create Bug Modal</span>
                            <kbd class="shortcut-key">C</kbd>
                        </div>
                        <div class="shortcut-item">
                            <span>Focus Search Input</span>
                            <kbd class="shortcut-key">/</kbd>
                        </div>
                        <div class="shortcut-item">
                            <span>Go to Dashboard</span>
                            <kbd class="shortcut-key">D</kbd>
                        </div>
                        <div class="shortcut-item">
                            <span>Go to Bug Board</span>
                            <kbd class="shortcut-key">B</kbd>
                        </div>
                        <div class="shortcut-item">
                            <span>Go to Analytics</span>
                            <kbd class="shortcut-key">A</kbd>
                        </div>
                        <div class="shortcut-item">
                            <span>Close active modal / drawer</span>
                            <kbd class="shortcut-key">ESC</kbd>
                        </div>
                        <div class="shortcut-item">
                            <span>Show shortcuts legend</span>
                            <kbd class="shortcut-key">?</kbd>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.closest('.modal-overlay').classList.remove('active')">Got it!</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    modal.classList.add('active');
}

// --- GLOBAL TOAST NOTIFICATION SYSTEM ---
window.showToast = function(title, message, type = 'info') {
    let container = document.getElementById('toast-notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-notification-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    if (type === 'warning') iconClass = 'fa-exclamation-triangle';
    if (type === 'error') iconClass = 'fa-exclamation-circle';

    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${iconClass}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;

    // Hook close button
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        removeToast(toast);
    });

    container.appendChild(toast);

    // Auto remove toast after 3.5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            removeToast(toast);
        }
    }, 3500);
};

function removeToast(toast) {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px) scale(0.95)';
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 200);
}
