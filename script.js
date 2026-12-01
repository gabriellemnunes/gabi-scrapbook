const base = [
  { id: 'recorte-barcos', title: 'barcos ao sol', cat: 'momentos', src: 'assets/recortes-novos/barcos.webp' },
  { id: 'recorte-camera-flores', title: 'câmera e flores', cat: 'ideias fotos eu', src: 'assets/recortes-novos/camera-flores.webp' },
  { id: 'recorte-redes', title: 'fim de tarde na rede', cat: 'momentos', src: 'assets/recortes-novos/redes.webp' },
  { id: 'recorte-lilios', title: 'lírios e livros', cat: 'eu demais', src: 'assets/recortes-novos/lilios.webp' },
  { id: 'recorte-valorant-setup', title: 'setup de Valorant', cat: 'jogos', src: 'assets/recortes-novos/valorant-setup.webp' },
  { id: 'recorte-setup-colorido', title: 'setup colorido', cat: 'jogos', src: 'assets/recortes-novos/setup-colorido.webp' },
  { id: 'recorte-gatinho', title: 'gatinho no aquário', cat: 'eu demais', src: 'assets/recortes-novos/gatinho.webp' },

  { id: 'pin-home', title: 'cantinhos de casa', cat: 'home', src: 'assets/pinterest/home.jpg' },
  { id: 'pin-eu-demais', title: 'eu demais', cat: 'eu demais', src: 'assets/pinterest/eu-demais.jpg' },
  { id: 'pin-ideias-fotos', title: 'ideias de fotos', cat: 'ideias fotos eu', src: 'assets/pinterest/ideias-fotos.jpg' },
  { id: 'pin-looks', title: 'looks', cat: 'looks', src: 'assets/pinterest/looks.jpg' },
  { id: 'pin-comidas', title: 'comidinhas', cat: 'comidas', src: 'assets/pinterest/comidas.jpg' },
  { id: 'home-2', title: 'home, someday', cat: 'home', src: 'assets/pinterest/home-2.jpg' },
  { id: 'home-3', title: 'ideias para casa', cat: 'home', src: 'assets/pinterest/home-3.jpg' },
  { id: 'shoes', title: 'wishlist', cat: 'wishlist', src: 'assets/pinterest/wishlist-1.jpg' },
  { id: 'wishlist-2', title: 'na minha lista', cat: 'wishlist', src: 'assets/pinterest/wishlist-2.jpg' },
  { id: 'hair', title: 'cachos ao sol', cat: 'cabelo etc etc', src: 'assets/pinterest/cabelo-1.jpg' },
  { id: 'cabelo-2', title: 'coque com flores', cat: 'cabelo etc etc', src: 'assets/pinterest/cabelo-2.jpg' },
  { id: 'comidas-2', title: 'mais comidinhas', cat: 'comidas', src: 'assets/pinterest/comidas-2.jpg' },
];

for (const item of base) item.src = scrapbookImages[item.src] ?? item.src;
const $ = id => document.getElementById(id);
const keys = { images: 'gabi-images', favorites: 'gabi-favs', diary: 'gabi-diary' };

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalize(text) {
  return text.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
}

let custom = readList(keys.images);
let favorites = new Set(readList(keys.favorites));
let entries = readList(keys.diary);
let category = null;
let onlyFavorites = false;
let selected = null;
let editing = null;

function renderFilters(items) {
  $('filters').replaceChildren();
  $('categories').replaceChildren();
  for (const name of [null, ...new Set(items.map(item => item.cat))]) {
    const button = document.createElement('button');
    button.textContent = name ?? 'todos';
    button.classList.toggle('active', name === category);
    button.setAttribute('aria-pressed', name === category);
    button.addEventListener('click', () => {
      category = name;
      for (const filter of $('filters').children) {
        filter.classList.toggle('active', filter === button);
        filter.setAttribute('aria-pressed', filter === button);
      }
      renderGallery();
    });
    $('filters').append(button);
    if (name !== null) $('categories').append(new Option(name));
  }
}

