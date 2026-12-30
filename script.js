(() => {
  'use strict';

  const DEFAULT_PREVIEW = 'Stylish Name';
  const STORAGE_KEYS = {
    THEME: 'snm_theme',
    FAVORITES: 'snm_favorites'
  };

  const CATEGORY_LABELS = {
    fancy: 'Fancy & Cursive',
    gaming: 'Gaming & Cool',
    aesthetic: 'Aesthetic & Minimal',
    decorated: 'Decorated / Symbols'
  };

  // Base ASCII sets for 1-to-1 Unicode character mapping
  const ALPHA_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ALPHA_LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const DIGITS = '0123456789';
  const ALPHA_ALL = ALPHA_UPPER + ALPHA_LOWER;
  const ALPHANUM_ALL = ALPHA_UPPER + ALPHA_LOWER + DIGITS;

  /**
   * Builds a character lookup Map using Array.from so astral-plane
   * Unicode characters (surrogate pairs) are never split.
   */
  function createCharMap(source, target) {
    const src = Array.from(source);
    const dst = Array.from(target);
    const map = new Map();
    const len = Math.min(src.length, dst.length);
    for (let i = 0; i < len; i += 1) {
      map.set(src[i], dst[i]);
    }
    return map;
  }

  /**
   * Maps each Unicode code point in `text` through `charMap`,
   * preserving spaces, numbers, and punctuation if unmapped.
   */
  function mapText(text, charMap) {
    let out = '';
    for (const ch of text) {
      out += charMap.get(ch) ?? ch;
    }
    return out;
  }

  /**
   * Applies a combining diacritic mark to every non-whitespace character.
   */
  function addCombiningMark(text, mark) {
    let out = '';
    for (const ch of text) {
      out += ch === ' ' ? ' ' : ch + mark;
    }
    return out;
  }

  /**
   * Inserts a separator between non-space characters.
   */
  function joinChars(text, separator) {
    return Array.from(text).join(separator);
  }

  // Unicode Alphabet Maps
  const MAPS = {
    boldScript: createCharMap(
      ALPHA_ALL,
      '𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩' +
      '𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃'
    ),
    script: createCharMap(
      ALPHA_ALL,
      '𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵' +
      '𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏'
    ),
    fraktur: createCharMap(
      ALPHA_ALL,
      '𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ' +
      '𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷'
    ),
    boldFraktur: createCharMap(
      ALPHA_ALL,
      '𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅' +
      '𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟'
    ),
    doubleStruck: createCharMap(
      ALPHANUM_ALL,
      '𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ' +
      '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫' +
      '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡'
    ),
    serifBold: createCharMap(
      ALPHANUM_ALL,
      '𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙' +
      '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳' +
      '𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗'
    ),
    serifBoldItalic: createCharMap(
      ALPHA_ALL,
      '𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁' +
      '𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛'
    ),
    sansBold: createCharMap(
      ALPHANUM_ALL,
      '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭' +
      '𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇' +
      '𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵'
    ),
    sansItalic: createCharMap(
      ALPHA_ALL,
      '𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡' +
      '𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻'
    ),
    monospace: createCharMap(
      ALPHANUM_ALL,
      '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆XYZ'.replace('XYZ', '𝚇𝚈𝚉') +
      '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣' +
      '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿'
    ),
    fullwidth: createCharMap(
      ALPHANUM_ALL + ' ',
      'ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ' +
      'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ' +
      '０１２３４５６７８９　'
    ),
    smallCaps: createCharMap(
      ALPHA_LOWER,
      'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'
    ),
    circled: createCharMap(
      ALPHANUM_ALL,
      'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ' +
      'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ' +
      '⓪①②③④⑤⑥⑦⑧⑨'
    ),
    darkBubble: createCharMap(
      ALPHA_ALL,
      '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩' +
      '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩'
    ),
    squared: createCharMap(
      ALPHA_ALL,
      '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉' +
      '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉'
    ),
    darkSquare: createCharMap(
      ALPHA_ALL,
      '🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉' +
      '🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉'
    )
  };

  // Style Definitions
  const STYLES = [
    // Fancy & Cursive
    {
      id: 'bold-script',
      name: 'Bold Script',
      category: 'fancy',
      tags: ['cursive', 'calligraphy', 'bold', 'elegant'],
      transform: (t) => mapText(t, MAPS.boldScript)
    },
    {
      id: 'elegant-script',
      name: 'Elegant Script',
      category: 'fancy',
      tags: ['cursive', 'handwriting', 'fancy'],
      transform: (t) => mapText(t, MAPS.script)
    },
    {
      id: 'gothic-fraktur',
      name: 'Gothic Fraktur',
      category: 'fancy',
      tags: ['gothic', 'medieval', 'old english', 'fraktur'],
      transform: (t) => mapText(t, MAPS.fraktur)
    },
    {
      id: 'bold-gothic',
      name: 'Bold Gothic',
      category: 'fancy',
      tags: ['gothic', 'heavy', 'dark', 'fraktur'],
      transform: (t) => mapText(t, MAPS.boldFraktur)
    },
    {
      id: 'double-struck',
      name: 'Double Struck',
      category: 'fancy',
      tags: ['outline', 'math', 'blackboard', 'fancy'],
      transform: (t) => mapText(t, MAPS.doubleStruck)
    },
    {
      id: 'serif-bold',
      name: 'Classic Bold',
      category: 'fancy',
      tags: ['bold', 'serif', 'clean'],
      transform: (t) => mapText(t, MAPS.serifBold)
    },
    {
      id: 'serif-bold-italic',
      name: 'Bold Italic',
      category: 'fancy',
      tags: ['italic', 'bold', 'slanted'],
      transform: (t) => mapText(t, MAPS.serifBoldItalic)
    },
    {
      id: 'sans-bold',
      name: 'Modern Bold',
      category: 'fancy',
      tags: ['sans', 'bold', 'modern'],
      transform: (t) => mapText(t, MAPS.sansBold)
    },
    {
      id: 'sans-italic',
      name: 'Sleek Italic',
      category: 'fancy',
      tags: ['sans', 'italic', 'sleek'],
      transform: (t) => mapText(t, MAPS.sansItalic)
    },
    {
      id: 'monospace',
      name: 'Typewriter Mono',
      category: 'fancy',
      tags: ['code', 'mono', 'terminal', 'retro'],
      transform: (t) => mapText(t, MAPS.monospace)
    },

    // Gaming & Cool
    {
      id: 'royal-legend',
      name: 'Royal Legend',
      category: 'gaming',
      tags: ['wings', 'clan', 'ff', 'pubg', 'edgy'],
      transform: (t) => `꧁༒ ${mapText(t, MAPS.sansBold)} ༒꧂`
    },
    {
      id: 'cyber-brackets',
      name: 'Cyber Brackets',
      category: 'gaming',
      tags: ['brackets', 'tech', 'cyber', 'gamer'],
      transform: (t) => `【 ${mapText(t, MAPS.monospace)} 】`
    },
    {
      id: 'pro-clan-tag',
      name: 'Pro Clan Tag',
      category: 'gaming',
      tags: ['clan', 'tag', 'tsu', 'esports'],
      transform: (t) => `『PRO』 ${mapText(t, MAPS.sansBold)} ツ`
    },
    {
      id: 'shadow-striker',
      name: 'Shadow Striker',
      category: 'gaming',
      tags: ['edgy', 'dark', 'gothic', 'symbols'],
      transform: (t) => `×͜× ${mapText(t, MAPS.boldFraktur)} ×͜×`
    },
    {
      id: 'samurai-katana',
      name: 'Samurai Edge',
      category: 'gaming',
      tags: ['clan', 'japanese', 'cool', 'gamer'],
      transform: (t) => `乡 ${mapText(t, MAPS.sansBold)} 乡`
    },
    {
      id: 'thunder-bolt',
      name: 'Thunder Bolt',
      category: 'gaming',
      tags: ['lightning', 'energy', 'fast', 'gamer'],
      transform: (t) => `⚡ ${mapText(t, MAPS.sansBold)} ⚡`
    },
    {
      id: 'viper-fang',
      name: 'Viper Fang',
      category: 'gaming',
      tags: ['clan', 'gothic', 'sharp'],
      transform: (t) => `父 ${mapText(t, MAPS.fraktur)} 父`
    },
    {
      id: 'glitch-strike',
      name: 'Glitch Strike',
      category: 'gaming',
      tags: ['strikethrough', 'glitch', 'edgy'],
      transform: (t) => addCombiningMark(t, '\u0336')
    },
    {
      id: 'neon-slash',
      name: 'Neon Slash',
      category: 'gaming',
      tags: ['cyber', 'slash', 'minimal', 'gamer'],
      transform: (t) => `// ${mapText(t, MAPS.monospace)} //`
    },
    {
      id: 'alpha-squad',
      name: 'Alpha Squad',
      category: 'gaming',
      tags: ['brackets', 'heavy', 'clan', 'gamer'],
      transform: (t) => `◥▓▓ ${mapText(t, MAPS.sansBold)} ▓▓◤`
    },

    // Aesthetic & Minimal
    {
      id: 'vaporwave-wide',
      name: 'Wide Vaporwave',
      category: 'aesthetic',
      tags: ['wide', 'fullwidth', 'aesthetic', 'retro'],
      transform: (t) => mapText(t, MAPS.fullwidth)
    },
    {
      id: 'small-caps',
      name: 'Small Caps',
      category: 'aesthetic',
      tags: ['minimal', 'clean', 'caps', 'bio'],
      transform: (t) => mapText(t.toLowerCase(), MAPS.smallCaps)
    },
    {
      id: 'spaced-letters',
      name: 'Spaced Minimal',
      category: 'aesthetic',
      tags: ['spaced', 'airy', 'clean', 'minimal'],
      transform: (t) => joinChars(t.toUpperCase(), ' ')
    },
    {
      id: 'circled-bubble',
      name: 'Bubble Letters',
      category: 'aesthetic',
      tags: ['circle', 'cute', 'round', 'bubble'],
      transform: (t) => mapText(t, MAPS.circled)
    },
    {
      id: 'dark-bubble',
      name: 'Dark Bubble',
      category: 'aesthetic',
      tags: ['circle', 'filled', 'bold', 'bubble'],
      transform: (t) => mapText(t, MAPS.darkBubble)
    },
    {
      id: 'squared-minimal',
      name: 'Squared Box',
      category: 'aesthetic',
      tags: ['square', 'box', 'clean'],
      transform: (t) => mapText(t, MAPS.squared)
    },
    {
      id: 'dark-square',
      name: 'Dark Tile',
      category: 'aesthetic',
      tags: ['square', 'filled', 'tile', 'block'],
      transform: (t) => mapText(t, MAPS.darkSquare)
    },
    {
      id: 'soft-aesthetic',
      name: 'Soft Aesthetic',
      category: 'aesthetic',
      tags: ['sparkle', 'soft', 'cute', 'bio'],
      transform: (t) => `✧･ﾟ: *✧ ${t} ✧*:･ﾟ✧`
    },
    {
      id: 'dot-separator',
      name: 'Dot Rhythm',
      category: 'aesthetic',
      tags: ['dots', 'minimal', 'spaced'],
      transform: (t) => joinChars(t, '•')
    },
    {
      id: 'minimal-brackets',
      name: 'Minimal Frame',
      category: 'aesthetic',
      tags: ['brackets', 'clean', 'small caps'],
      transform: (t) => `〔 ${mapText(t.toLowerCase(), MAPS.smallCaps)} 〕`
    },

    // Decorated / Symbols
    {
      id: 'royal-crown',
      name: 'Royal Crown',
      category: 'decorated',
      tags: ['crown', 'king', 'queen', 'royal'],
      transform: (t) => `♛ ${mapText(t, MAPS.boldScript)} ♛`
    },
    {
      id: 'starlight',
      name: 'Starlight',
      category: 'decorated',
      tags: ['stars', 'sparkles', 'shine'],
      transform: (t) => `★彡 ${mapText(t, MAPS.script)} 彡★`
    },
    {
      id: 'sweet-heart',
      name: 'Sweet Heart',
      category: 'decorated',
      tags: ['heart', 'love', 'cute'],
      transform: (t) => `♥ ${mapText(t, MAPS.boldScript)} ♥`
    },
    {
      id: 'angel-wings',
      name: 'Angel Wings',
      category: 'decorated',
      tags: ['wings', 'heart', 'angel', 'fancy'],
      transform: (t) => `༺♥༻ ${mapText(t, MAPS.script)} ༺♥༻`
    },
    {
      id: 'sparkle-aura',
      name: 'Sparkle Aura',
      category: 'decorated',
      tags: ['sparkles', 'magic', 'shine'],
      transform: (t) => `✨ ${mapText(t, MAPS.boldScript)} ✨`
    },
    {
      id: 'cherry-blossom',
      name: 'Cherry Blossom',
      category: 'decorated',
      tags: ['flower', 'sakura', 'cute', 'aesthetic'],
      transform: (t) => `🌸 ${mapText(t, MAPS.script)} 🌸`
    },
    {
      id: 'royal-diamond',
      name: 'Royal Diamond',
      category: 'decorated',
      tags: ['diamond', 'gem', 'luxury'],
      transform: (t) => `❖ ${mapText(t, MAPS.boldFraktur)} ❖`
    },
    {
      id: 'underline-glow',
      name: 'Single Underline',
      category: 'decorated',
      tags: ['underline', 'accent', 'diacritic'],
      transform: (t) => addCombiningMark(t, '\u0332')
    },
    {
      id: 'double-underline',
      name: 'Double Underline',
      category: 'decorated',
      tags: ['underline', 'double', 'diacritic'],
      transform: (t) => addCombiningMark(t, '\u0333')
    },
    {
      id: 'crown-and-stars',
      name: 'Crown & Stars',
      category: 'decorated',
      tags: ['crown', 'stars', 'vip'],
      transform: (t) => `★ ♛ ${mapText(t, MAPS.sansBold)} ♛ ★`
    }
  ];

  // Application State
  const state = {
    inputText: '',
    activeCategory: 'all',
    searchQuery: '',
    favorites: loadFavorites(),
    styleOrder: STYLES.map((s) => s.id)
  };

  // DOM Elements
  const dom = {
    nameInput: document.getElementById('nameInput'),
    clearBtn: document.getElementById('clearBtn'),
    charCount: document.getElementById('charCount'),
    wordCount: document.getElementById('wordCount'),
    sampleBtns: document.querySelectorAll('.sample-btn'),
    tabPills: document.querySelectorAll('.tab-pill'),
    countAll: document.getElementById('countAll'),
    countFav: document.getElementById('countFav'),
    styleSearch: document.getElementById('styleSearch'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    resultsStatus: document.getElementById('resultsStatus'),
    previewBadge: document.getElementById('previewBadge'),
    stylesGrid: document.getElementById('stylesGrid'),
    emptyState: document.getElementById('emptyState'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    themeToggle: document.getElementById('themeToggle')
  };

  // --- Persistence Helpers ---
  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify([...state.favorites]));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.THEME);
    } catch {
      saved = null;
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    dom.themeToggle.setAttribute('aria-pressed', String(isDark));
    const label = dom.themeToggle.querySelector('.theme-label');
    if (label) {
      label.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    } catch {
      // Ignore storage errors
    }
  }

  // --- Clipboard Helper ---
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to legacy fallback
      }
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();

    let success = false;
    try {
      success = document.execCommand('copy');
    } catch {
      success = false;
    }
    document.body.removeChild(textarea);
    return success;
  }

  // --- Input & Counts ---
  function getEffectiveText() {
    const trimmed = state.inputText.trim();
    return trimmed.length > 0 ? state.inputText : DEFAULT_PREVIEW;
  }

  function updateCounts() {
    const text = state.inputText;
    const charLen = Array.from(text).length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    dom.charCount.textContent = String(charLen);
    dom.wordCount.textContent = String(words);
    dom.clearBtn.hidden = text.length === 0;
    dom.previewBadge.hidden = text.trim().length > 0;
  }

  function updateTabCounts() {
    dom.countAll.textContent = String(STYLES.length);
    dom.countFav.textContent = String(state.favorites.size);
  }

  // --- Filtering & Ordering ---
  function getFilteredStyles() {
    const styleMap = new Map(STYLES.map((s) => [s.id, s]));
    const ordered = state.styleOrder.map((id) => styleMap.get(id)).filter(Boolean);
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = ordered.filter((style) => {
      if (state.activeCategory === 'favorites') {
        if (!state.favorites.has(style.id)) return false;
      } else if (state.activeCategory !== 'all') {
        if (style.category !== state.activeCategory) return false;
      }

      if (!query) return true;

      const haystack = [
        style.name,
        CATEGORY_LABELS[style.category] || '',
        ...style.tags
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    // Pin favorites to the top when viewing non-favorites categories
    if (state.activeCategory !== 'favorites') {
      filtered.sort((a, b) => {
        const aFav = state.favorites.has(a.id) ? 1 : 0;
        const bFav = state.favorites.has(b.id) ? 1 : 0;
        return bFav - aFav;
      });
    }

    return filtered;
  }

  // --- Rendering ---
  function renderGrid() {
    const filtered = getFilteredStyles();
    const effectiveText = getEffectiveText();

    dom.stylesGrid.innerHTML = '';

    if (filtered.length === 0) {
      dom.emptyState.hidden = false;
      dom.resultsStatus.textContent = '0 styles shown';
      return;
    }

    dom.emptyState.hidden = true;
    dom.resultsStatus.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'style' : 'styles'}`;

    const fragment = document.createDocumentFragment();

    for (const style of filtered) {
      const isFav = state.favorites.has(style.id);
      const styledText = style.transform(effectiveText);

      const card = document.createElement('article');
      card.className = `style-card${isFav ? ' is-favorite' : ''}`;
      card.dataset.styleId = style.id;

      const header = document.createElement('div');
      header.className = 'card-header';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'card-title-group';

      const title = document.createElement('h2');
      title.className = 'card-name';
      title.textContent = style.name;

      const cat = document.createElement('span');
      cat.className = 'card-category';
      cat.textContent = CATEGORY_LABELS[style.category] || style.category;

      titleGroup.append(title, cat);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = `fav-btn${isFav ? ' active' : ''}`;
      favBtn.setAttribute('aria-label', isFav ? `Remove ${style.name} from favorites` : `Add ${style.name} to favorites`);
      favBtn.setAttribute('aria-pressed', String(isFav));
      favBtn.title = isFav ? 'Unpin favorite' : 'Pin to favorites';
      favBtn.textContent = isFav ? '★' : '☆';

      header.append(titleGroup, favBtn);

      const preview = document.createElement('div');
      preview.className = 'card-preview';
      preview.textContent = styledText;

      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-btn';
      copyBtn.textContent = 'Copy';

      actions.appendChild(copyBtn);
      card.append(header, preview, actions);
      fragment.appendChild(card);
    }

    dom.stylesGrid.appendChild(fragment);
  }

  /**
   * Fast in-place update when only the user's input text changes.
   */
  function updatePreviewsOnly() {
    const effectiveText = getEffectiveText();
    const styleMap = new Map(STYLES.map((s) => [s.id, s]));
    const cards = dom.stylesGrid.querySelectorAll('.style-card');

    cards.forEach((card) => {
      const style = styleMap.get(card.dataset.styleId);
      const preview = card.querySelector('.card-preview');
      if (style && preview) {
        preview.textContent = style.transform(effectiveText);
      }
    });
  }

  function shuffleStyles() {
    const arr = [...state.styleOrder];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    state.styleOrder = arr;
    renderGrid();
  }

  function setInputValue(value) {
    dom.nameInput.value = value;
    state.inputText = value;
    updateCounts();
    updatePreviewsOnly();
  }

  // --- Event Listeners ---
  dom.nameInput.addEventListener('input', (e) => {
    state.inputText = e.target.value;
    updateCounts();
    updatePreviewsOnly();
  });

  dom.clearBtn.addEventListener('click', () => {
    setInputValue('');
    dom.nameInput.focus();
  });

  dom.sampleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sample = btn.dataset.sample || '';
      setInputValue(sample);
      dom.nameInput.focus();
    });
  });

  dom.tabPills.forEach((tab) => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.category || 'all';
      state.activeCategory = category;

      dom.tabPills.forEach((pill) => {
        const active = pill === tab;
        pill.classList.toggle('active', active);
        pill.setAttribute('aria-selected', String(active));
      });

      renderGrid();
    });
  });

  dom.styleSearch.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderGrid();
  });

  dom.shuffleBtn.addEventListener('click', shuffleStyles);

  dom.resetFiltersBtn.addEventListener('click', () => {
    state.activeCategory = 'all';
    state.searchQuery = '';
    dom.styleSearch.value = '';
    dom.tabPills.forEach((pill) => {
      const active = pill.dataset.category === 'all';
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-selected', String(active));
    });
    renderGrid();
  });

  dom.themeToggle.addEventListener('click', toggleTheme);

  // Event delegation for Copy and Favorite buttons inside the grid
  dom.stylesGrid.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('.copy-btn');
    if (copyBtn) {
      const card = copyBtn.closest('.style-card');
      const preview = card ? card.querySelector('.card-preview') : null;
      if (!preview) return;

      const ok = await copyToClipboard(preview.textContent || '');
      if (ok) {
        if (copyBtn._resetTimer) {
          clearTimeout(copyBtn._resetTimer);
        }
        copyBtn.classList.add('copied');
        copyBtn.textContent = '✓ Copied!';
        copyBtn._resetTimer = setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.textContent = 'Copy';
        }, 1600);
      }
      return;
    }

    const favBtn = e.target.closest('.fav-btn');
    if (favBtn) {
      const card = favBtn.closest('.style-card');
      const styleId = card ? card.dataset.styleId : null;
      if (!styleId) return;

      if (state.favorites.has(styleId)) {
        state.favorites.delete(styleId);
      } else {
        state.favorites.add(styleId);
      }

      saveFavorites();
      updateTabCounts();
      renderGrid();
    }
  });

  // Initialize App
  initTheme();
  updateCounts();
  updateTabCounts();
  renderGrid();
})();
