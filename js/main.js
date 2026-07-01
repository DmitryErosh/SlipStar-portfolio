// js/main.js
// ===== ОСНОВНАЯ ЛОГИКА ГЛАВНОЙ СТРАНИЦЫ =====

// ---- PARTICLE BACKGROUND (усиленный + реакция на мышь) ----
(function() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 150 };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1.5;
            this.speedX = (Math.random() - 0.5) * 0.6;
            this.speedY = (Math.random() - 0.5) * 0.6;
            this.opacity = Math.random() * 0.5 + 0.3;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (mouse.x !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < mouse.radius && dist > 0) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    const pushX = Math.cos(angle) * force * 3;
                    const pushY = Math.sin(angle) * force * 3;
                    this.x += pushX;
                    this.y += pushY;
                }
            }
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 255, 200, ${this.opacity})`;
            ctx.shadowColor = '#00ffc8';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    function initParticles() {
        particles = [];
        const count = Math.min(Math.floor(canvas.width * canvas.height / 12000), 100);
        for (let i = 0; i < count; i++) particles.push(new Particle());
    }

    function connectParticles() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 180) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 255, 200, ${0.12 * (1 - dist / 180)})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        connectParticles();
        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();
    window.addEventListener('resize', () => { resize(); initParticles(); });
})();

// ---- ТОГГЛ ЭФФЕКТОВ ----
let effectsEnabled = true;
document.getElementById('effectsToggle').addEventListener('click', function() {
    effectsEnabled = !effectsEnabled;
    this.textContent = effectsEnabled ? '◈ ЭФФЕКТЫ' : '◈ ЭФФЕКТЫ OFF';
    document.body.style.setProperty('--scanline-opacity', effectsEnabled ? '0.03' : '0');
    document.getElementById('particles-canvas').style.display = effectsEnabled ? 'block' : 'none';
    document.querySelectorAll('.glitch').forEach(el => {
        el.style.animation = effectsEnabled ? '' : 'none';
    });
});

// ---- PROGRESS BAR ----
const progressFill = document.getElementById('progressFill');
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressFill.style.width = `${Math.min(progress, 100)}%`;
});

// ---- BACK TO TOP ----
const backToTopBtn = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('visible', window.scrollY > 500);
});
backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---- АКТИВНАЯ НАВИГАЦИЯ ----
const navLinks = document.querySelectorAll('.nav-link[data-target]');
const sections = {
    projects: document.getElementById('projects'),
    stats: document.getElementById('stats'),
    blog: document.getElementById('blog')
};

window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 120;
    let current = 'projects';
    for (const [key, section] of Object.entries(sections)) {
        if (section && section.offsetTop <= scrollPos) {
            current = key;
        }
    }
    navLinks.forEach(link => {
        const isActive = link.dataset.target === current;
        link.classList.toggle('active', isActive);
    });
});

// ---- DARK WEB SIMULATOR ----
const darkWebToggle = document.getElementById('darkWebToggle');
const darkWebTerminal = document.getElementById('darkWebTerminal');
const terminalInput = document.getElementById('terminalInput');
const terminalBody = document.getElementById('terminalBody');
const terminalClose = document.getElementById('terminalClose');

darkWebToggle.addEventListener('click', () => {
    darkWebTerminal.classList.toggle('active');
    if (darkWebTerminal.classList.contains('active')) {
        terminalInput.focus();
        addTerminalLine('> Добро пожаловать в Dark Web Simulator');
        addTerminalLine('> Введите "help" для списка команд');
    }
});

terminalClose.addEventListener('click', () => {
    darkWebTerminal.classList.remove('active');
});

function addTerminalLine(text) {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    line.textContent = text;
    terminalBody.insertBefore(line, document.getElementById('terminalPrompt'));
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const cmd = terminalInput.value.trim();
        terminalInput.value = '';
        addTerminalLine(`> ${cmd}`);
        handleTerminalCommand(cmd);
    }
});

function handleTerminalCommand(cmd) {
    const lower = cmd.toLowerCase();
    if (lower === 'help') {
        addTerminalLine('Доступные команды:');
        addTerminalLine('  projects  — список проектов');
        addTerminalLine('  stats     — статистика');
        addTerminalLine('  about     — об авторе');
        addTerminalLine('  contact   — контакты');
        addTerminalLine('  clear     — очистить терминал');
        addTerminalLine('  exit      — закрыть терминал');
    } else if (lower === 'projects') {
        const projects = getProjects();
        addTerminalLine('📁 Проекты:');
        projects.forEach(p => addTerminalLine(`  - ${p.title} (${p.status})`));
    } else if (lower === 'stats') {
        const stats = getStats();
        addTerminalLine(`📊 Статистика:`);
        addTerminalLine(`  Всего проектов: ${stats.totalProjects}`);
        addTerminalLine(`  Завершено: ${stats.doneProjects}`);
        addTerminalLine(`  В работе: ${stats.wipProjects}`);
        addTerminalLine(`  Идеи: ${stats.ideaProjects}`);
    } else if (lower === 'about') {
        addTerminalLine('🧑‍💻 Slip_Star — разработчик, киберпанк-энтузиаст');
        addTerminalLine('  Создаю проекты на стыке кода, дизайна и технологий.');
    } else if (lower === 'contact') {
        addTerminalLine('📡 Контакты:');
        addTerminalLine('  GitHub: https://github.com/DmitryErosh');
        addTerminalLine('  Telegram: @di_ero');
        addTerminalLine('  Email: di_ero@example.com');
    } else if (lower === 'clear') {
        const prompt = document.getElementById('terminalPrompt');
        terminalBody.innerHTML = '';
        terminalBody.appendChild(prompt);
    } else if (lower === 'exit') {
        darkWebTerminal.classList.remove('active');
    } else {
        addTerminalLine(`❌ Неизвестная команда: ${cmd}. Введите "help" для списка.`);
    }
}

// ---- МИНИ-ИГРА ----
const gameMiniToggle = document.getElementById('gameMiniToggle');
const gameMiniContainer = document.getElementById('gameMiniContainer');
const gameMiniClose = document.getElementById('gameMiniClose');
const gameMiniCanvas = document.getElementById('gameMiniCanvas');
const gameMiniCtx = gameMiniCanvas.getContext('2d');
const gameMiniScore = document.getElementById('gameMiniScore');
const gameMiniRestart = document.getElementById('gameMiniRestart');

let miniGame = {
    player: { x: 180, y: 260, w: 30, h: 20 },
    obstacles: [],
    score: 0,
    gameOver: false,
    running: false,
    animId: null,
    speed: 3,
    spawnRate: 40,
    frameCount: 0
};

gameMiniToggle.addEventListener('click', () => {
    gameMiniContainer.classList.toggle('active');
    if (gameMiniContainer.classList.contains('active')) {
        startMiniGame();
    } else {
        stopMiniGame();
    }
});

gameMiniClose.addEventListener('click', () => {
    gameMiniContainer.classList.remove('active');
    stopMiniGame();
});

gameMiniRestart.addEventListener('click', () => {
    resetMiniGame();
    startMiniGame();
});

function resetMiniGame() {
    miniGame.player.x = 180;
    miniGame.obstacles = [];
    miniGame.score = 0;
    miniGame.gameOver = false;
    miniGame.frameCount = 0;
    miniGame.speed = 3;
    gameMiniScore.textContent = '0';
    miniGame.running = true;
}

function startMiniGame() {
    if (miniGame.running) return;
    resetMiniGame();
    miniGame.running = true;
    gameLoopMini();
}

function stopMiniGame() {
    miniGame.running = false;
    if (miniGame.animId) {
        cancelAnimationFrame(miniGame.animId);
        miniGame.animId = null;
    }
}

function gameLoopMini() {
    if (!miniGame.running) return;
    updateMiniGame();
    drawMiniGame();
    miniGame.animId = requestAnimationFrame(gameLoopMini);
}

function updateMiniGame() {
    if (miniGame.gameOver) return;

    miniGame.frameCount++;
    if (miniGame.frameCount % miniGame.spawnRate === 0) {
        const width = Math.random() * 20 + 10;
        const height = Math.random() * 20 + 10;
        miniGame.obstacles.push({
            x: Math.random() * (400 - width),
            y: -height,
            w: width,
            h: height,
            speed: miniGame.speed + Math.random() * 1.5
        });
    }

    for (let i = miniGame.obstacles.length - 1; i >= 0; i--) {
        const obs = miniGame.obstacles[i];
        obs.y += obs.speed;
        if (obs.y > 300) {
            miniGame.obstacles.splice(i, 1);
            miniGame.score++;
            gameMiniScore.textContent = miniGame.score;
            if (miniGame.score % 10 === 0) {
                miniGame.speed += 0.3;
            }
        }
    }

    const p = miniGame.player;
    for (const obs of miniGame.obstacles) {
        if (p.x < obs.x + obs.w &&
            p.x + p.w > obs.x &&
            p.y < obs.y + obs.h &&
            p.y + p.h > obs.y) {
            miniGame.gameOver = true;
            miniGame.running = false;
            break;
        }
    }

    if (keysPressed['ArrowLeft'] || keysPressed['a']) {
        miniGame.player.x = Math.max(0, miniGame.player.x - 6);
    }
    if (keysPressed['ArrowRight'] || keysPressed['d']) {
        miniGame.player.x = Math.min(370, miniGame.player.x + 6);
    }
}

function drawMiniGame() {
    const ctx = gameMiniCtx;
    const cw = gameMiniCanvas.width;
    const ch = gameMiniCanvas.height;
    ctx.clearRect(0, 0, cw, ch);

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, cw, ch);

    ctx.strokeStyle = 'rgba(0, 255, 200, 0.04)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < cw; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, ch);
        ctx.stroke();
    }
    for (let i = 0; i < ch; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(cw, i);
        ctx.stroke();
    }

    for (const obs of miniGame.obstacles) {
        ctx.shadowColor = '#ff00c8';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#ff00c8';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.shadowBlur = 0;
    }

    ctx.shadowColor = '#00ffc8';
    ctx.shadowBlur = 25;
    ctx.fillStyle = '#00ffc8';
    const p = miniGame.player;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.shadowBlur = 0;

    if (miniGame.gameOver) {
        ctx.font = 'bold 24px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#ff00c8';
        ctx.shadowBlur = 30;
        ctx.fillStyle = '#ff00c8';
        ctx.fillText('GAME OVER', cw/2, ch/2 - 10);
        ctx.shadowBlur = 0;
    }
}

const keysPressed = {};
document.addEventListener('keydown', (e) => {
    keysPressed[e.key] = true;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
    }
});
document.addEventListener('keyup', (e) => {
    keysPressed[e.key] = false;
});

// ---- СТАТИСТИКА ----
function updateStats() {
    const projects = getProjects();
    const stats = [
        { id: 'projectCount', target: projects.length },
        { id: 'doneCount', target: projects.filter(p => p.status === 'done').length },
        { id: 'wipCount', target: projects.filter(p => p.status === 'wip').length },
        { id: 'ideaCount', target: projects.filter(p => p.status === 'idea').length }
    ];

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                stats.forEach(stat => {
                    animateNumber(stat.id, stat.target);
                });
            }
        });
    }, { threshold: 0.3 });

    const statsSection = document.getElementById('stats');
    if (statsSection) observer.observe(statsSection);
}

function animateNumber(elementId, target) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const current = parseInt(el.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(current + (target - current) * eased);
        el.textContent = value;
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target;
    }
    requestAnimationFrame(update);
}

// ---- ЛАЙКИ ----
function likeProject(id) {
    if (!isLoggedIn()) {
        alert('⚠️ Чтобы поставить лайк, войдите в систему.');
        return;
    }
    const result = toggleProjectLike(id);
    if (result) {
        document.getElementById(`likes-${id}`).textContent = result.likes;
        const btn = document.querySelector(`#likes-${id}`).parentElement;
        btn.style.color = result.liked ? '#ff4466' : '#667788';
    }
}

