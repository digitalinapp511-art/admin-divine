const STORAGE_KEY = 'divine_bhakti_ui_preview_v1';

const svgToDataUrl = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const createDevotionalArt = ({ title, subtitle, bgStart, bgEnd, symbol }) =>
  svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FEDB7A" />
        <stop offset="50%" stop-color="#E9A832" />
        <stop offset="100%" stop-color="#F6A23B" />
      </linearGradient>
      <radialGradient id="aura" cx="50%" cy="42%" r="45%">
        <stop offset="0%" stop-color="#FEDB7A" stop-opacity="0.32" />
        <stop offset="100%" stop-color="#1A0B26" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg)" />
    <circle cx="300" cy="340" r="240" fill="url(#aura)" />
    <circle cx="300" cy="340" r="185" fill="none" stroke="url(#gold)" stroke-width="2" stroke-opacity="0.45" />
    <circle cx="300" cy="340" r="145" fill="none" stroke="url(#gold)" stroke-width="1.5" stroke-dasharray="8 8" stroke-opacity="0.6" />
    <text x="300" y="365" text-anchor="middle" font-size="112" fill="url(#gold)" font-family="Georgia, serif">${symbol}</text>
    <text x="300" y="610" text-anchor="middle" font-size="30" font-weight="bold" fill="#FFFFFF" font-family="system-ui, sans-serif">${title}</text>
    <text x="300" y="652" text-anchor="middle" font-size="18" fill="#FEDB7A" letter-spacing="3" font-family="system-ui, sans-serif">${subtitle}</text>
  </svg>
