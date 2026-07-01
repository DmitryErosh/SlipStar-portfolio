// js/forum.js
const TOPICS_KEY = 'forumTopics';

function getTopics() {
    return JSON.parse(localStorage.getItem(TOPICS_KEY)) || [];
}

function saveTopics(topics) {
    localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
}

function getTopic(id) {
    return getTopics().find(t => t.id === id);
}

function createTopic(title, description, authorId, authorName) {
    const topics = getTopics();
    const newTopic = {
        id: Date.now(),
        title,
        description,
        author: authorName,
        authorId,
        createdAt: new Date().toISOString(),
        status: 'open',
        views: 0,
        replies: 0,
        lastActivity: new Date().toISOString(),
        posts: []
    };
    topics.unshift(newTopic);
    saveTopics(topics);
    return newTopic;
}

function addPost(topicId, content, authorId, authorName) {
    const topics = getTopics();
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return null;
    const post = {
        id: Date.now(),
        author: authorName,
        authorId,
        content,
        createdAt: new Date().toISOString(),
        edited: false
    };
    topic.posts.push(post);
    topic.replies = topic.posts.length;
    topic.lastActivity = new Date().toISOString();
    saveTopics(topics);
    return post;
}

function deleteTopic(topicId) {
    let topics = getTopics();
    topics = topics.filter(t => t.id !== topicId);
    saveTopics(topics);
}

function deletePost(topicId, postId) {
    const topics = getTopics();
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;
    topic.posts = topic.posts.filter(p => p.id !== postId);
    topic.replies = topic.posts.length;
    saveTopics(topics);
}

function updatePost(topicId, postId, newContent) {
    const topics = getTopics();
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;
    const post = topic.posts.find(p => p.id === postId);
    if (!post) return;
    post.content = newContent;
    post.edited = true;
    saveTopics(topics);
}

function togglePinTopic(topicId) {
    const topics = getTopics();
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;
    topic.status = topic.status === 'pinned' ? 'open' : 'pinned';
    // Пересортировка: закреплённые сверху
    const pinned = topics.filter(t => t.status === 'pinned');
    const others = topics.filter(t => t.status !== 'pinned');
    saveTopics([...pinned, ...others]);
}

function toggleCloseTopic(topicId) {
    const topics = getTopics();
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;
    topic.status = topic.status === 'closed' ? 'open' : 'closed';
    saveTopics(topics);
}