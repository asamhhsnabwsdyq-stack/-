import type { Language, PuzzleCategory, PuzzleId, ThemeId, WorldId } from './types';

export interface Translations {
  appName: string;
  tagline: string;
  skipIntro: string;
  enterSanctuary: string;
  continuePlay: string;
  play: string;
  worlds: string;
  dailyChallenge: string;
  leaderboard: string;
  profile: string;
  settings: string;
  back: string;
  close: string;
  pause: string;
  resume: string;
  restart: string;
  hint: string;
  hintsLeft: string;
  resetCamera: string;
  hideHud: string;
  showHud: string;
  menu: string;
  nextRoom: string;
  replay: string;
  shareChallenge: string;
  challengeCopied: string;
  challengeBanner: string;
  targetToBeat: string;
  levelShort: string;
  xpLabel: string;
  starsLabel: string;
  streakLabel: string;
  roomsCleared: string;
  timeLabel: string;
  movesLabel: string;
  scoreLabel: string;
  bestLabel: string;
  newBest: string;
  beatFriend: string;
  friendHeldLead: string;
  victoryTitle: string;
  victorySubtitle: string;
  failureTitle: string;
  failureSubtitle: string;
  reasonOutOfLives: string;
  reasonTimeout: string;
  pausedTitle: string;
  dailySubtitle: string;
  dailyCompletedToday: string;
  dailyPlayNow: string;
  dailyDateLabel: string;
  offlineBadge: string;
  offlineNote: string;
  noRecordsYet: string;
  rankCol: string;
  playerCol: string;
  roomCol: string;
  timeCol: string;
  scoreCol: string;
  dateCol: string;
  allRoomsFilter: string;
  profileNameLabel: string;
  saveName: string;
  chamberTheme: string;
  unlockAtStars: string;
  activeTheme: string;
  equipTheme: string;
  achievementsTitle: string;
  graphicsQuality: string;
  graphicsLow: string;
  graphicsMedium: string;
  graphicsHigh: string;
  languageLabel: string;
  musicLabel: string;
  sfxLabel: string;
  reducedMotionLabel: string;
  onLabel: string;
  offLabel: string;
  resetProgress: string;
  resetConfirm: string;
  confirmYes: string;
  cancel: string;
  backendSetupTitle: string;
  backendSetupBody: string;
  roadmapNote: string;
  webglFallbackTitle: string;
  webglFallbackBody: string;
  hintButtonInfo: string;
  worldLocked: string;
  impossibleTag: string;
  controlsHintOrbit: string;
  controlsHintTap: string;
  categories: Record<PuzzleCategory, string>;
  worldsMeta: Record<WorldId, { name: string; desc: string }>;
  levelsMeta: Record<
    PuzzleId,
    {
      title: string;
      subtitle: string;
      objective: string;
      hints: string[];
    }
  >;
  themesMeta: Record<ThemeId, string>;
  achievementsMeta: Record<string, { title: string; desc: string }>;
  hudStatus: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'MIND TRAP',
    tagline: 'Nothing Is What It Seems.',
    skipIntro: 'Skip',
    enterSanctuary: 'Play Now',
    continuePlay: 'Continue',
    play: 'Play',
    worlds: 'Worlds',
    dailyChallenge: 'Daily Cipher',
    leaderboard: 'Records',
    profile: 'Profile',
    settings: 'Settings',
    back: 'Back',
    close: 'Close',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    hint: 'Hint',
    hintsLeft: 'Hints',
    resetCamera: 'Reset View',
    hideHud: 'Hide Bar',
    showHud: 'Show Bar',
    menu: 'Main Menu',
    nextRoom: 'Next Room',
    replay: 'Play Again',
    shareChallenge: 'Share Challenge',
    challengeCopied: 'Challenge link copied to clipboard.',
    challengeBanner: 'Friend Challenge',
    targetToBeat: 'Target to beat',
    levelShort: 'Lv.',
    xpLabel: 'XP',
    starsLabel: 'Stars',
    streakLabel: 'Streak',
    roomsCleared: 'Rooms Cleared',
    timeLabel: 'Time',
    movesLabel: 'Moves',
    scoreLabel: 'Score',
    bestLabel: 'Best',
    newBest: 'New Personal Best',
    beatFriend: 'You beat the challenge target!',
    friendHeldLead: 'Close run — try again to beat the target.',
    victoryTitle: 'Chamber Unlocked',
    victorySubtitle: 'Precision revealed what was hidden.',
    failureTitle: 'Trap Triggered',
    failureSubtitle: 'Take a breath and inspect the mechanism again.',
    reasonOutOfLives: 'The resonator lost harmonic sync.',
    reasonTimeout: 'The hourglass ran out before the echo completed.',
    pausedTitle: 'Paused',
    dailySubtitle: 'A fresh seeded 4-ring Chrono-Cipher generated for today.',
    dailyCompletedToday: 'Completed today',
    dailyPlayNow: 'Enter Daily Chamber',
    dailyDateLabel: 'Today',
    offlineBadge: 'Offline Local Save',
    offlineNote:
      'All progress, XP, stars, and personal records are stored locally on this device. Connect Firebase for live cross-device cloud saves and global leaderboards.',
    noRecordsYet: 'Complete a room to record your first time here.',
    rankCol: '#',
    playerCol: 'Player',
    roomCol: 'Room',
    timeCol: 'Time',
    scoreCol: 'Score',
    dateCol: 'Date',
    allRoomsFilter: 'All Rooms',
    profileNameLabel: 'Display Name',
    saveName: 'Save',
    chamberTheme: 'Chamber Lighting Theme',
    unlockAtStars: 'Requires {n} stars',
    activeTheme: 'Active',
    equipTheme: 'Apply',
    achievementsTitle: 'Achievements',
    graphicsQuality: 'Graphics Quality',
    graphicsLow: 'Battery Saver',
    graphicsMedium: 'Balanced',
    graphicsHigh: 'High Detail',
    languageLabel: 'Language',
    musicLabel: 'Ambient Drone',
    sfxLabel: 'Sound Effects',
    reducedMotionLabel: 'Reduced Motion',
    onLabel: 'On',
    offLabel: 'Off',
    resetProgress: 'Reset All Progress',
    resetConfirm: 'Erase all saved stars, XP, and records?',
    confirmYes: 'Erase',
    cancel: 'Cancel',
    backendSetupTitle: 'Cloud Sync & Native Export Notes',
    backendSetupBody:
      'This interactive vertical slice runs 100% locally in WebGL with offline save storage. To enable global Firebase leaderboards and Unity 6 Android/iOS builds, provision a Firebase project (Auth + Firestore) and import the puzzle specs, audio recipes, and JSON progress schema into your Unity 6 URP project.',
    roadmapNote: 'Vertical Slice · 6 Playable Chambers (5 Worlds + Daily)',
    webglFallbackTitle: '3D Renderer Unavailable',
    webglFallbackBody: 'WebGL context was interrupted or is disabled on this device. Reload the page to restore the 3D chamber.',
    hintButtonInfo: 'Free optional hint — no forced ads.',
    worldLocked: 'Complete the previous room first',
    impossibleTag: 'The Impossible Room',
    controlsHintOrbit: 'Drag to orbit · Scroll/Pinch to zoom',
    controlsHintTap: 'Tap 3D objects to interact',
    categories: {
      pattern: 'Pattern',
      perception: 'Optical Illusion',
      logic: 'Logic',
      memory: 'Speed & Memory',
      impossible: 'Rule Breaker',
      daily: 'Daily Seed',
    },
    worldsMeta: {
      beginning: {
        name: 'The Beginning',
        desc: 'Foundational conduit alignment and tactile mechanisms.',
      },
      illusions: {
        name: 'Optical Illusions',
        desc: 'Shift your viewpoint until chaos resolves into truth.',
      },
      logic: {
        name: 'Logic Lab',
        desc: 'Weigh, deduce, and balance sealed quantum artifacts.',
      },
      speed: {
        name: 'Speed Mind',
        desc: 'Follow ascending tones and strike before time collapses.',
      },
      master: {
        name: 'The Impossible Room',
        desc: 'Question every rule, fixture, and decoy in the chamber.',
      },
    },
    levelsMeta: {
      'triad-lock': {
        title: 'The Triad Lock',
        subtitle: 'World 1 · Alignment',
        objective: 'Tap each rotating ring to align all three luminous channels with the golden axis pillar.',
        hints: [
          'The golden floor seam marks the exact axis every ring must point toward.',
          'Each tap rotates a ring 60°. Work from the outer ring inward.',
          'Match all three cobalt conduits straight toward the bright front marker.',
        ],
      },
      'hidden-angle': {
        title: 'The Hidden Angle',
        subtitle: 'World 2 · Perspective',
        objective: 'Drag around the chamber to align the scattered floating fragments into a single golden key.',
        hints: [
          'Keep your eye on the floor prism shadow — it points toward the hidden viewing side.',
          'Orbit gently right and raise or lower your eye level until the resonance bar climbs.',
          'Approach the golden beacon angle and hold steady; the pieces will snap into place.',
        ],
      },
      'quantum-balance': {
        title: 'The Quantum Balance',
        subtitle: 'World 3 · Deduction',
        objective: 'Place energy weights onto the right pan until the balance beam locks dead level.',
        hints: [
          'Click any numbered cylinder on the front rack to move it onto or off the right pan.',
          'Watch the beam tilt and the needle gauge: Too Heavy means remove mass, Too Light means add mass.',
          'Combine weights systematically (like 8, 5, 3, 2, 1) to pinpoint the mystery core mass.',
        ],
      },
      'echo-matrix': {
        title: 'Echo Matrix',
        subtitle: 'World 4 · Memory',
        objective: 'Watch and listen as the six crystal pads light up, then repeat the sequence across three rounds.',
        hints: [
          'Each pad has a unique color, musical pitch, and carved geometric icon.',
          'Wait until the glowing chime sequence finishes before tapping the pads.',
          'Round 1 has 3 steps, Round 2 has 4, and Round 3 has 5. Pace yourself calmly.',
        ],
      },
      'impossible-room': {
        title: 'Nothing Is What It Seems',
        subtitle: 'World 5 · The Impossible Room',
        objective: 'Unlock all three seals on the Exit Vault. Do not trust the obvious.',
        hints: [
          'Seal 1: Have you actually looked behind the central pedestal? Orbit 180°.',
          'Seal 2: Click the overhead hanging lamp fixture to shift the room into UV light, revealing a floor sigil.',
          'Seal 3: That giant red "DECOY" button hides something underneath — keep tapping it boldly (3 times).',
        ],
      },
      'daily-cipher': {
        title: 'Chrono Cipher',
        subtitle: 'Daily Global Seed',
        objective: 'Align all four seeded conduit rings along the golden axis to lock in today’s streak.',
        hints: [
          'Every ring snaps in 60° increments around the vertical axis.',
          'Align the outer ring first so the beam anchors visually, then step inward.',
          'You can replay anytime to sharpen your personal daily record.',
        ],
      },
    },
    themesMeta: {
      obsidian: 'Obsidian Indigo',
      cobalt: 'Cobalt Horizon',
      amethyst: 'Violet Prism',
      auric: 'Golden Sanctuary',
    },
    achievementsMeta: {
      'first-light': {
        title: 'First Light',
        desc: 'Complete your very first puzzle chamber.',
      },
      'sharp-eye': {
        title: 'True Perspective',
        desc: 'Solve The Hidden Angle optical illusion.',
      },
      'balanced-mind': {
        title: 'Equilibrium',
        desc: 'Balance the sealed core in Logic Lab.',
      },
      'echo-master': {
        title: 'Perfect Echo',
        desc: 'Complete all three rounds of Echo Matrix.',
      },
      'rule-breaker': {
        title: 'Rule Breaker',
        desc: 'Discover all three secrets in The Impossible Room.',
      },
      'daily-spark': {
        title: 'Daily Ritual',
        desc: 'Complete a seeded Daily Cipher chamber.',
      },
      'star-collector': {
        title: 'Radiant Mind',
        desc: 'Earn 10 or more total stars.',
      },
      'perfectionist': {
        title: 'Pure Precision',
        desc: 'Earn 3 stars on any chamber.',
      },
    },
    hudStatus: {
      alignRings: 'Align channels to the golden axis',
      ringsAligned: 'Aligned',
      orbitToAlign: 'Orbit camera to align fragments',
      gettingClose: 'Resonance rising',
      veryClose: 'Almost locked',
      alignedSnap: 'Perspective locked',
      scaleBalanced: 'Equilibrium achieved',
      scaleTooLight: 'Right pan is too light',
      scaleTooHeavy: 'Right pan is too heavy',
      scaleEmpty: 'Select weights to begin',
      watchSequence: 'Watch the sequence',
      yourTurn: 'Repeat the sequence',
      roundCleared: 'Round cleared',
      mistakeRetry: 'Sync slipped — watch again',
      impossibleIntro: 'Unlock the three vault seals',
      lockFound: 'Seal opened',
      uvRevealed: 'UV mode active — find the floor sigil',
      decoyShake1: 'That button did something...',
      decoyShake2: 'One more press might break it',
      decoyOpened: 'Hidden golden core revealed!',
    },
  },
  ar: {
    appName: 'فخ العقل',
    tagline: 'لا شيء كما يبدو.',
    skipIntro: 'تخطي',
    enterSanctuary: 'ابدأ اللعب',
    continuePlay: 'متابعة',
    play: 'العب',
    worlds: 'العوالم',
    dailyChallenge: 'شفرة اليوم',
    leaderboard: 'السجلات',
    profile: 'الملف الشخصي',
    settings: 'الإعدادات',
    back: 'رجوع',
    close: 'إغلاق',
    pause: 'إيقاف مؤقت',
    resume: 'استئناف',
    restart: 'إعادة',
    hint: 'تلميح',
    hintsLeft: 'تلميحات',
    resetCamera: 'إعادة الكاميرا',
    hideHud: 'إخفاء الشريط',
    showHud: 'إظهار الشريط',
    menu: 'القائمة الرئيسية',
    nextRoom: 'الغرفة التالية',
    replay: 'العب مجدداً',
    shareChallenge: 'شارك التحدي',
    challengeCopied: 'تم نسخ رابط التحدي إلى الحافظة.',
    challengeBanner: 'تحدي صديق',
    targetToBeat: 'الهدف المطلوب',
    levelShort: 'مستوى',
    xpLabel: 'خبرة',
    starsLabel: 'نجوم',
    streakLabel: 'سلسلة',
    roomsCleared: 'الغرف المحلولة',
    timeLabel: 'الوقت',
    movesLabel: 'الحركات',
    scoreLabel: 'النقاط',
    bestLabel: 'الأفضل',
    newBest: 'رقم قياسي شخصي جديد',
    beatFriend: 'تجاوزت هدف صديقك بنجاح!',
    friendHeldLead: 'محاولة قريبة — أعد اللعب لتجاوز الهدف.',
    victoryTitle: 'تم فتح الغرفة',
    victorySubtitle: 'الدقة كشفت ما كان مخفياً.',
    failureTitle: 'انطلق الفخ',
    failureSubtitle: 'خذ نفساً وأعد فحص الآلية بهدوء.',
    reasonOutOfLives: 'فقد الرنّان تزامنه الصوتي.',
    reasonTimeout: 'انتهى الوقت قبل إتمام التتابع.',
    pausedTitle: 'إيقاف مؤقت',
    dailySubtitle: 'لغز Chrono Cipher يومي مكوّن من أربع حلقات برمز تاريخ اليوم.',
    dailyCompletedToday: 'مكتمل اليوم',
    dailyPlayNow: 'ادخل غرفة اليوم',
    dailyDateLabel: 'اليوم',
    offlineBadge: 'حفظ محلي بدون إنترنت',
    offlineNote:
      'يتم حفظ جميع النجوم ونقاط الخبرة والسجلات محلياً على هذا الجهاز. اربط Firebase لتفعيل المزامنة السحابية واللوحة العالمية.',
    noRecordsYet: 'أكمل غرفة لتسجيل أول نتيجة لك هنا.',
    rankCol: '#',
    playerCol: 'اللاعب',
    roomCol: 'الغرفة',
    timeCol: 'الوقت',
    scoreCol: 'النقاط',
    dateCol: 'التاريخ',
    allRoomsFilter: 'كل الغرف',
    profileNameLabel: 'الاسم الظاهر',
    saveName: 'حفظ',
    chamberTheme: 'سمة إضاءة الغرفة',
    unlockAtStars: 'يتطلب {n} نجمة',
    activeTheme: 'مفعّلة',
    equipTheme: 'تطبيق',
    achievementsTitle: 'الإنجازات',
    graphicsQuality: 'جودة الرسومات',
    graphicsLow: 'توفير الطاقة',
    graphicsMedium: 'متوازنة',
    graphicsHigh: 'جودة عالية',
    languageLabel: 'اللغة',
    musicLabel: 'الصوت المحيطي',
    sfxLabel: 'المؤثرات الصوتية',
    reducedMotionLabel: 'تقليل الحركة',
    onLabel: 'تشغيل',
    offLabel: 'إيقاف',
    resetProgress: 'مسح جميع البيانات',
    resetConfirm: 'هل تريد مسح كل النجوم والخبرة والسجلات؟',
    confirmYes: 'مسح',
    cancel: 'إلغاء',
    backendSetupTitle: 'ملاحظات المزامنة السحابية والتصدير',
    backendSetupBody:
      'تعمل هذه النسخة التفاعلية بالكامل محلياً عبر WebGL مع حفظ دون إنترنت. لتفعيل لوحات الصدارة العالمية بـ Firebase وتصدير تطبيقات Unity 6 لأندرويد وiOS، يمكنك ربط مشروع Firebase (Auth + Firestore) واستيراد مواصفات الغرف وبيانات التقدم.',
    roadmapNote: 'النسخة الأساسية · 6 غرف قابلة للعب (5 عوالم + لغز يومي)',
    webglFallbackTitle: 'الرسوم ثلاثية الأبعاد غير متاحة',
    webglFallbackBody: 'انقطع سياق WebGL أو تم تعطيله. أعد تحميل الصفحة لاستعادة الغرفة.',
    hintButtonInfo: 'تلميح اختياري مجاني — بدون إعلانات إجبارية.',
    worldLocked: 'أكمل الغرفة السابقة أولاً',
    impossibleTag: 'الغرفة المستحيلة',
    controlsHintOrbit: 'اسحب للتدوير · كبّر/صغّر للرؤية',
    controlsHintTap: 'المس العناصر ثلاثية الأبعاد للتفاعل',
    categories: {
      pattern: 'الأنماط',
      perception: 'خداع بصري',
      logic: 'المنطق',
      memory: 'السرعة والذاكرة',
      impossible: 'كسر القواعد',
      daily: 'تحدي يومي',
    },
    worldsMeta: {
      beginning: {
        name: 'البداية',
        desc: 'محاذاة القنوات الأساسية وآليات اللمس الواضحة.',
      },
      illusions: {
        name: 'الأوهام البصرية',
        desc: 'غيّر زاوية الرؤية حتى تتحول الفوضى إلى حقيقة.',
      },
      logic: {
        name: 'مختبر المنطق',
        desc: 'زن واستنتج ووازن النواة الكمية المغلقة.',
      },
      speed: {
        name: 'سرعة العقل',
        desc: 'تتبع النغمات المتصاعدة قبل انتهاء الوقت.',
      },
      master: {
        name: 'الغرفة المستحيلة',
        desc: 'شكّك في كل قاعدة ومصباح وزر داخل الغرفة.',
      },
    },
    levelsMeta: {
      'triad-lock': {
        title: 'القفل الثلاثي',
        subtitle: 'العالم 1 · المحاذاة',
        objective: 'المس كل حلقة دوّارة لمحاذاة القنوات المضيئة الثلاث مع المحور الذهبي.',
        hints: [
          'الخط الذهبي على الأرضية يشير إلى الاتجاه الصحيح لجميع الحلقات.',
          'كل لمسة تدير الحلقة بمقدار 60 درجة. ابدأ من الحلقة الخارجية.',
          'طابق القنوات الزرقاء الثلاث باتجاه العلامة الذهبية الأمامية.',
        ],
      },
      'hidden-angle': {
        title: 'الزاوية الخفية',
        subtitle: 'العالم 2 · المنظور',
        objective: 'اسحب الكاميرا حول الغرفة حتى تتشكل القطع العائمة على هيئة مفتاح ذهبي واحد.',
        hints: [
          'راقب ظل المنشور على الأرضية — إنه يلمّح إلى زاوية الرؤية الصحيحة.',
          'دُر بالكاميرا بهدوء وعدّل الارتفاع حتى يرتفع مؤشر التناغم.',
          'اقترب من الزاوية الذهبية وثبّت نظرك لتنطبق القطع معاً تلقائياً.',
        ],
      },
      'quantum-balance': {
        title: 'الميزان الكمي',
        subtitle: 'العالم 3 · الاستنتاج',
        objective: 'ضع أسطوانات الطاقة في الكفة اليمنى حتى يتزن الميزان تماماً.',
        hints: [
          'اضغط على أي أسطوانة مرقّمة في الأمام لإضافتها أو إزالتها من الكفة اليمنى.',
          'راقب ميل الميزان والمؤشر: أثقل يعني أنقص وزناً، وأخف يعني أضف وزناً.',
          'اجمع الأوزان بذكاء (1، 2، 3، 5، 8) لاكتشاف كتلة النواة السرية.',
        ],
      },
      'echo-matrix': {
        title: 'مصفوفة الصدى',
        subtitle: 'العالم 4 · الذاكرة',
        objective: 'راقب واستمع لتسلسل البلورات الست ثم أعد الضغط عليها خلال ثلاث جولات.',
        hints: [
          'لكل بلورة لون خاص ونغمة موسيقية ورمز هندسي مميز.',
          'انتظر حتى ينتهي العرض المضيء تماماً قبل بدء الضغط.',
          'الجولة الأولى 3 خطوات، الثانية 4، والثالثة 5 خطوات.',
        ],
      },
      'impossible-room': {
        title: 'لا شيء كما يبدو',
        subtitle: 'العالم 5 · الغرفة المستحيلة',
        objective: 'افتح الأقفال الثلاثة على بوابة الخروج. لا تثق بما يبدو واضحاً.',
        hints: [
          'القفل الأول: هل نظرت خلف المنصة المركزية؟ أدر الكاميرا 180 درجة.',
          'القفل الثاني: اضغط على مصباح السقف المعلّق لتفعيل الأشعة فوق البنفسجية وكشف الرمز الأرضي.',
          'القفل الثالث: ذلك الزر الأحمر الضخم يخفي سراً تحته — اضغطه بثبات 3 مرات.',
        ],
      },
      'daily-cipher': {
        title: 'شفرة الزمن',
        subtitle: 'تحدي اليوم',
        objective: 'قم بمحاذاة أربع حلقات طاقة مع المحور الذهبي لإكمال سلسلة اليوم.',
        hints: [
          'كل حلقة تدور بمقدار 60 درجة حول المحور الرأسي.',
          'اضبط الحلقة الخارجية أولاً لتثبيت الاتجاه ثم انتقل للداخل.',
          'يمكنك إعادة الغرفة في أي وقت لتحسين رقمك اليومي.',
        ],
      },
    },
    themesMeta: {
      obsidian: 'أوبسيديان نيلي',
      cobalt: 'أفق الكوبالت',
      amethyst: 'منشور البنفسج',
      auric: 'الملاذ الذهبي',
    },
    achievementsMeta: {
      'first-light': {
        title: 'الضوء الأول',
        desc: 'أكمل أول غرفة لغز لك.',
      },
      'sharp-eye': {
        title: 'البصيرة الحقيقية',
        desc: 'احلّ وهم الزاوية الخفية البصري.',
      },
      'balanced-mind': {
        title: 'الاتزان',
        desc: 'وازِن النواة السرية في مختبر المنطق.',
      },
      'echo-master': {
        title: 'صدى مثالي',
        desc: 'أكمل الجولات الثلاث في مصفوفة الصدى.',
      },
      'rule-breaker': {
        title: 'كاسر القواعد',
        desc: 'اكتشف الأسرار الثلاثة في الغرفة المستحيلة.',
      },
      'daily-spark': {
        title: 'طقس يومي',
        desc: 'أكمل غرفة شفرة الزمن اليومية.',
      },
      'star-collector': {
        title: 'عقل متألق',
        desc: 'اجمع 10 نجوم أو أكثر.',
      },
      'perfectionist': {
        title: 'دقة خالصة',
        desc: 'احصل على 3 نجوم في أي غرفة.',
      },
    },
    hudStatus: {
      alignRings: 'حاذِ القنوات مع المحور الذهبي',
      ringsAligned: 'متوازنة',
      orbitToAlign: 'أدر الكاميرا لمحاذاة القطع',
      gettingClose: 'التناغم يزداد',
      veryClose: 'اقتربت جداً',
      alignedSnap: 'تم تثبيت المنظور',
      scaleBalanced: 'تم تحقيق الاتزان',
      scaleTooLight: 'الكفة اليمنى أخف',
      scaleTooHeavy: 'الكفة اليمنى أثقل',
      scaleEmpty: 'اختر أوزاناً للبدء',
      watchSequence: 'راقب التسلسل',
      yourTurn: 'كرر التسلسل الآن',
      roundCleared: 'اكتملت الجولة',
      mistakeRetry: 'انكسر التزامن — شاهد مجدداً',
      impossibleIntro: 'افتح الأقفال الثلاثة للبوابة',
      lockFound: 'تم فتح قفل',
      uvRevealed: 'وضع الأشعة مفعّل — ابحث عن الرمز الأرضي',
      decoyShake1: 'هذا الزر أحدث شيئاً ما...',
      decoyShake2: 'ضغطة أخرى قد تكشف ما تحته',
      decoyOpened: 'تم كشف النواة الذهبية المخفية!',
    },
  },
};

export function getDir(lang: Language): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}
