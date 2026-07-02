let globalReposData = [];
let langChartInstance = null;
let starsChartInstance = null;


const searchBtn = document.getElementById('searchBtn');
const usernameInput = document.getElementById('usernameInput');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const dashboardContent = document.getElementById('dashboardContent');
const repoFilter = document.getElementById('repoFilter');
const repoSearchInput = document.getElementById('repoSearchInput');


searchBtn.addEventListener('click', startSearch);

usernameInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') startSearch();
});

repoFilter.addEventListener('change', function() {
    filterVaRender();
});

repoSearchInput.addEventListener('input', function() {
    filterVaRender();
});
function startSearch() {
    document.getElementById('heroSection').classList.add('hidden'); // ← QO'SHING

    const username = usernameInput.value.trim();
}
 function startSearch() {
    const username = usernameInput.value.trim();
    if (!username) {
        alert("Iltimos, foydalanuvchi nomini kiriting!");
        return;
    }
    fetchGitHubData(username);
}

async function fetchGitHubData(username) {
    loading.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    dashboardContent.classList.add('hidden');
    repoSearchInput.value = ''; 

    try {
        const userResponse = await fetch(`https://api.github.com/users/${username}`);
          if (!userResponse.ok) throw new Error('User topilmadi');
        
        const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
        if (!reposResponse.ok) throw new Error('Repolar yuklanmadi');

        const userData = await userResponse.json();
        globalReposData = await reposResponse.json();


        renderProfile(userData);
        renderMetrics(userData, globalReposData);
        calculateDetectorScore(userData, globalReposData);
        renderCharts(globalReposData);
        filterVaRender(); 

        loading.classList.add('hidden');
        dashboardContent.classList.remove('hidden');

    } catch (error) {
        loading.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}


function renderProfile(user) {
    const rasmElement = document.getElementById('rasm');
    const ssilkaElement = document.getElementById('profilSsilka');
    

    rasmElement.classList.remove('hidden');
    ssilkaElement.classList.remove('hidden');


    rasmElement.src = user.avatar_url;
    
    if (user.name) {
        document.getElementById('ism').innerText = user.name;
    } else {
        document.getElementById('ism').innerText = user.login;
    }

    document.getElementById('nik').innerText = "@" + user.login;

    if (user.bio) {
        document.getElementById('biografiya').innerText = user.bio;
    } else {
        document.getElementById('biografiya').innerText = "Biografiya yozilmagan.";
    }

    if (user.location) {
        document.getElementById('joy').innerText = "📍 Joylashuv: " + user.location;
    } else {
        document.getElementById('joy').innerText = "📍 Joylashuv: Nomaʼlum";
    }

    if (user.company) {
        document.getElementById('ishxona').innerText = "🏢 Kompaniya: " + user.company;
    } else {
        document.getElementById('ishxona').innerText = "🏢 Kompaniya: Mavjud emas";
    }

    if (user.blog) {
        document.getElementById('sayt').innerHTML = '🔗 Sayt: <a href="' + user.blog + '" target="_blank" class="text-indigo-400 hover:underline">' + user.blog + '</a>';
    } else {
        document.getElementById('sayt').innerText = "🔗 Sayt: Yoʻq";
    }

    ssilkaElement.href = user.html_url;
}

// Metrikalarni oddiy for tsikli yordamida hisoblash
function renderMetrics(user, repos) {
    let totalStars = 0;
    for (let i = 0; i < repos.length; i++) {
        totalStars = totalStars + repos[i].stargazers_count;
    }

    const metricsGrid = document.getElementById('metricsGrid');
    
    metricsGrid.innerHTML = `
        <div class="bg-[#1e293b] p-5 rounded-xl border border-slate-800 flex flex-col justify-center">
            <span class="text-xs text-slate-400 uppercase font-semibold">Repozitoriyalar</span>
            <span class="text-2xl font-bold text-white mt-1">${user.public_repos}</span>
        </div>
        <div class="bg-[#1e293b] p-5 rounded-xl border border-slate-800 flex flex-col justify-center">
            <span class="text-xs text-slate-400 uppercase font-semibold">Umumiy Stars ⭐</span>
            <span class="text-2xl font-bold text-white mt-1">${totalStars}</span>
        </div>
        <div class="bg-[#1e293b] p-5 rounded-xl border border-slate-800 flex flex-col justify-center">
            <span class="text-xs text-slate-400 uppercase font-semibold">Followers</span>
            <span class="text-2xl font-bold text-white mt-1">${user.followers}</span>
        </div>
        <div class="bg-[#1e293b] p-5 rounded-xl border border-slate-800 flex flex-col justify-center">
            <span class="text-xs text-slate-400 uppercase font-semibold">Following</span>
            <span class="text-2xl font-bold text-white mt-1">${user.following}</span>
        </div>
        <div class="bg-[#1e293b] p-5 rounded-xl border border-slate-800 flex flex-col justify-center">
            <span class="text-xs text-slate-400 uppercase font-semibold">Public Gists</span>
            <span class="text-2xl font-bold text-white mt-1">${user.public_gists}</span>
        </div>
    `;
}

function calculateDetectorScore(user, repos) {
    let jamiStars = 0;
    for (let i = 0; i < repos.length; i++) {
        jamiStars = jamiStars + repos[i].stargazers_count;
    }

    let score = 0;
    score = score + (user.public_repos * 1.5);
    score = score + (jamiStars * 4);
    score = score + (user.followers * 2);

    if (score > 100) {
        score = 91.2 + (Math.random() * 6);
    }
    if (score < 15 && score > 0) {
        score = 12.4 + (Math.random() * 12);
    }

    const yakuniyFoiz = score.toFixed(1);

    document.getElementById('activityPercentage').innerText = yakuniyFoiz + "%";
    document.getElementById('activityBar').style.width = yakuniyFoiz + "%";

    const statusText = document.getElementById('activityStatus');
    if (score > 75) {
        statusText.innerText = "Premium darajadagi faollik: Loyihalar va auditoriya juda yuqori!";
        statusText.className = "text-xs font-medium text-emerald-400";
    } else if (score > 40) {
        statusText.innerText = "Barqaror faollik: Foydalanuvchi tizimdan muntazam foydalanadi.";
        statusText.className = "text-xs font-medium text-amber-400";
    } else {
        statusText.innerText = "Boshlang'ich darajadagi faollik: Profil nisbatan bo'sh.";
        statusText.className = "text-xs font-medium text-rose-400";
    }
}


function renderCharts(repos) {
    if (langChartInstance) langChartInstance.destroy();
    if (starsChartInstance) starsChartInstance.destroy();

    const languagesMap = {};
    for (let i = 0; i < repos.length; i++) {
        const til = repos[i].language;
        if (til) {
            if (languagesMap[til]) {
                languagesMap[til] = languagesMap[til] + 1;
            } else {
                languagesMap[til] = 1;
            }
        }
    }

    let engKopTil = "Noma'lum";
    let maxSoni = 0;
    for (const tilKey in languagesMap) {
        if (languagesMap[tilKey] > maxSoni) {
            maxSoni = languagesMap[tilKey];
            engKopTil = tilKey;
        }
    }
    const topLangBox = document.getElementById('topLangText');
    if (topLangBox) {
        topLangBox.innerText = "💻 Asosiy tili: " + engKopTil;
    }

    const ctxLang = document.getElementById('languagesChart').getContext('2d');
    langChartInstance = new Chart(ctxLang, {
        type: 'pie',
        data: {
            labels: Object.keys(languagesMap),
            datasets: [{
                data: Object.values(languagesMap),
                backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    const nusxaRepos = [];
    for (let i = 0; i < repos.length; i++) {
        nusxaRepos.push(repos[i]);
    }
    nusxaRepos.sort(function(a, b) {
        return b.stargazers_count - a.stargazers_count;
    });
    
    const top10 = nusxaRepos.slice(0, 10);
    const repoNomlari = [];
    const repoYulduzlari = [];
    for (let i = 0; i < top10.length; i++) {
        repoNomlari.push(top10[i].name);
        repoYulduzlari.push(top10[i].stargazers_count);
    }

    const ctxStars = document.getElementById('starsChart').getContext('2d');
    starsChartInstance = new Chart(ctxStars, {
        type: 'bar',
        data: {
            labels: repoNomlari,
            datasets: [{
                label: 'Yulduzlar soni',
                data: repoYulduzlari,
                backgroundColor: '#6366f1'
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}


function filterVaRender() {
    const filterValue = repoFilter.value;
    const qidiruvMatni = repoSearchInput.value.toLowerCase();
    let saralangan = [];

    for (let i = 0; i < globalReposData.length; i++) {
        const repo = globalReposData[i];
        
        if (qidiruvMatni !== "" && !repo.name.toLowerCase().includes(qidiruvMatni)) {
            continue; 
        }

        if (filterValue === 'noForks' && repo.fork === true) {
            continue; 
        }

        saralangan.push(repo);
    }

    if (filterValue === 'stars') {
        saralangan.sort(function(a, b) {
            return b.stargazers_count - a.stargazers_count;
        });
    }

    const tbody = document.getElementById('reposTableBody');
    let tableRows = '';

    for (let i = 0; i < saralangan.length; i++) {
        const repo = saralangan[i];
        let descriptionText = "Tavsif mavjud emas";
        if (repo.description) {
            descriptionText = repo.description;
        }

        let languageText = "Oddiy matn";
        if (repo.language) {
            languageText = repo.language;
        }

        tableRows = tableRows + `
            <tr class="hover:bg-slate-800/50 transition">
                <td class="p-4 font-semibold text-indigo-400">
                    <a href="${repo.html_url}" target="_blank" class="hover:underline">${repo.name}</a>
                </td>
                <td class="p-4 text-slate-400 text-xs max-w-xs truncate">
                    ${descriptionText}
                </td>
                <td class="p-4">
                    <span class="px-2 py-1 bg-slate-900 text-xs rounded-full">${languageText}</span>
                </td>
                <td class="p-4 text-amber-400 font-medium">${repo.stargazers_count}</td>
                <td class="p-4 text-slate-400">${repo.forks_count}</td>
            </tr>
        `;
    }

    if (tableRows === '') {
        tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-slate-500">Hech narsa topilmadi.</td></tr>';
    } else {
        tbody.innerHTML = tableRows;
    }
}


