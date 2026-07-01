// js/admin.js
// ===== ОБЩИЕ ФУНКЦИИ ДЛЯ АДМИН-ПАНЕЛИ =====

function requireAdmin() {
    if (!isLoggedIn()) {
        window.location.href = '../auth.html';
        return false;
    }
    if (!isAdmin()) {
        alert('⛔ Доступ запрещён. Только для администраторов.');
        window.location.href = '../index.html';
        return false;
    }
    return true;
}

// Форматирование даты
function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

// Подтверждение действия
function confirmAction(message) {
    return confirm(message);
}

// Показ уведомления
function showNotification(message, type = 'info') {
    const colors = {
        success: '#00ffc8',
        error: '#ff4466',
        warning: '#ffcc00',
        info: '#00aaff'
    };
    
    const div = document.createElement('div');
    div.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: rgba(10, 10, 20, 0.95);
        border: 1px solid ${colors[type] || colors.info};
        border-radius: 12px;
        color: #ccddee;
        font-family: 'Courier New', monospace;
        font-size: 0.9rem;
        z-index: 99999;
        backdrop-filter: blur(8px);
        box-shadow: 0 0 40px rgba(0,0,0,0.5), 0 0 20px ${colors[type] || colors.info}22;
        max-width: 400px;
        animation: slideIn 0.3s ease;
    `;
    div.textContent = message;
    document.body.appendChild(div);
    
    setTimeout(() => {
        div.style.opacity = '0';
        div.style.transition = 'opacity 0.3s';
        setTimeout(() => div.remove(), 400);
    }, 3000);
}

// Добавляем стили для уведомлений
const style = document.createElement('style');
style.textContent = `
@keyframes slideIn {
    0% { opacity: 0; transform: translateX(40px); }
    100% { opacity: 1; transform: translateX(0); }
}
`;
document.head.appendChild(style);