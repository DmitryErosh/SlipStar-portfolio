// ===== АВТОРИЗАЦИЯ (localStorage) =====
const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'currentUser';

function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
}

function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function clearCurrentUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

function register(username, email, password) {
    const users = getUsers();
    if (users.find(u => u.username === username || u.email === email)) {
        return { success: false, message: 'Пользователь с таким именем или email уже существует' };
    }
    const role = users.length === 0 ? 'admin' : 'user';
    const newUser = {
        id: Date.now(),
        username,
        email,
        password, // в реальном проекте нужно хешировать
        role
    };
    users.push(newUser);
    saveUsers(users);
    return { success: true, user: newUser };
}

function login(login, password) {
    const users = getUsers();
    const user = users.find(u => (u.username === login || u.email === login) && u.password === password);
    if (!user) {
        return { success: false, message: 'Неверный логин или пароль' };
    }
    setCurrentUser({ id: user.id, username: user.username, role: user.role });
    return { success: true, user };
}

function logout() {
    clearCurrentUser();
}

function isLoggedIn() {
    return !!getCurrentUser();
}

function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}