function likeBlog(id) {
    if (!isLoggedIn()) {
        alert('⚠️ Чтобы поставить лайк, войдите в систему.');
        return;
    }
    const result = toggleBlogLike(id);
    if (result) {
        document.getElementById(`blog-likes-${id}`).textContent = result.likes;
        const btn = document.querySelector(`#blog-likes-${id}`).parentElement;
        btn.style.color = result.liked ? '#ff4466' : '#667788';
    }
}

// ---- КОММЕНТАРИИ ----
function renderComments(postId, container) {
    const comments = getBlogComments(postId);
    const user = getCurrentUser();

    let html = `<div class="comments-section">`;
    
    if (comments.length === 0) {
        html += `<p class="no-comments">Нет комментариев. Будьте первым!</p>`;
    } else {
        const showComments = comments.slice(-5).reverse();
        html += `<div class="comments-list">`;
        showComments.forEach(c => {
            const isAuthor = user && (user.username === c.author || user.role === 'admin');
            html += `
                <div class="comment-item">
                    <span class="comment-author">${c.author}</span>
                    <span class="comment-text">${c.text}</span>
                    <div class="comment-meta">
                        <span class="comment-date">${new Date(c.date).toLocaleString()}</span>
                        ${isAuthor ? `<button onclick="deleteComment(${postId}, ${c.id})" class="comment-delete">🗑️</button>` : ''}
                    </div>
                </div>
            `;
        });
        html += `</div>`;
    }

    if (user) {
        html += `
            <form class="comment-form" data-postid="${postId}">
                <textarea placeholder="Написать комментарий..." rows="1"></textarea>
                <button type="submit">➤</button>
            </form>
        `;
    } else {
        html += `<p class="login-to-comment"><a href="/pages/auth.html">Войдите</a>, чтобы оставить комментарий.</p>`;
    }

    html += `</div>`;
    container.innerHTML = html;

    const form = container.querySelector('.comment-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const textarea = this.querySelector('textarea');
            const text = textarea.value.trim();
            if (!text) return;
            const postId = parseInt(this.dataset.postid);
            const user = getCurrentUser();
            if (!user) {
                alert('Войдите, чтобы комментировать.');
                return;
            }
            addBlogComment(postId, user.username, text);
            textarea.value = '';
            const parent = this.closest('.blog-card');
            const commentsContainer = parent.querySelector('.comments-container');
            renderComments(postId, commentsContainer);
        });
    }
}

