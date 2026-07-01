// js/common.js
function updateNavStatus() {
    const container = document.getElementById('navUserStatus');
    if (!container) return;
    const user = getCurrentUser();
    if (user) {
        const roleIcon = user.role === 'admin' ? '👑' : '👤';
        const adminLink = user.role === 'admin' 
            ? `<a href="/pages/admin/admin.html" class="nav-link" style="color:#ffcc00;">[АДМИН]</a>` 
            : '';
        container.innerHTML = `
            <span class="nav-status">
                <span class="status-dot"></span>
                <span class="username">${user.username}</span>
                <span class="role-badge ${user.role === 'admin' ? 'admin' : ''}">${roleIcon} ${user.role.toUpperCase()}</span>
                ${adminLink}
                <a href="javascript:void(0)" onclick="logoutUser()" class="logout-link">[выход]</a>
            </span>
        `;
    } else {
        container.innerHTML = `<a href="/pages/auth.html" class="nav-link" style="color:#00ffc8;">[ВХОД]</a>`;
    }
}

function logoutUser() {
    logout();
    updateNavStatus();
    window.location.reload();
}

function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = '/pages/auth.html';
    }
}

function requireAdmin() {
    if (!isAdmin()) {
        alert('Доступ запрещён');
        window.location.href = '/pages/forum/forum.html';
    }
}

document.addEventListener('DOMContentLoaded', updateNavStatus);