const cardsContainer = document.getElementById('cards');
const uploadForm = document.getElementById('uploadForm');
const adminPanel = document.getElementById('adminPanel');
const toggleAdmin = document.getElementById('toggleAdmin');
const closeAdmin = document.getElementById('closeAdmin');
const scrollToLibrary = document.getElementById('scrollToLibrary');
const filterButtons = Array.from(document.querySelectorAll('.filters-panel .filter[data-filter]'));
const ageButtons = Array.from(document.querySelectorAll('.filters-panel .filter[data-age]'));

const API_BASE = window.API_BASE || '';

const defaultStories = [
  {
    title: 'The Cloud Adventure',
    author: 'Luna Joy',
    type: 'novel',
    age: '4-7',
    description: 'A gentle bedtime tale about sky friends who learn courage together.',
    imageUrl: 'https://images.unsplash.com/photo-1547045662-2f573ee08b8c?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Bubble Hero Squad',
    author: 'Mia Rivera',
    type: 'comic',
    age: '7-10',
    description: 'A bright comic adventure full of silliness, teamwork, and secret treasures.',
    imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Garden of Giggles',
    author: 'Noah Bright',
    type: 'graphic',
    age: '4-7',
    description: 'Colorful panels walk children through a humming garden of friendly creatures.',
    imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80'
  },
  {
    title: 'Starlight Sleep Song',
    author: 'Harmony Wells',
    type: 'audiobook',
    age: '0-4',
    description: 'A soothing bedtime story with gentle music for the littlest listeners.',
    imageUrl: 'https://images.unsplash.com/photo-1517423568366-8b835fa5e8d4?auto=format&fit=crop&w=800&q=80',
    audioUrl: 'https://www.sample-videos.com/audio/mp3/crowd-cheering.mp3'
  }
];

let stories = [];
let selectedType = 'all';
let selectedAge = 'all';

function loadStories() {
  if (API_BASE) {
    // fetch from server
    fetch(`${API_BASE}/api/stories`).then(r => r.json()).then(data => {
      stories = Array.isArray(data) ? data : defaultStories;
      renderLibrary();
    }).catch(() => {
      stories = defaultStories;
      renderLibrary();
    });
    return;
  }
  const stored = localStorage.getItem('akaStoriesLibrary');
  stories = stored ? JSON.parse(stored) : defaultStories;
  if (!stored) localStorage.setItem('akaStoriesLibrary', JSON.stringify(stories));
}

function saveStories() {
  localStorage.setItem('akaStoriesLibrary', JSON.stringify(stories));
}

function getFilteredStories() {
  return stories.filter((story) => {
    const matchesType = selectedType === 'all' || story.type === selectedType;
    const matchesAge = selectedAge === 'all' || story.age === selectedAge;
    return matchesType && matchesAge;
  });
}

function createCard(story) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <img src="${story.imageUrl || 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'}" alt="${story.title}" />
    <h3>${story.title}</h3>
    <p>${story.description}</p>
    <div class="badges">
      <span class="badge">${story.type === 'graphic' ? 'Graphic Novel' : story.type.charAt(0).toUpperCase() + story.type.slice(1)}</span>
      <span class="badge">Age ${story.age}</span>
    </div>
    <p style="margin-top:0.9rem;font-size:0.95rem;color:#51617b;">By ${story.author}</p>
  `;

  if (story.type === 'audiobook' && story.audioUrl) {
    const audio = document.createElement('audio');
    audio.controls = true;
    const source = document.createElement('source');
    source.src = story.audioUrl;
    source.type = 'audio/mpeg';
    audio.appendChild(source);
    card.appendChild(audio);
  }

  return card;
}

function renderLibrary() {
  cardsContainer.innerHTML = '';
  const filtered = getFilteredStories();
  if (filtered.length === 0) {
    cardsContainer.innerHTML = '<p style="grid-column:1/-1;color:#5b6c82;">No items match this selection yet. Add a story through the admin upload panel.</p>';
    return;
  }
  filtered.forEach((story) => cardsContainer.appendChild(createCard(story)));
}

function updateActiveFilters() {
  filterButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === selectedType));
  ageButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.age === selectedAge));
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectedType = button.dataset.filter;
    updateActiveFilters();
    renderLibrary();
  });
});

ageButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectedAge = button.dataset.age;
    updateActiveFilters();
    renderLibrary();
  });
});

uploadForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const newStory = {
    title: document.getElementById('title').value.trim(),
    author: document.getElementById('author').value.trim(),
    type: document.getElementById('type').value,
    age: document.getElementById('ageRange').value,
    description: document.getElementById('description').value.trim(),
    imageUrl: document.getElementById('imageUrl').value.trim(),
    audioUrl: document.getElementById('audioUrl').value.trim()
  };

  if (API_BASE) {
    const token = localStorage.getItem('aka_admin_token');
    fetch(`${API_BASE}/api/stories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify(newStory)
    }).then(async (res) => {
      if (res.status === 201) {
        const created = await res.json();
        stories.unshift(created);
        renderLibrary();
        uploadForm.reset();
        alert('Story added to server successfully!');
      } else if (res.status === 401) {
        alert('Unauthorized. Please login as admin first.');
      } else {
        const err = await res.json().catch(()=>({message:'Upload failed'}));
        alert(err.message || 'Upload failed');
      }
    }).catch(() => alert('Upload failed — server unreachable'));
    return;
  }

  stories.unshift(newStory);
  saveStories();
  renderLibrary();
  uploadForm.reset();
  alert('Story added successfully!');
});

toggleAdmin.addEventListener('click', () => {
  if (API_BASE) {
    const token = localStorage.getItem('aka_admin_token');
    if (!token) {
      const pwd = prompt('Admin password:');
      if (!pwd) return;
      fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd })
      }).then(async r => {
        if (r.ok) {
          const j = await r.json();
          localStorage.setItem('aka_admin_token', j.token);
          adminPanel.classList.toggle('hidden');
        } else {
          alert('Login failed');
        }
      }).catch(() => alert('Login failed — server unreachable'));
      return;
    }
  }
  adminPanel.classList.toggle('hidden');
});

closeAdmin.addEventListener('click', () => {
  adminPanel.classList.add('hidden');
});

scrollToLibrary.addEventListener('click', () => {
  document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
});

loadStories();
updateActiveFilters();
renderLibrary();