window.deleteComment = function(postId, commentId) {
    if (!confirm('Удалить комментарий?')) return;
    deleteBlogComment(postId, commentId);
    const parent = document.querySelector(`.blog-card[data-postid="${postId}"]`);
    if (parent) {
        const commentsContainer = parent.querySelector('.comments-container');
        renderComments(postId, commentsContainer);
    }
};

// ---- ЭФФЕКТ ПОЯВЛЕНИЯ (SCROLL REVEAL) ----
function initScrollReveal() {
    const elements = document.querySelectorAll('.project-card:not(.visible), .blog-card:not(.visible)');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.25,
        rootMargin: '0px 0px -20px 0px'
    });

    elements.forEach(el => observer.observe(el));
}

// ---- РЕНДЕР ПРОЕКТОВ ----
function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    grid.innerHTML = '';
    const projects = getProjects();
    const isAdmin = window.isAdmin?.() || false;

    projects.forEach((project, index) => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.dataset.id = project.id;
        card.setAttribute('role', 'listitem');
        card.setAttribute('tabindex', '0');

        const delay = index * 70;
        card.style.transitionDelay = `${delay}ms`;

        const statusClass = project.status === 'done' ? 'done' : 
                           project.status === 'wip' ? 'wip' : 'idea';

        let adminActions = '';
        if (isAdmin) {
            adminActions = `
                <div class="admin-actions" style="display:flex; gap:6px; margin-top:5px;">
                    <button onclick="openProjectModal(${project.id})" class="edit-btn" style="background:none; border:none; color:#00ffc8; cursor:pointer; font-size:0.8rem;">✏️</button>
                    <button onclick="window.deleteProject(${project.id})" class="delete-btn" style="background:none; border:none; color:#ff4466; cursor:pointer; font-size:0.8rem;">🗑️</button>
                </div>
            `;
        }

        const likedProjects = getLikedProjects();
        const isLiked = likedProjects.includes(project.id);

        card.innerHTML = `
            <div class="card-header">
                <span class="project-icon" aria-hidden="true">${project.icon}</span>
                <span class="project-status ${statusClass}">${project.statusText}</span>
                ${adminActions}
            </div>
            <h3>${project.title}</h3>
            <div class="project-tags">
                ${project.tags.map(tag => `<span class="tag" role="listitem">#${tag}</span>`).join('')}
            </div>
            <p>${project.desc}</p>
            <div class="card-footer">
                <span class="project-date">📅 ${project.date}</span>
                <button onclick="event.stopPropagation(); likeProject(${project.id})" 
                        style="background:none; border:none; color: ${isLiked ? '#ff4466' : '#667788'}; cursor:pointer; font-size:1.2rem;">
                    ❤️ <span id="likes-${project.id}">${project.likes || 0}</span>
                </button>
                <span style="color:#445566; font-size:0.7rem;">click → детали</span>
            </div>
        `;

        card.addEventListener('click', () => openModal(project.id));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(project.id);
            }
        });

        grid.appendChild(card);
    });

    filterProjects();
    initScrollReveal();
}

// ---- РЕНДЕР БЛОГОВ ----
function renderBlog() {
    const grid = document.getElementById('blogGrid');
    grid.innerHTML = '';
    const posts = getBlogPosts();
    const isAdmin = window.isAdmin?.() || false;

    posts.forEach((post, index) => {
        const card = document.createElement('div');
        card.className = 'blog-card';
        card.dataset.postid = post.id;

        const delay = index * 70;
        card.style.transitionDelay = `${delay}ms`;

        let adminActions = '';
        if (isAdmin) {
            adminActions = `
                <div style="margin-top:10px; display:flex; gap:8px;">
                    <button onclick="openBlogModal(${post.id})" style="background:none; border:none; color:#00ffc8; cursor:pointer; font-size:0.8rem;">✏️</button>
                    <button onclick="window.deleteBlogPost(${post.id})" style="background:none; border:none; color:#ff4466; cursor:pointer; font-size:0.8rem;">🗑️</button>
                </div>
            `;
        }

        const likedBlogs = getLikedBlogs();
        const isLikedBlog = likedBlogs.includes(post.id);

        card.innerHTML = `
    <div class="blog-card-header">
        <span class="blog-date">${post.date}</span>
        ${post.updatedAt ? `<span class="blog-updated" style="color:#667788; font-size:0.6rem; margin-left:6px;">(ред. ${new Date(post.updatedAt).toLocaleDateString()})</span>` : ''}
        <button onclick="event.stopPropagation(); likeBlog(${post.id})" 
                style="background:none; border:none; color: ${isLikedBlog ? '#ff4466' : '#667788'}; cursor:pointer; font-size:1rem;">
            ❤️ <span id="blog-likes-${post.id}">${post.likes || 0}</span>
        </button>
        <div class="blog-tags">
            ${post.tags.map(tag => `<span>#${tag}</span>`).join('')}
        </div>
    </div>
    <h3>${post.title}</h3>
    <p>${post.desc}</p>
    <a href="${post.link}" class="blog-link">Читать →</a>
    ${adminActions}
    <div class="comments-container"></div>
`;

        grid.appendChild(card);

        const commentsContainer = card.querySelector('.comments-container');
        renderComments(post.id, commentsContainer);
    });

    initScrollReveal();
}

// ---- ФИЛЬТРАЦИЯ ----
let currentFilter = 'all';
let currentCategory = 'all';
let searchQuery = '';

function filterProjects() {
    const cards = document.querySelectorAll('.project-card');
    let visibleCount = 0;

    cards.forEach(card => {
        const projectId = parseInt(card.dataset.id);
        const projects = getProjects();
        const project = projects.find(p => p.id === projectId);
        if (!project) return;

        const matchesStatus = currentFilter === 'all' || project.status === currentFilter;
        const matchesCategory = currentCategory === 'all' || project.category === currentCategory;
        const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
                             project.desc.toLowerCase().includes(searchQuery.toLowerCase());

        const visible = matchesStatus && matchesCategory && matchesSearch;
        card.style.display = visible ? 'block' : 'none';
        if (visible) {
            visibleCount++;
            const rect = card.getBoundingClientRect();
            const windowHeight = window.innerHeight || document.documentElement.clientHeight;
            if (rect.top < windowHeight && rect.bottom > 0) {
                card.classList.add('visible');
            } else {
                card.classList.remove('visible');
            }
        } else {
            card.classList.remove('visible');
        }
    });

    document.getElementById('noResults').style.display = visibleCount === 0 ? 'block' : 'none';
}

// ---- МОДАЛЬНОЕ ОКНО ДЛЯ ПРОСМОТРА ПРОЕКТА ----
function openModal(id) {
    const projects = getProjects();
    const project = projects.find(p => p.id === id);
    if (!project) return;

    document.getElementById('modalIcon').textContent = project.icon;
    document.getElementById('modalTitle').textContent = project.title;
    document.getElementById('modalDesc').textContent = project.fullDesc || project.desc;
    document.getElementById('modalStatus').textContent = project.statusText;
    document.getElementById('modalCategory').textContent = project.categoryLabel;
    document.getElementById('modalTags').textContent = project.tags.join(' · ');
    document.getElementById('modalDate').textContent = project.date;
    
    const link = document.getElementById('modalLink');
    link.href = project.link;
    link.textContent = project.link !== '#' ? 'Посмотреть проект →' : 'В разработке →';
    link.classList.toggle('disabled', project.link === '#');
    link.setAttribute('aria-disabled', project.link === '#');

    document.getElementById('modalOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalCloseBtn').focus();
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

// ---- АДМИН-ФУНКЦИИ (удаление с подтверждением) ----
window.deleteProject = function(id) {
    const projects = getProjects();
    const project = projects.find(p => p.id === id);
    if (!project) {
        showNotification('Проект не найден', 'error');
        return;
    }
    if (!confirm(`Вы уверены, что хотите удалить проект «${project.title}»?`)) return;
    deleteProject(id);
    renderProjects();
    updateStats();
    showNotification(`🗑️ Проект «${project.title}» удалён`, 'warning');
};

window.deleteBlogPost = function(id) {
    const posts = getBlogPosts();
    const post = posts.find(p => p.id === id);
    if (!post) {
        showNotification('Запись не найдена', 'error');
        return;
    }
    if (!confirm(`Вы уверены, что хотите удалить запись «${post.title}»?`)) return;
    deleteBlogPost(id);
    renderBlog();
    showNotification(`🗑️ Запись «${post.title}» удалена`, 'warning');
};

// ---- ОБРАБОТЧИКИ ----
document.addEventListener('DOMContentLoaded', function() {
    // Закрытие модалки просмотра
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modalOverlay')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // Фильтры по статусу
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            document.querySelectorAll('.filter-btn').forEach(b => {
                const isActive = b.dataset.filter === currentFilter;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', isActive);
            });
            filterProjects();
            initScrollReveal();
        });
    });

    // Фильтры по категории
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategory = btn.dataset.category;
            document.querySelectorAll('.category-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.category === currentCategory);
            });
            filterProjects();
            initScrollReveal();
        });
    });

    // Поиск
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');

    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value;
        clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
        filterProjects();
        initScrollReveal();
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        filterProjects();
        initScrollReveal();
        searchInput.focus();
    });

    // Кнопки добавления
    document.getElementById('addProjectBtn').addEventListener('click', () => openProjectModal(null));
    document.getElementById('addBlogBtn').addEventListener('click', () => openBlogModal(null));

    // Показать админ-кнопки
    if (isAdmin()) {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'inline-block');
    }

    // Инициализация данных, если пусто
    if (!localStorage.getItem('projects')) {
        const defaultProjects = [
            { id: 1, title: "Барабаны сепараторов", icon: "🥁", status: "done", statusText: "Готово", category: "tools", categoryLabel: "🛠️ Инструменты", tags: ["HTML", "CSS", "JavaScript", "Google Sheets API"], desc: "Веб-приложение для учёта и замены барабанов на сепараторах. Синхронизация с Google Таблицами, история замен, экспорт в Excel.", fullDesc: "Полноценное приложение для промышленного учёта. Автоматическая синхронизация с облачным хранилищем, удобный интерфейс для замены комплектующих, ведение истории всех операций.", date: "2026", link: "https://dmitryerosh.github.io/Seporator/" },
            { id: 2, title: "ИИ-самоулучшение", icon: "🧠", status: "idea", statusText: "Идея", category: "ai", categoryLabel: "🧠 AI", tags: ["HTML", "CSS", "JavaScript", "AI"], desc: "Концептуальный интерфейс имитации самообучения нейросети. Визуализация процесса оптимизации.", fullDesc: "Демонстрационный проект, показывающий, как может выглядеть интерфейс для самообучающейся системы. Включает визуализацию метрик, лог событий и имитацию циклов улучшения.", date: "2026", link: "#" },
            { id: 3, title: "Cyberpunk Portfolio", icon: "💻", status: "wip", statusText: "В разработке", category: "web", categoryLabel: "🌐 Веб", tags: ["HTML", "CSS", "JavaScript", "Design"], desc: "Сайт-портфолио в стиле киберпанк с неоновой эстетикой и интерактивными элементами.", fullDesc: "Экспериментальный дизайн-проект. Сочетание тёмной темы, неоновых градиентов, анимированных элементов и игровой эстетики.", date: "2026", link: "#" },
            { id: 4, title: "Чат с нейросетью", icon: "💬", status: "done", statusText: "Готово", category: "ai", categoryLabel: "🧠 AI", tags: ["HTML", "CSS", "JavaScript", "API"], desc: "Диалоговый интерфейс для общения с ИИ-моделью. Имитация работы языковой модели с контекстом.", fullDesc: "Интерактивный чат, который имитирует работу языковой модели. Учитывает контекст диалога, имеет стильный интерфейс и визуализацию процесса 'мышления' нейросети.", date: "2026", link: "/pages/chat.html" },
            { id: 5, title: "Game Dashboard", icon: "🎮", status: "done", statusText: "Готово", category: "games", categoryLabel: "🎮 Игры", tags: ["HTML", "CSS", "JavaScript", "Gaming"], desc: "Игровая панель управления с анимациями и визуальными эффектами. Статистика, достижения, прогресс.", fullDesc: "Проект по созданию красивого игрового дашборда. Включает анимированные графики, виджеты достижений, систему уровней и визуальные эффекты.", date: "2026", link: "/pages/game.html" },
            { id: 6, title: "Neon Tetris", icon: "🟦", status: "done", statusText: "Готово", category: "games", categoryLabel: "🎮 Игры", tags: ["HTML", "CSS", "JavaScript", "Game"], desc: "Классический тетрис в неоновом стиле. Управление с клавиатуры, подсчёт очков, уровни сложности.", fullDesc: "Переосмысление классической игры в стиле киберпанк. Неоновая графика, пульсирующие блоки, динамическая подсветка.", date: "2026", link: "/pages/neon-tetris.html" }
        ];
        localStorage.setItem('projects', JSON.stringify(defaultProjects));
    }
    if (!localStorage.getItem('blogPosts')) {
        const defaultBlogPosts = [
            { id: 1, title: "Как я делал чат с нейросетью", date: "24.06.2026", tags: ["AI", "API", "OpenRouter"], desc: "Интеграция OpenRouter API в чат-интерфейс с поддержкой контекста и выбором модели.", link: "/pages/blog/blog-chat.html" },
            { id: 2, title: "Киберпанк-портфолио: дизайн и анимации", date: "23.06.2026", tags: ["Design", "CSS", "Animation"], desc: "Как я создавал тёмную тему, неоновые градиенты и glitch-эффекты для портфолио.", link: "/pages/blog/blog-design.html" },
            { id: 3, title: "Neon Tetris: переосмысление классики", date: "22.06.2026", tags: ["GameDev", "JavaScript", "Canvas"], desc: "Разработка тетриса в неоновом стиле с пульсирующими блоками и динамической подсветкой.", link: "/pages/blog/blog-tetris.html" }
        ];
        localStorage.setItem('blogPosts', JSON.stringify(defaultBlogPosts));
    }

    // Запуск
    updateStats();
    renderProjects();
    renderBlog();
    // ---- ТРЕКИНГ ПОСЕЩЕНИЙ ----
    trackVisit();

    console.log('%c✦ Project Slip_Star v3.0 ✦', 'font-size:20px; font-weight:bold; color:#00ffc8;');
    console.log('%c🎮 Мини-игра: нажмите "Игра" в правом верхнем углу', 'color:#00ffc8;');
    console.log('%c⬛ Dark Web: нажмите "Dark Web" для терминала', 'color:#00ffc8;');
    console.log('%c📊 Статистика анимируется при скролле', 'color:#667788;');
    console.log('%c✏️ Админ может добавлять/редактировать проекты и блоги через модальные окна', 'color:#ffcc00;');
    console.log('%c💬 Комментарии доступны для авторизованных пользователей', 'color:#00aaff;');
});