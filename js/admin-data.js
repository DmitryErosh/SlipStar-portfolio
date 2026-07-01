// ===== ХРАНИЛИЩЕ ДАННЫХ ДЛЯ АДМИНКИ =====
// Все данные хранятся в localStorage

// ---- ПРОЕКТЫ ----
function getProjects() {
    return JSON.parse(localStorage.getItem('projects')) || [];
}

function saveProjects(projects) {
    localStorage.setItem('projects', JSON.stringify(projects));
}

function addProject(project) {
    const projects = getProjects();
    const newProject = {
        id: Date.now(),
        ...project,
        createdAt: new Date().toISOString()
    };
    projects.push(newProject);
    saveProjects(projects);
    return newProject;
}

function updateProject(id, data) {
    const projects = getProjects();
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) return null;
    projects[index] = { ...projects[index], ...data };
    saveProjects(projects);
    return projects[index];
}

function deleteProject(id) {
    let projects = getProjects();
    projects = projects.filter(p => p.id !== id);
    saveProjects(projects);
}

function getProject(id) {
    return getProjects().find(p => p.id === id);
}

// ---- БЛОГИ ----
function getBlogPosts() {
    return JSON.parse(localStorage.getItem('blogPosts')) || [];
}

function saveBlogPosts(posts) {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function addBlogPost(post) {
    const posts = getBlogPosts();
    const newPost = {
        id: Date.now(),
        ...post,
        createdAt: new Date().toISOString()
    };
    posts.unshift(newPost);
    saveBlogPosts(posts);
    return newPost;
}

function updateBlogPost(id, data) {
    const posts = getBlogPosts();
    const index = posts.findIndex(p => p.id === id);
    if (index === -1) return null;
    posts[index] = { 
        ...posts[index], 
        ...data,
        updatedAt: new Date().toISOString() // ← ДОБАВЛЕНА ЭТА СТРОКА
    };
    saveBlogPosts(posts);
    return posts[index];
}

function deleteBlogPost(id) {
    let posts = getBlogPosts();
    posts = posts.filter(p => p.id !== id);
    saveBlogPosts(posts);
}

function getBlogPost(id) {
    return getBlogPosts().find(p => p.id === id);
}

// ---- ЛАЙКИ ДЛЯ ПРОЕКТОВ ----
function toggleProjectLike(projectId) {
    const projects = getProjects();
    const project = projects.find(p => p.id === projectId);
    if (!project) return null;

    const liked = getLikedProjects();
    const index = liked.indexOf(projectId);
    if (index === -1) {
        liked.push(projectId);
        project.likes = (project.likes || 0) + 1;
    } else {
        liked.splice(index, 1);
        project.likes = Math.max(0, (project.likes || 0) - 1);
    }
    localStorage.setItem('likedProjects', JSON.stringify(liked));
    saveProjects(projects);
    return { likes: project.likes, liked: index === -1 };
}

function getLikedProjects() {
    return JSON.parse(localStorage.getItem('likedProjects')) || [];
}

// ---- ЛАЙКИ ДЛЯ БЛОГОВ ----
function toggleBlogLike(postId) {
    const posts = getBlogPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return null;

    const liked = getLikedBlogs();
    const index = liked.indexOf(postId);
    if (index === -1) {
        liked.push(postId);
        post.likes = (post.likes || 0) + 1;
    } else {
        liked.splice(index, 1);
        post.likes = Math.max(0, (post.likes || 0) - 1);
    }
    localStorage.setItem('likedBlogs', JSON.stringify(liked));
    saveBlogPosts(posts);
    return { likes: post.likes, liked: index === -1 };
}

function getLikedBlogs() {
    return JSON.parse(localStorage.getItem('likedBlogs')) || [];
}

// ---- КОММЕНТАРИИ К БЛОГАМ ----
function getBlogComments(postId) {
    const all = JSON.parse(localStorage.getItem('blogComments')) || {};
    return all[postId] || [];
}

function saveBlogComments(postId, comments) {
    const all = JSON.parse(localStorage.getItem('blogComments')) || {};
    all[postId] = comments;
    localStorage.setItem('blogComments', JSON.stringify(all));
}

function addBlogComment(postId, author, text) {
    const comments = getBlogComments(postId);
    const newComment = {
        id: Date.now(),
        author: author,
        text: text,
        date: new Date().toISOString()
    };
    comments.push(newComment);
    saveBlogComments(postId, comments);
    return newComment;
}

function deleteBlogComment(postId, commentId) {
    const comments = getBlogComments(postId);
    const filtered = comments.filter(c => c.id !== commentId);
    saveBlogComments(postId, filtered);
}

// ---- ПОЛЬЗОВАТЕЛИ ----
function getUsersList() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

function deleteUser(id) {
    let users = getUsersList();
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === id) {
        return { success: false, message: 'Нельзя удалить самого себя' };
    }
    users = users.filter(u => u.id !== id);
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true };
}