function favoriteButton(item) {
  const button = document.createElement('button');
  button.className = 'heart';
  button.setAttribute('aria-label', 'Favorito: ' + item.title);
  const update = () => {
    const active = favorites.has(item.id);
    button.textContent = active ? '♥' : '♡';
    button.setAttribute('aria-pressed', active);
  };
  update();
  button.addEventListener('click', () => {
    const next = new Set(favorites);
    if (!next.delete(item.id)) next.add(item.id);
    if (!saveList(keys.favorites, [...next])) {
      $('board-status').textContent = 'Não foi possível atualizar os favoritos neste navegador.';
      return;
    }
    $('board-status').textContent = '';
    favorites = next;
    $('count').textContent = favorites.size;
    if (onlyFavorites) {
      renderGallery();
      $('saved').focus({ preventScroll: true });
    } else {
      update();
    }
  });
  return button;
}

function renderGallery() {
  const query = normalize($('search').value);
  const shown = [...base, ...custom].filter(item =>
    (category === null || item.cat === category) &&
    (!onlyFavorites || favorites.has(item.id)) &&
    normalize(item.title + ' ' + item.cat).includes(query)
  );
  $('grid').replaceChildren();
  $('results').textContent = shown.length === 1 ? '1 recorte' : shown.length + ' recortes';
  $('empty').hidden = shown.length > 0;
  $('empty').textContent = onlyFavorites && favorites.size === 0
    ? 'Seus favoritos aparecem aqui. Toque no coração de um recorte para guardar.'
    : 'Nenhum recorte encontrado. Experimente outra busca ou coleção.';

  for (const item of shown) {
    const card = document.createElement('article');
    card.className = 'pin';
    card.classList.toggle('hair-pin', item.id === 'hair' || item.id === 'cabelo-2');
    const photo = document.createElement('button');
    photo.className = 'photo';
    photo.setAttribute('aria-label', 'Ampliar ' + item.title);
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = item.src;
    image.alt = '';
    photo.append(image);
    photo.addEventListener('click', () => {
      selected = item;
      $('large').src = item.src;
      $('large').alt = item.title;
      $('title').textContent = item.title;
      $('edit').hidden = !custom.includes(item);
      $('detail').showModal();
    });

    const meta = document.createElement('div');
    meta.className = 'meta';
    for (const label of [item.title, item.cat]) {
      const span = document.createElement('span');
      span.textContent = label;
      meta.append(span);
    }
    card.append(photo, favoriteButton(item), meta); if(custom.includes(item)){const b=document.createElement('button');b.textContent='apagar recorte';b.className='delete-recorte';b.onclick=()=>{if(confirm('Apagar este recorte?')){const next=custom.filter(x=>x.id!==item.id);if(saveList(keys.images,next)){custom=next;favorites.delete(item.id);saveList(keys.favorites,[...favorites]);category=null;refreshBoard();}}};card.append(b);}
    $('grid').append(card);
  }
}

function refreshBoard() {
  renderFilters([...base, ...custom]);
  $('saved').setAttribute('aria-pressed', onlyFavorites);
  $('count').textContent = favorites.size;
  renderGallery();
}

$('search').addEventListener('input', renderGallery);
$('search').addEventListener('keydown', event => {
  if (event.key === 'Enter') $('board').scrollIntoView();
});
$('saved').addEventListener('click', () => {
  onlyFavorites = !onlyFavorites;
  category = null;
  refreshBoard();
  $('board').scrollIntoView();
});
$('close').addEventListener('click', () => $('detail').close());

function openEditor(item = null) {
  editing = item;
  $('recorte-form').reset();
  $('editor-title').textContent = item ? 'editar recorte' : 'novo recorte';
  $('recorte-title').value = item?.title ?? '';
  $('recorte-category').value = item?.cat ?? 'meus recortes';
  $('upload-field').hidden = Boolean(item);
  $('upload').required = !item;
  $('editor-status').textContent = '';
  $('editor').showModal();
}

$('add').addEventListener('click', () => openEditor());
$('edit').addEventListener('click', () => {
  $('detail').close();
  openEditor(selected);
});
$('cancel-edit').addEventListener('click', () => $('editor').close());
$('upload').addEventListener('change', () => {
  const file = $('upload').files[0];
  if (file && !$('recorte-title').value.trim()) {
    $('recorte-title').value = file.name.replace(/\.[^.]+$/, '').slice(0, 80);
  }
});

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result));
    reader.addEventListener('error', reject);
    reader.readAsDataURL(file);
  });
}

