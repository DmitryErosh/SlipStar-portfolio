// js/admin-ui.js
// ===== UI ДЛЯ АДМИНА НА ГЛАВНОЙ СТРАНИЦЕ =====

// ---- УВЕДОМЛЕНИЯ ----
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

// ---- КАСТОМНОЕ МОДАЛЬНОЕ ОКНО ПОДТВЕРЖДЕНИЯ ----
function showConfirmModal(message, onConfirm) {
    // Удаляем старую модалку, если есть
    const oldModal = document.getElementById('customConfirmModal');
    if (oldModal) oldModal.remove();

    // Создаём overlay
    const overlay = document.createElement('div');
    overlay.id = 'customConfirmModal';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(6px);
        z-index: 10001;
        display: flex;
        justify-content: center;
        align-items: center;
        animation: fadeIn 0.25s ease;
    `;

    // Создаём модальный блок
    const modalBox = document.createElement('div');
    modalBox.style.cssText = `
        background: linear-gradient(145deg, #1a1a2e, #0f0f1a);
        border: 1px solid rgba(0, 255, 200, 0.15);
        border-radius: 24px;
        max-width: 480px;
        width: 90%;
        padding: 32px 28px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(0, 255, 200, 0.05);
        text-align: center;
    `;

    // Заголовок
    const title = document.createElement('h3');
    title.textContent = '⚠️ Подтверждение удаления';
    title.style.cssText = `
        color: #ff4466;
        font-size: 1.6rem;
        font-family: 'Orbitron', 'Courier New', monospace;
        margin-bottom: 12px;
        text-shadow: 0 0 30px rgba(255, 68, 102, 0.2);
    `;

    // Текст сообщения
    const msg = document.createElement('p');
    msg.textContent = message;
    msg.style.cssText = `
        color: #ccddee;
        font-size: 1.05rem;
        line-height: 1.6;
        margin-bottom: 24px;
        font-family: 'Segoe UI', sans-serif;
    `;

    // Контейнер для кнопок
    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = `
        display: flex;
        gap: 16px;
        justify-content: center;
        flex-wrap: wrap;
    `;

    // Кнопка "Да, удалить" (красная)
    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = '🗑️ Да, удалить';
    confirmBtn.style.cssText = `
        padding: 12px 32px;
        background: linear-gradient(135deg, #ff4466, #cc0022);
        color: #fff;
        border: none;
        border-radius: 30px;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.3s;
        font-family: 'Segoe UI', 'Courier New', monospace;
        letter-spacing: 0.5px;
        box-shadow: 0 0 20px rgba(255, 68, 102, 0.2);
        flex: 1;
        min-width: 120px;
    `;
    confirmBtn.onmouseover = () => {
        confirmBtn.style.transform = 'scale(1.05)';
        confirmBtn.style.boxShadow = '0 0 40px rgba(255, 68, 102, 0.4)';
    };
    confirmBtn.onmouseout = () => {
        confirmBtn.style.transform = 'scale(1)';
        confirmBtn.style.boxShadow = '0 0 20px rgba(255, 68, 102, 0.2)';
    };
    confirmBtn.onclick = () => {
        overlay.remove();
        if (typeof onConfirm === 'function') onConfirm();
    };

    // Кнопка "Отмена" (зелёная)
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '✅ Отмена';
    cancelBtn.style.cssText = `
        padding: 12px 32px;
        background: linear-gradient(135deg, #00ffc8, #00aa88);
        color: #0a0a0f;
        border: none;
        border-radius: 30px;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.3s;
        font-family: 'Segoe UI', 'Courier New', monospace;
        letter-spacing: 0.5px;
        box-shadow: 0 0 20px rgba(0, 255, 200, 0.2);
        flex: 1;
        min-width: 120px;
    `;
    cancelBtn.onmouseover = () => {
        cancelBtn.style.transform = 'scale(1.05)';
        cancelBtn.style.boxShadow = '0 0 40px rgba(0, 255, 200, 0.4)';
    };
    cancelBtn.onmouseout = () => {
        cancelBtn.style.transform = 'scale(1)';
        cancelBtn.style.boxShadow = '0 0 20px rgba(0, 255, 200, 0.2)';
    };
    cancelBtn.onclick = () => {
        overlay.remove();
    };

    btnContainer.appendChild(confirmBtn);
    btnContainer.appendChild(cancelBtn);

    modalBox.appendChild(title);
    modalBox.appendChild(msg);
    modalBox.appendChild(btnContainer);
    overlay.appendChild(modalBox);
    document.body.appendChild(overlay);

    // Закрытие по Escape
    const keyHandler = (e) => {
        if (e.key === 'Escape') {
            overlay.remove();
            document.removeEventListener('keydown', keyHandler);
        }
    };
    document.addEventListener('keydown', keyHandler);

    // Закрытие по клику вне модалки
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.remove();
            document.removeEventListener('keydown', keyHandler);
        }
    });
}

// ---- МОДАЛЬНЫЕ ОКНА ДЛЯ ДОБАВЛЕНИЯ/РЕДАКТИРОВАНИЯ ----
function openProjectModal(projectId) {
    const modal = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const title = document.getElementById('projectModalTitle');
    const idField = document.getElementById('editProjectId');
    const projects = getProjects();

    if (projectId) {
        const project = projects.find(p => p.id === projectId);
        if (!project) return;
        title.textContent = '✏️ Редактировать проект';
        idField.value = project.id;
        document.getElementById('pTitle').value = project.title || '';
        document.getElementById('pIcon').value = project.icon || '';
        document.getElementById('pDesc').value = project.desc || '';
        document.getElementById('pFullDesc').value = project.fullDesc || '';
        document.getElementById('pStatus').value = project.status || 'wip';
        document.getElementById('pCategory').value = project.category || 'web';
        document.getElementById('pTags').value = (project.tags || []).join(', ');
        document.getElementById('pLink').value = project.link || '';
    } else {
        title.textContent = '➕ Добавить проект';
        idField.value = '';
        form.reset();
    }

    modal.classList.add('active');
}

function closeProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
}

function openBlogModal(postId) {
    const modal = document.getElementById('blogModal');
    const form = document.getElementById('blogForm');
    const title = document.getElementById('blogModalTitle');
    const idField = document.getElementById('editBlogId');
    const posts = getBlogPosts();

    if (postId) {
        const post = posts.find(p => p.id === postId);
        if (!post) return;
        title.textContent = '✏️ Редактировать запись';
        idField.value = post.id;
        document.getElementById('bTitle').value = post.title || '';
        document.getElementById('bDesc').value = post.desc || '';
        document.getElementById('bTags').value = (post.tags || []).join(', ');
        document.getElementById('bLink').value = post.link || '';
    } else {
        title.textContent = '➕ Добавить запись';
        idField.value = '';
        form.reset();
    }

    modal.classList.add('active');
}

function closeBlogModal() {
    document.getElementById('blogModal').classList.remove('active');
}

// ---- ОБРАБОТЧИКИ МОДАЛОК (перенесены из admin-ui.js, без изменений) ----
document.addEventListener('DOMContentLoaded', function() {
    // Проекты
    document.getElementById('projectForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const id = document.getElementById('editProjectId').value;
        const data = {
            title: document.getElementById('pTitle').value.trim(),
            icon: document.getElementById('pIcon').value.trim() || '📄',
            desc: document.getElementById('pDesc').value.trim(),
            fullDesc: document.getElementById('pFullDesc').value.trim(),
            status: document.getElementById('pStatus').value,
            category: document.getElementById('pCategory').value,
            tags: document.getElementById('pTags').value.split(',').map(s => s.trim()).filter(Boolean),
            link: document.getElementById('pLink').value.trim() || '#'
        };

        if (!data.title || !data.desc) {
            showNotification('⚠️ Заполните название и краткое описание', 'error');
            return;
        }

        if (id) {
            const updated = updateProject(parseInt(id), data);
            if (updated) {
                const statusText = data.status === 'done' ? 'Готово' : data.status === 'wip' ? 'В разработке' : 'Идея';
                const categoryMap = { games: '🎮 Игры', ai: '🧠 AI', tools: '🛠️ Инструменты', web: '🌐 Веб' };
                updated.statusText = statusText;
                updated.categoryLabel = categoryMap[data.category] || data.category;
                saveProjects(getProjects());
            }
            showNotification('✅ Проект обновлён!', 'success');
        } else {
            const statusText = data.status === 'done' ? 'Готово' : data.status === 'wip' ? 'В разработке' : 'Идея';
            const categoryMap = { games: '🎮 Игры', ai: '🧠 AI', tools: '🛠️ Инструменты', web: '🌐 Веб' };
            const newProject = {
                ...data,
                statusText: statusText,
                categoryLabel: categoryMap[data.category] || data.category,
                date: new Date().getFullYear().toString()
            };
            addProject(newProject);
            showNotification('✅ Проект добавлен!', 'success');
        }

        closeProjectModal();
        if (typeof renderProjects === 'function') renderProjects();
        if (typeof updateStats === 'function') updateStats();
    });

    // Блоги
    document.getElementById('blogForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const id = document.getElementById('editBlogId').value;
        const data = {
            title: document.getElementById('bTitle').value.trim(),
            desc: document.getElementById('bDesc').value.trim(),
            tags: document.getElementById('bTags').value.split(',').map(s => s.trim()).filter(Boolean),
            link: document.getElementById('bLink').value.trim()
        };

        if (!data.title || !data.desc || !data.link) {
            showNotification('⚠️ Заполните все обязательные поля', 'error');
            return;
        }

        if (id) {
    updateBlogPost(parseInt(id), data);
    showNotification('✅ Запись обновлена!', 'success');
} else {
    addBlogPost(data);
    showNotification('✅ Запись добавлена!', 'success');
}

        closeBlogModal();
        if (typeof renderBlog === 'function') renderBlog();
    });

    // Закрытие модалок по клику вне
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    // Закрытие по Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
});