// ---- СТАТИСТИКА ----
function getStats() {
    const projects = getProjects();
    const blogPosts = getBlogPosts();
    const users = getUsersList();
    const topics = getTopics ? getTopics() : [];
    return {
        totalProjects: projects.length,
        doneProjects: projects.filter(p => p.status === 'done').length,
        wipProjects: projects.filter(p => p.status === 'wip').length,
        ideaProjects: projects.filter(p => p.status === 'idea').length,
        totalBlogPosts: blogPosts.length,
        totalUsers: users.length,
        totalForumTopics: topics.length
    };
}

// ===== АНАЛИТИКА ПОСЕЩЕНИЙ =====
function trackVisit() {
    const today = new Date().toISOString().split('T')[0];
    const hour = new Date().getHours();
    let visits = JSON.parse(localStorage.getItem('visits')) || {};
    
    // Если запись за сегодня ещё не создана – создаём
    if (!visits[today]) {
        visits[today] = { total: 0, hours: {} };
    }
    // Если запись за сегодня – это число (старый формат) – преобразуем
    if (typeof visits[today] === 'number') {
        const oldTotal = visits[today];
        visits[today] = { total: oldTotal, hours: {} };
    }
    
    // Увеличиваем общий счётчик
    visits[today].total += 1;
    // Увеличиваем счётчик за этот час
    visits[today].hours[hour] = (visits[today].hours[hour] || 0) + 1;
    
    localStorage.setItem('visits', JSON.stringify(visits));
    return visits;
}

function getVisitStats() {
    const visits = JSON.parse(localStorage.getItem('visits')) || {};
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const monthAgoStr = monthAgo.toISOString().split('T')[0];

    let total = 0;
    let todayCount = 0;
    let weekCount = 0;
    let monthCount = 0;
    let todayHours = {}; // для почасовой статистики

    for (const [date, data] of Object.entries(visits)) {
        // Поддерживаем старый формат (число) и новый (объект)
        const count = typeof data === 'number' ? data : data.total;
        total += count;
        if (date === today) {
            todayCount = count;
            if (typeof data === 'object' && data.hours) {
                todayHours = data.hours;
            }
        }
        if (date >= weekAgoStr) weekCount += count;
        if (date >= monthAgoStr) monthCount += count;
    }

    return {
        total,
        today: todayCount,
        week: weekCount,
        month: monthCount,
        todayHours // ← добавляем почасовые данные
    };
}

// ===== СТАТИСТИКА ЛАЙКОВ =====
function getLikeStats() {
    const projects = getProjects();
    const blogPosts = getBlogPosts();
    let projectLikes = 0;
    let blogLikes = 0;
    projects.forEach(p => projectLikes += (p.likes || 0));
    blogPosts.forEach(p => blogLikes += (p.likes || 0));
    return {
        projectLikes,
        blogLikes,
        total: projectLikes + blogLikes
    };
}

// ===== СТАТИСТИКА ОБРАТНОЙ СВЯЗИ =====
function getFeedbackStats() {
    const feedback = JSON.parse(localStorage.getItem('feedbackMessages')) || [];
    const total = feedback.length;
    const bySubject = {};
    feedback.forEach(f => {
        bySubject[f.subject] = (bySubject[f.subject] || 0) + 1;
    });
    return {
        total,
        bySubject
    };
}

// ===== ЗАДАЧИ (КАНБАН-ДОСКА) =====
function getTasks() {
    return JSON.parse(localStorage.getItem('tasks')) || {
        done: [],
        waiting: [],
        started: [],
        archived: []
    };
}

function saveTasks(tasks) {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function addTask(task, column) {
    const tasks = getTasks();
    const newTask = {
        id: Date.now(),
        text: task,
        createdAt: new Date().toISOString()
    };
    if (!tasks[column]) tasks[column] = [];
    tasks[column].push(newTask);
    saveTasks(tasks);
    return newTask;
}

function moveTask(taskId, fromColumn, toColumn, newIndex) {
    const tasks = getTasks();
    if (!tasks[fromColumn]) return;
    const index = tasks[fromColumn].findIndex(t => t.id === taskId);
    if (index === -1) return;
    const [task] = tasks[fromColumn].splice(index, 1);
    if (!tasks[toColumn]) tasks[toColumn] = [];
    if (newIndex !== undefined && newIndex >= 0 && newIndex <= tasks[toColumn].length) {
        tasks[toColumn].splice(newIndex, 0, task);
    } else {
        tasks[toColumn].push(task);
    }
    saveTasks(tasks);
}

function deleteTask(taskId, column) {
    const tasks = getTasks();
    if (!tasks[column]) return;
    tasks[column] = tasks[column].filter(t => t.id !== taskId);
    saveTasks(tasks);
}

function updateTaskText(taskId, column, newText) {
    const tasks = getTasks();
    if (!tasks[column]) return;
    const task = tasks[column].find(t => t.id === taskId);
    if (task) {
        task.text = newText;
        saveTasks(tasks);
    }
}