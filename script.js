const input = document.getElementById('username-input');
const searchBtn = document.getElementById('search-btn');
const mainContent = document.getElementById('main-content');
const placeholder = document.getElementById('placeholder');
const loader = document.getElementById('loader');
const errorBox = document.getElementById('error-box');
const themeBtn = document.getElementById('theme-toggle');

// Theme Toggle Logic
themeBtn.addEventListener('click', () => {
    const body = document.body;
    if (body.hasAttribute('data-theme')) {
        body.removeAttribute('data-theme');
        themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        body.setAttribute('data-theme', 'light');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
});

async function fetchUser() {
    const username = input.value.trim();
    if (!username) return;

    // UI States
    placeholder.classList.add('hidden');
    mainContent.classList.add('hidden');
    errorBox.classList.add('hidden');
    loader.classList.remove('hidden');

    try {
        const userRes = await fetch(`https://api.github.com/users/${username}`);
        if (!userRes.ok) throw new Error();
        const user = await userRes.json();

        const repoRes = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=4`);
        const repos = await repoRes.json();

        displayProfile(user, repos);
    } catch (err) {
        errorBox.classList.remove('hidden');
    } finally {
        loader.classList.add('hidden');
    }
}

function displayProfile(user, repos) {
    mainContent.innerHTML = `
        <div class="profile-card">
            <div class="user-head">
                <img src="${user.avatar_url}" class="avatar">
                <div class="user-names">
                    <h2>${user.name || user.login}</h2>
                    <p>@${user.login}</p>
                    <small>Joined ${new Date(user.created_at).toLocaleDateString()}</small>
                </div>
            </div>
            <p style="color: var(--text-dim); margin-top: 10px;">${user.bio || 'No bio available'}</p>
            <div class="stats">
                <div class="stat-item"><span class="lab">Repos</span><span class="val">${user.public_repos}</span></div>
                <div class="stat-item"><span class="lab">Followers</span><span class="val">${user.followers}</span></div>
                <div class="stat-item"><span class="lab">Following</span><span class="val">${user.following}</span></div>
            </div>
            <h4 style="margin: 20px 0 10px 0;">Recent Projects</h4>
            <div class="repos-grid">
                ${repos.map(r => `
                    <a href="${r.html_url}" target="_blank" class="repo-card">
                        <div style="color: var(--accent); font-weight: 600; font-size: 0.9rem;">${r.name}</div>
                        <div style="color: var(--text-dim); font-size: 0.75rem; margin-top: 5px;">${r.description || 'No description'}</div>
                    </a>
                `).join('')}
            </div>
        </div>
    `;
    mainContent.classList.remove('hidden');
}

searchBtn.addEventListener('click', fetchUser);
input.addEventListener('keypress', (e) => { if(e.key === 'Enter') fetchUser(); });