`);

const createMeditativeChimeDataUrl = (freq = 432, durationSec = 3) => {
  const sampleRate = 8000;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const envelope = Math.exp(-t * 1.1) * Math.min(1, t / 0.05);
    const wave =
      0.5 * Math.sin(2 * Math.PI * freq * t) +
      0.3 * Math.sin(2 * Math.PI * (freq * 1.5) * t);
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, wave * envelope)) * 18000, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
};

const nowMinusDays = (days) => new Date(Date.now() - days * 86400000).toISOString();

const createInitialState = () => {
  const wallpaperCategoryNames = [
    'Lord Shiva',
    'Lord Hanuman',
    'Lord Ram',
    'Lord Krishna',
    'Mata Rani',
    'Ganesh Ji',
    'Vishnu Ji',
    'Other Gods',
  ];

  const ringtoneCategoryNames = [
    'Hanuman Chalisa',
    'Shiv Mantra',
    'Ram Naam',
    'Krishna Bhajan',
    'Aarti',
    'Devotional Music',
    'Other',
  ];

  const categories = [
    ...wallpaperCategoryNames.map((name, idx) => ({
      _id: `cat-wp-${idx + 1}`,
      name,
      type: 'wallpaper',
      createdAt: nowMinusDays(15 - idx),
    })),
    ...ringtoneCategoryNames.map((name, idx) => ({
      _id: `cat-rt-${idx + 1}`,
      name,
      type: 'ringtone',
      createdAt: nowMinusDays(15 - idx),
    })),
  ];

  const shivaImg = createDevotionalArt({
    title: 'Mahadev Kailash Aura',
    subtitle: 'LORD SHIVA',
    bgStart: '#1A0B26',
    bgEnd: '#3B185F',
    symbol: 'ॐ',
  });
  const krishnaImg = createDevotionalArt({
    title: 'Vrindavan Flute Melody',
    subtitle: 'LORD KRISHNA',
    bgStart: '#1F0C32',
    bgEnd: '#4A1D6B',
    symbol: '🪷',
  });
  const hanumanImg = createDevotionalArt({
    title: 'Sankat Mochan Sunrise',
    subtitle: 'LORD HANUMAN',
    bgStart: '#2A0B28',
    bgEnd: '#5B1F3A',
    symbol: '🚩',
  });
  const ganeshImg = createDevotionalArt({
    title: 'Vighnaharta Golden Lotus',
    subtitle: 'GANESH JI',
    bgStart: '#210D31',
    bgEnd: '#461C58',
    symbol: '☸',
  });

  const wallpapers = [
    {
      _id: 'wp-1',
      title: 'Mahadev Kailash Meditation',
      imageUrl: shivaImg,
      thumbnailUrl: shivaImg,
      category: 'Lord Shiva',
      description: 'Serene golden Om radiance set against deep Himalayan purple.',
      tags: ['shiva', 'mahadev', 'kailash', '4k'],
      isFeatured: true,
      isActive: true,
      createdAt: nowMinusDays(1),
    },
    {
      _id: 'wp-2',
      title: 'Vrindavan Golden Flute',
      imageUrl: krishnaImg,
      thumbnailUrl: krishnaImg,
      category: 'Lord Krishna',
      description: 'Peaceful Vrindavan twilight artwork celebrating Shri Krishna.',
      tags: ['krishna', 'vrindavan', 'flute'],
      isFeatured: true,
      isActive: true,
      createdAt: nowMinusDays(2),
    },
    {
      _id: 'wp-3',
      title: 'Sankat Mochan Hanuman',
      imageUrl: hanumanImg,
      thumbnailUrl: hanumanImg,
      category: 'Lord Hanuman',
      description: 'Devotional saffron-gold aura dedicated to Bajrangbali.',
      tags: ['hanuman', 'bajrangbali', 'bhakti'],
      isFeatured: false,
      isActive: true,
      createdAt: nowMinusDays(3),
    },
    {
      _id: 'wp-4',
      title: 'Shree Ganesh Mandala',
      imageUrl: ganeshImg,
      thumbnailUrl: ganeshImg,
      category: 'Ganesh Ji',
      description: 'Auspicious golden lotus mandala for daily blessings.',
      tags: ['ganesh', 'ganpati', 'mandala'],
      isFeatured: false,
      isActive: false,
      createdAt: nowMinusDays(4),
    },
  ];

  const chime1 = createMeditativeChimeDataUrl(432, 3);
  const chime2 = createMeditativeChimeDataUrl(528, 3);

  const ringtones = [
    {
      _id: 'rt-1',
      title: 'Om Namah Shivaya Chant',
      audioUrl: chime1,
      coverImage: shivaImg,
      category: 'Shiv Mantra',
      description: 'Soothing 432Hz sacred mantra resonance for morning prayer.',
      duration: '0:03',
      isFeatured: true,
      isActive: true,
      createdAt: nowMinusDays(1),
    },
    {
      _id: 'rt-2',
      title: 'Hanuman Chalisa Bell Chime',
      audioUrl: chime2,
      coverImage: hanumanImg,
      category: 'Hanuman Chalisa',
      description: 'Auspicious temple chime devotional ringtone.',
      duration: '0:03',
      isFeatured: true,
      isActive: true,
      createdAt: nowMinusDays(2),
    },
    {
      _id: 'rt-3',
      title: 'Vrindavan Flute Harmony',
      audioUrl: chime1,
      coverImage: krishnaImg,
      category: 'Krishna Bhajan',
      description: 'Gentle devotional instrumental ringtone.',
      duration: '0:03',
      isFeatured: false,
      isActive: true,
      createdAt: nowMinusDays(3),
    },
  ];

  return {
    admin: {
      _id: 'admin-preview-1',
      name: 'Divine Bhakti Admin',
      email: 'admin@divinebhakti.com',
      role: 'superadmin',
      createdAt: nowMinusDays(30),
    },
    categories,
    wallpapers,
    ringtones,
  };
};

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore parse errors and re-seed
  }
  const initial = createInitialState();
  saveState(initial);
  return initial;
};

const saveState = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fallback gracefully if localStorage quota is exceeded by large uploads
  }
};

const fileToPreviewUrl = (file) =>
  new Promise((resolve) => {
    if (!file) return resolve('');
    if (file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve(URL.createObjectURL(file));
      reader.readAsDataURL(file);
    } else {
      resolve(URL.createObjectURL(file));
    }
  });

const parseTagsValue = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return String(raw)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
};

const parseBool = (val, fallback) => {
  if (typeof val === 'boolean') return val;
  if (val === 'true') return true;
  if (val === 'false') return false;
  return fallback;
};

const filterAndPaginate = (items, params = {}) => {
  let list = [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (params.category) {
    list = list.filter((i) => i.category === params.category);
  }
  if (params.status === 'active') {
    list = list.filter((i) => i.isActive === true);
  } else if (params.status === 'inactive') {
    list = list.filter((i) => i.isActive === false);
  }
  if (params.featured === 'true') {
    list = list.filter((i) => i.isFeatured === true);
  } else if (params.featured === 'false') {
    list = list.filter((i) => i.isFeatured === false);
  }
  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    list = list.filter(
      (i) =>
        i.title?.toLowerCase().includes(q) ||
        i.category?.toLowerCase().includes(q) ||
        i.description?.toLowerCase().includes(q) ||
        (Array.isArray(i.tags) && i.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Number(params.limit) || 10);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const paged = list.slice((page - 1) * limit, page * limit);

  return {
    items: paged,
    pagination: { total, page, limit, totalPages },
  };
};

const delay = (ms = 180) => new Promise((r) => setTimeout(r, ms));

export const mockApi = {
  // Auth
  login: async ({ email, password }) => {
    await delay();
    if (!email || !password) {
      throw { response: { data: { message: 'Email and password are required.' } } };
    }
    const state = loadState();
    return {
      success: true,
      token: 'preview-jwt-token-divine-bhakti',
      admin: { ...state.admin, email: email.trim() },
    };
  },

  getProfile: async () => {
    await delay(80);
    const state = loadState();
    return { success: true, admin: state.admin };
  },

  updateProfile: async (payload) => {
    await delay();
    const state = loadState();
    if (payload.name) {
      state.admin.name = payload.name.trim();
      saveState(state);
    }
    return { success: true, admin: state.admin, message: 'Profile updated (Preview Mode).' };
  },

  // Dashboard
  getDashboardStats: async () => {
    await delay();
    const state = loadState();
    const wp = state.wallpapers;
    const rt = state.ringtones;
    return {
      success: true,
      stats: {
        totalWallpapers: wp.length,
        totalRingtones: rt.length,
        activeWallpapers: wp.filter((w) => w.isActive).length,
        activeRingtones: rt.filter((r) => r.isActive).length,
        featuredWallpapers: wp.filter((w) => w.isFeatured).length,
        featuredRingtones: rt.filter((r) => r.isFeatured).length,
      },
      categories: {
        total: state.categories.length,
        wallpaper: state.categories.filter((c) => c.type === 'wallpaper').length,
        ringtone: state.categories.filter((c) => c.type === 'ringtone').length,
      },
      recentWallpapers: [...wp]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
      recentRingtones: [...rt]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    };
  },

  // Wallpapers
  getWallpapers: async (params = {}) => {
    await delay();
    const state = loadState();
    const { items, pagination } = filterAndPaginate(state.wallpapers, params);
    return { success: true, wallpapers: items, pagination };
  },

  getWallpaperById: async (id) => {
    await delay(100);
    const state = loadState();
    const found = state.wallpapers.find((w) => w._id === id);
    if (!found) throw { response: { data: { message: 'Wallpaper not found.' } } };
    return { success: true, wallpaper: found };
  },

  createWallpaper: async (formData) => {
    await delay(300);
    const state = loadState();
    const imageFile = formData.get('image');
    const url = await fileToPreviewUrl(imageFile);

    const created = {
      _id: `wp-${Date.now()}`,
      title: String(formData.get('title') || 'Untitled Wallpaper'),
      category: String(formData.get('category') || 'Other Gods'),
      description: String(formData.get('description') || ''),
      tags: parseTagsValue(formData.get('tags')),
      imageUrl: url,
      thumbnailUrl: url,
      isActive: parseBool(formData.get('isActive'), true),
      isFeatured: parseBool(formData.get('isFeatured'), false),
      createdAt: new Date().toISOString(),
    };
    state.wallpapers.unshift(created);
    saveState(state);
    return { success: true, wallpaper: created };
  },

  updateWallpaper: async (id, payload) => {
    await delay(200);
    const state = loadState();
    const idx = state.wallpapers.findIndex((w) => w._id === id);
    if (idx === -1) throw { response: { data: { message: 'Wallpaper not found.' } } };

    const current = state.wallpapers[idx];
    if (payload instanceof FormData) {
      const imageFile = payload.get('image');
      const nextUrl = imageFile && imageFile instanceof File ? await fileToPreviewUrl(imageFile) : current.imageUrl;
      state.wallpapers[idx] = {
        ...current,
        title: String(payload.get('title') || current.title),
        category: String(payload.get('category') || current.category),
        description: String(payload.get('description') ?? current.description),
        tags: parseTagsValue(payload.get('tags')),
        isActive: parseBool(payload.get('isActive'), current.isActive),
        isFeatured: parseBool(payload.get('isFeatured'), current.isFeatured),
        imageUrl: nextUrl,
        thumbnailUrl: nextUrl,
      };
    } else {
      state.wallpapers[idx] = { ...current, ...payload };
    }
    saveState(state);
    return { success: true, wallpaper: state.wallpapers[idx] };
  },

  deleteWallpaper: async (id) => {
    await delay(180);
    const state = loadState();
    state.wallpapers = state.wallpapers.filter((w) => w._id !== id);
    saveState(state);
    return { success: true };
  },

  // Ringtones
  getRingtones: async (params = {}) => {
    await delay();
    const state = loadState();
    const { items, pagination } = filterAndPaginate(state.ringtones, params);
    return { success: true, ringtones: items, pagination };
  },

  getRingtoneById: async (id) => {
    await delay(100);
    const state = loadState();
    const found = state.ringtones.find((r) => r._id === id);
    if (!found) throw { response: { data: { message: 'Ringtone not found.' } } };
    return { success: true, ringtone: found };
  },

  createRingtone: async (formData) => {
    await delay(300);
    const state = loadState();
    const audioFile = formData.get('audio');
    const coverFile = formData.get('coverImage');

    const audioUrl = await fileToPreviewUrl(audioFile);
    const coverImage = coverFile && coverFile instanceof File ? await fileToPreviewUrl(coverFile) : '';

    const created = {
      _id: `rt-${Date.now()}`,
      title: String(formData.get('title') || 'Untitled Ringtone'),
      category: String(formData.get('category') || 'Other'),
      description: String(formData.get('description') || ''),
      duration: String(formData.get('duration') || '0:30'),
      audioUrl,
      coverImage,
      isActive: parseBool(formData.get('isActive'), true),
      isFeatured: parseBool(formData.get('isFeatured'), false),
      createdAt: new Date().toISOString(),
    };
    state.ringtones.unshift(created);
    saveState(state);
    return { success: true, ringtone: created };
  },

  updateRingtone: async (id, payload) => {
    await delay(200);
    const state = loadState();
    const idx = state.ringtones.findIndex((r) => r._id === id);
    if (idx === -1) throw { response: { data: { message: 'Ringtone not found.' } } };

    const current = state.ringtones[idx];
    if (payload instanceof FormData) {
      const audioFile = payload.get('audio');
      const coverFile = payload.get('coverImage');
      const nextAudio = audioFile && audioFile instanceof File ? await fileToPreviewUrl(audioFile) : current.audioUrl;
      const nextCover = coverFile && coverFile instanceof File ? await fileToPreviewUrl(coverFile) : current.coverImage;
      state.ringtones[idx] = {
        ...current,
        title: String(payload.get('title') || current.title),
        category: String(payload.get('category') || current.category),
        description: String(payload.get('description') ?? current.description),
        duration: String(payload.get('duration') || current.duration),
        audioUrl: nextAudio,
        coverImage: nextCover,
        isActive: parseBool(payload.get('isActive'), current.isActive),
        isFeatured: parseBool(payload.get('isFeatured'), current.isFeatured),
      };
    } else {
      state.ringtones[idx] = { ...current, ...payload };
    }
    saveState(state);
    return { success: true, ringtone: state.ringtones[idx] };
  },

  deleteRingtone: async (id) => {
    await delay(180);
    const state = loadState();
    state.ringtones = state.ringtones.filter((r) => r._id !== id);
    saveState(state);
    return { success: true };
  },

  // Categories
  getCategories: async (type) => {
    await delay(120);
    const state = loadState();
    const list = type ? state.categories.filter((c) => c.type === type) : state.categories;
    const enriched = list.map((cat) => ({
      ...cat,
      itemCount:
        cat.type === 'wallpaper'
          ? state.wallpapers.filter((w) => w.category === cat.name).length
          : state.ringtones.filter((r) => r.category === cat.name).length,
    }));
    return { success: true, categories: enriched };
  },

  createCategory: async ({ name, type }) => {
    await delay(150);
    const state = loadState();
    const trimmed = name.trim();
    const dup = state.categories.find(
      (c) => c.type === type && c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (dup) {
      throw { response: { data: { message: `Category "${trimmed}" already exists.` } } };
    }
    const created = {
      _id: `cat-${Date.now()}`,
      name: trimmed,
      type,
      createdAt: new Date().toISOString(),
      itemCount: 0,
    };
    state.categories.push(created);
    saveState(state);
    return { success: true, category: created };
  },

  updateCategory: async (id, { name }) => {
    await delay(150);
    const state = loadState();
    const idx = state.categories.findIndex((c) => c._id === id);
    if (idx === -1) throw { response: { data: { message: 'Category not found.' } } };
    const prevName = state.categories[idx].name;
    const nextName = name.trim();
    state.categories[idx].name = nextName;
    if (state.categories[idx].type === 'wallpaper') {
      state.wallpapers.forEach((w) => {
        if (w.category === prevName) w.category = nextName;
      });
    } else {
      state.ringtones.forEach((r) => {
        if (r.category === prevName) r.category = nextName;
      });
    }
    saveState(state);
    return { success: true, category: state.categories[idx] };
  },

  deleteCategory: async (id) => {
    await delay(150);
    const state = loadState();
    state.categories = state.categories.filter((c) => c._id !== id);
    saveState(state);
    return { success: true };
  },
};