$('recorte-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  const original = editing;
  const title = $('recorte-title').value.trim();
  const cat = $('recorte-category').value.trim();
  const file = $('upload').files[0];
  const status = $('editor-status');
  if (!title || !cat) {
    status.textContent = 'Preencha o título e a coleção.';
    return;
  }
  if (!original && (!file?.type.startsWith('image/') || file.size > 2_000_000)) {
    status.textContent = 'Escolha uma imagem de até 2 MB.';
    return;
  }

  submit.disabled = true;
  try {
    const src = original ? original.src : await readImage(file);
    if (!$('editor').open || editing !== original || (!original && file !== $('upload').files[0])) return;
    const item = { id: original?.id ?? String(Date.now()), title, cat, src };
    const next = original ? custom.map(entry => entry.id === item.id ? item : entry) : [...custom, item];
    if (!saveList(keys.images, next)) {
      status.textContent = 'Sem espaço para salvar o recorte. Tente uma imagem menor.';
      return;
    }
    custom = next;
    category = cat;
    onlyFavorites = false;
    $('search').value = '';
    $('editor').close();
    refreshBoard();
    $('add').focus({ preventScroll: true });
    $('board-status').textContent = original ? 'Recorte atualizado.' : 'Recorte guardado.';
  } catch {
    status.textContent = 'Não foi possível abrir esta imagem. Escolha outro arquivo.';
  } finally {
    submit.disabled = false;
  }
});

function renderDiary() {
  $('entries').replaceChildren();
  for (const entry of entries) {
    const article = document.createElement('article');
    const date = document.createElement('small');
    date.textContent = entry.date;
    const note = document.createElement('p');
    note.textContent = entry.text;
    article.append(date, note);
    $('entries').append(article);
  }
}

$('write').addEventListener('click', () => {
  const field = $('entry');
  const note = field.value.trim();
  if (!note) {
    $('diary-status').textContent = 'Escreva uma anotação para guardar.';
    field.focus();
    return;
  }
  const next = [{ date: new Date().toLocaleDateString('pt-BR'), text: note }, ...entries];
  if (!saveList(keys.diary, next)) {
    $('diary-status').textContent = 'Não foi possível salvar. Seu texto continua no campo.';
    return;
  }
  entries = next;
  field.value = '';
  $('diary-status').textContent = 'Anotação guardada.';
  renderDiary();
});

refreshBoard();
renderDiary();

for (const button of document.querySelectorAll('.hobby-photo')) {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    $('large').src = image.currentSrc || image.src;
    $('large').alt = image.alt;
    $('title').textContent = button.dataset.title;
    $('edit').hidden = true;
    $('detail').showModal();
  });
}

const musicFiles = $('music-files');
const musicTrack = $('music-track');
const musicAudio = $('music-audio');
const musicStatus = $('music-status');
let playlist = [];
let musicUrl = null;
musicAudio.volume = 0.15;

function playMusicTrack(index, autoplay = false) {
  const file = playlist[index];
  if (!file) return;
  musicAudio.pause();
  if (musicUrl) URL.revokeObjectURL(musicUrl);
  musicUrl = URL.createObjectURL(file);
  musicAudio.src = musicUrl;
  musicTrack.value = String(index);
  musicStatus.textContent = '';
  if (autoplay) {
    musicAudio.play().catch(error => {
      if (error.name === 'AbortError' || musicTrack.value !== String(index)) return;
      if (error.name === 'NotAllowedError') musicStatus.textContent = 'Toque em reproduzir para continuar.';
      else musicStatus.textContent = 'Não foi possível tocar esta faixa. Tente um arquivo MP3.';
    });
  }
}

musicFiles.addEventListener('change', () => {
  const next = Array.from(musicFiles.files);
  if (!next.length) return;
  playlist = next;
  musicTrack.replaceChildren(...playlist.map((file, index) => new Option(file.name, String(index))));
  musicTrack.disabled = playlist.length < 2;
  playMusicTrack(0, true);
});
musicTrack.addEventListener('change', () => playMusicTrack(Number(musicTrack.value), true));
musicAudio.addEventListener('ended', () => {
  const next = Number(musicTrack.value) + 1;
  if (next < playlist.length) playMusicTrack(next, true);
});
musicAudio.addEventListener('error', () => {
  if (musicUrl) musicStatus.textContent = 'Não foi possível tocar esta faixa. Tente um arquivo MP3.';
});
