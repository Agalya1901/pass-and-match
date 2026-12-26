export type UiLang = 'en' | 'ta';

const UI_LANG_KEY = 'pass_match_ui_lang';

export function readSavedUiLang(): UiLang {
  try {
    return localStorage.getItem(UI_LANG_KEY) === 'ta' ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}

export function saveUiLang(lang: UiLang): void {
  try {
    localStorage.setItem(UI_LANG_KEY, lang);
  } catch {
    // Ignore storage quota / privacy errors
  }
}

const TAMIL_CATEGORY_NAMES: Record<string, string> = {
  Movies: 'படங்கள்',
  Actors: 'நடிகர்கள்',
  Colors: 'நிறங்கள்',
  Foods: 'உணவுகள்',
  Sports: 'விளையாட்டு',
  Places: 'இடங்கள்',
  Animals: 'விலங்குகள்',
  Songs: 'பாடல்கள்',
  Custom: 'விருப்பம்'
};

export function categoryLabel(category: string, lang: UiLang): string {
  if (lang === 'en') return category;
  if (category.startsWith('Custom:')) {
    const rest = category.slice('Custom:'.length).trim();
    return rest ? `விருப்பம்: ${rest}` : 'விருப்பம்';
  }
  return TAMIL_CATEGORY_NAMES[category] || category;
}

export function ordinalLabel(n: number, lang: UiLang): string {
  if (lang === 'ta') return `${n}வது`;
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

const EN = {
  tagline: 'PASS · JET · WIN',
  sound: 'Sound',
  muted: 'Muted',
  muteAria: 'Mute game sounds',
  unmuteAria: 'Unmute game sounds',
  switchLangAria: 'Switch language to Tamil',
  langButtonText: 'தமிழ்',
  live: 'Live',
  reconnecting: 'Reconnecting…',
  heroEyebrow: 'THE PARTY GAME',
  heroTitle1: 'Pass the chits.',
  heroTitle2: 'Call JET! & stack hands.',
  heroIntroBefore: 'Sit in a circle, pass papers one by one, match 3 to 6 identical words, call ',
  heroIntroJet: 'JET!',
  heroIntroAfter: ' first, and race to place hands for 2nd, 3rd, 4th & 5th!',
  sentInAppInvite: 'sent you an in-app invite!',
  roomCodeLabelShort: 'Room Code:',
  inLobbySuffix: 'in lobby',
  joinNow: 'Join Now',
  dismiss: 'Dismiss',
  appTitle: 'PASS & MATCH',
  appDownloadDescBefore: 'Download / install the app on your device, then enter Room Code ',
  appDownloadDescAfter: ' below to join!',
  downloadApp: 'Download App',
  installApp: 'Install App',
  yourNameLabel: 'Your name',
  yourNamePlaceholder: 'Enter your name',
  startNewGame: 'Start a New Game',
  startNewGameSub: 'Play against AI bots (choose 2–5 bots inside)',
  createRoom: 'Create a Room',
  createRoomSub: 'Get a room code & invite friends',
  enterRoomCodeToJoin: 'Enter room code to join',
  orJoinWithCode: 'Or join with a room code',
  codePlaceholder: 'CODE',
  joinRoom: 'Join room',
  howToPlay: 'HOW TO PLAY',
  how1: '1. Sit in circle order & pass 1 paper at a time',
  how2: '2. Collect 3–6 matching papers & tap JET! first',
  how3: '3. Others race to put hands for 2nd, 3rd, 4th…',
  how4: '4. Marks written under each name across rounds',
  soloMode: 'SOLO MODE',
  quickGameTitle: 'Quick Game vs AI Bots',
  roomCodeEyebrow: 'ROOM CODE',
  roundPrefix: 'Round',
  cardsSuffix: 'Cards',
  copyCode: 'Copy code',
  copied: 'Copied!',
  copyLink: 'Copy link',
  linkCopied: 'Link copied!',
  circleSeating: 'Circle Seating',
  youTag: '(You)',
  ptsUnit: 'pts',
  papersUnit: 'papers',
  wordReady: 'WORD READY',
  typing: 'TYPING…',
  shufflerBadge: 'SHUFFLER',
  turnBadge: 'TURN',
  nextBadge: 'NEXT',
  inviteFriends: 'Invite Friends',
  codePrefix: 'Code:',
  alreadyHasApp: 'Already has PASS & MATCH app',
  sendCodeSub: 'Send the room code directly inside the app:',
  sendCodeBtn: 'Send Code',
  noFriendsOnline:
    'No friends on the home screen right now. Once they open the app and type their name, you can send the code here.',
  doesNotHaveApp: "Doesn't have the app yet",
  waShareSub: 'Share via WhatsApp with the PASS & MATCH app link above and room code below:',
  waAppSub: 'Download / Open App & Enter Code',
  sendOnWhatsApp: 'Send on WhatsApp',
  readyForRound: (r: number) => `Ready for Round ${r}?`,
  setupSub: (players: number, cards: number) =>
    `Choose how many cards to match, pick a category, and enter ${players} unique words (${cards} papers each = ${players * cards} papers total).`,
  aiBotsLabel: (bots: number, total: number) => `AI Bots (${bots} bots + you = ${total} players)`,
  botsBtn: (n: number) => `${n} Bots`,
  step1Cards: '1. Cards to match per player',
  step2Category: '2. Category',
  eachWritesWord: 'Each player writes 1 word',
  hostWritesAll: 'Host writes all',
  autoPick: (cat: string) => `Auto-pick ${cat}`,
  customTopicLabel: 'Custom topic name (English / தமிழ், optional)',
  customTopicPlaceholder: 'e.g. Classic Tamil Movies / தமிழ் படங்கள்',
  submitSecretWord: (cat: string, isCustom: boolean) =>
    `3. Submit your 1 secret ${isCustom ? 'word' : `${cat} word`}`,
  playersReadyCount: (done: number, total: number) => `${done} / ${total} players ready`,
  typeOneWordPlaceholder: (cat: string) => `Type 1 ${cat} word (English / தமிழ்)`,
  updateWord: 'Update Word',
  submitWord: 'Submit Word',
  wordLockedIn: 'Your word is locked in:',
  enterDiffWords: (n: number, cat: string, isCustom: boolean) =>
    `3. Enter ${n} different ${isCustom ? 'words' : `${cat} names`} (English or தமிழ்)`,
  sampleEn: 'Sample (EN)',
  sampleTa: 'Sample (தமிழ்)',
  clear: 'Clear',
  wordsCount: (done: number, total: number) => `${done} / ${total} words`,
  wordSlotPlaceholder: (n: number) => `Word #${n} (EN / தமிழ்)`,
  duplicateWordsWarn: 'Duplicate words detected — every word must be unique.',
  marksStepLabel: (n: number) => `4. Marks by hand placement (${n} players)`,
  waitingMinPlayers: 'Waiting for at least 2 players…',
  shuffleAndStart: (r: number) => `Shuffle papers & start Round ${r}`,
  enoughShowFinal: 'Enough — Finish & Show Final Winners',
  categoryLabelPrefix: 'Category:',
  guestEnterOneWord: (cat: string, isCustom: boolean) =>
    `Enter your 1 secret ${isCustom ? 'word' : `${cat} word`} (English / தமிழ்)`,
  guestTypeWordPlaceholder: (cat: string) => `Type 1 ${cat} word`,
  waitingForHostRound: (shuffler: string, r: number) =>
    `Waiting for ${shuffler} to shuffle & start Round ${r}…`,
  roundShufflerBanner: (r: number, name: string, isMe: boolean) =>
    isMe
      ? `Round ${r}: Your turn to shuffle & deal the chits!`
      : `Round ${r} Shuffler: ${name} (shuffles & passes 1st)`,
  nextShufflerNote: (nextR: number, name: string, isMe: boolean) =>
    isMe
      ? `Next (Round ${nextR}): You will shuffle & deal.`
      : `Next shuffler (Round ${nextR}): ${name}`,
  shufflingEyebrow: (r: number) => `SHUFFLING CHITS · ROUND ${r}`,
  shufflingTitle: (total: number) => `Shaking all ${total} papers in hand…`,
  shufflingTitleFor: (name: string, isMe: boolean, total: number) =>
    isMe ? `You are shaking all ${total} papers in hand…` : `${name} is shaking all ${total} papers in hand…`,
  shufflingSub: (players: number, cards: number) =>
    `Mixing ${players} unique words × ${cards} copies and dealing ${cards} papers to each player…`,
  matchingBannerTitle: (count: number, word: string | null) =>
    `${count} MATCHING PAPERS: “${word ?? ''}”!`,
  matchingBannerSub: (count: number) =>
    `You hold ${count} matching papers — slam your hand and call JET now!`,
  callJetBtn: 'CALL JET!',
  turnExtraCardMatch: (count: number, word: string | null, nextName: string) =>
    `YOUR TURN — You matched ${count} × “${word ?? ''}”! Pass 1 extra paper to ${nextName} first, then call JET!`,
  turnHurry: (nextName: string) => `HURRY! Pass one paper to ${nextName} now!`,
  turnYours: (nextName: string) => `YOUR TURN — select one paper to pass to ${nextName}`,
  turnWaitingQuickly: (activeName: string) => `Waiting for ${activeName} to pass quickly…`,
  turnOther: (activeName: string, nextName: string) =>
    `${activeName} is choosing a paper to pass to ${nextName}…`,
  nextPlayerFallback: 'the next player',
  nextPlayerShort: 'next player',
  yourPapers: 'Your papers',
  tapToOpenChits: (left: number) =>
    `Tap folded ${left === 1 ? 'chit' : 'chits'} to open (${left} left)`,
  passesPrefix: 'Passes:',
  newTag: 'NEW',
  chitLabel: (n: number) => `Chit #${n}`,
  tapToOpen: 'Tap to open',
  openChitsFirst: (left: number) => `Open all chits first (${left} left)`,
  passSelectedPaper: (nextName: string) => `Pass selected paper to ${nextName}`,
  reminderTitle: 'Quickly pass the chits!',
  reminderBodyUnopened: (left: number) =>
    `Your 15 seconds are up — open your remaining ${left} folded ${left === 1 ? 'chit' : 'chits'} and pass one now!`,
  reminderBodyOpened: (nextName: string) =>
    `Your 15 seconds are up — pick one chit from your hand and pass it to ${nextName}!`,
  reminderBtn: 'Pass a chit now',
  passedPaperLine: (from: string, to: string) => `${from} passed a paper to ${to}.`,
  youReceivedWord: (word: string) => ` You received “${word}”.`,
  papersDealtTap: 'Papers dealt! Tap each chit to open it.',
  jetCalledEyebrow: (count: number, word: string) => `JET CALLED! · ${count} × ${word}`,
  calledJetHeading: (name: string) => `${name} called JET!`,
  putHandInstruction: 'Put your hand on the stack as fast as you can for 2nd, 3rd, 4th place!',
  putHandNow: 'PUT YOUR HAND NOW!',
  tapOrSpace: 'Tap or press Spacebar',
  handPlacedRank: (rankStr: string) => `You placed your hand in ${rankStr} place! Waiting for the rest…`,
  handStackOrder: 'Hand Stack Order',
  jetTag: 'JET!',
  placedHandTag: 'Placed hand',
  lockFinishRound: 'Lock remaining players & finish round',
  roundCompleteEyebrow: (r: number, passes: number) => `ROUND ${r} COMPLETE · ${passes} PASSES`,
  youWonRound: (r: number) => `You won Round ${r}!`,
  calledJetFirst: (name: string) => `${name} called JET first!`,
  matchedSummary: (count: number, word: string) =>
    `Matched ${count} ${word} papers. Hand-stack results & marks:`,
  roundHandStackPlacement: (r: number) => `Round ${r} Hand-Stack Placement`,
  calledJetDetail: 'Called JET!',
  lastHandDetail: 'Last hand',
  stackedHandDetail: 'Stacked hand',
  finalHandsTitle: 'Final hands',
  nextRoundBtn: (nextR: number) => `Next Round (Round ${nextR})`,
  enoughFinalizeMarks: 'Enough — Finalize & Calculate Marks',
  waitingHostNextRound: (host: string, nextR: number) =>
    `Waiting for ${host} to start Round ${nextR} or finalize the match…`,
  finalScoreSheetEyebrow: (count: number) =>
    `FINAL SCORE SHEET · ${count} ${count === 1 ? 'ROUND' : 'ROUNDS'} PLAYED`,
  overallFirstHeading: (name?: string) => (name ? `${name} is 1st Overall!` : 'Final Standings'),
  marksTalliedSub: "Marks tallied under each player's name across all rounds.",
  winnerRankTitle: (rankStr: string, name: string) => `${rankStr} Winner — ${name}`,
  jetWinsSub: (wins: number) => `${wins} JET ${wins === 1 ? 'win' : 'wins'}`,
  startBrandNewMatch: 'Start Brand New Match (Reset Marks)',
  waitingHostNewMatch: (host: string) => `Waiting for ${host} to start a new match…`,
  pausedDefault: 'A player disconnected. The game is paused.',
  returnRoomLobby: 'Return room to lobby',
  finalizeCalculateMarks: 'Finalize & Calculate Marks',
  exitGame: 'Exit game',
  leaveRoom: 'Leave room',
  footerNote: 'Made for good friends & great game nights.',
  marksPaperSheet: 'Marks Paper Sheet',
  finalResultStamp: 'FINAL RESULT',
  roundCol: 'Round',
  playerCol: (n: number) => `Player ${n}`,
  totalCol: 'Total',
  winnerCol: 'Winner',
  standingCol: 'Standing',
  championPill: '1st Overall Champion',
  championWonHeadline: (name: string) => `${name} (You) Won!`,
  championStats: (pts: number, wins: number) =>
    `${pts} Total Points · ${wins} JET ${wins === 1 ? 'Win' : 'Wins'}`,
  burstCrackersAgain: 'Burst Crackers Again',
  errEnterNameFirst: 'Enter your name first.',
  errEnterNameAndCode: 'Enter your name and 5-character room code.',
  errEnterNameThenJoin: 'Enter your name above, then tap Join room!',
  errEnterOneWordFirst: 'Enter your 1 word first.',
  errSelectOnePaper: 'Select one paper from your hand to pass.',
  inviteSentTo: (name: string) => `Room code sent in-app to ${name}!`,
  installedHint: 'PASS & MATCH installed! Open it and enter your room code.',
  installManualHint:
    'To install on your device: open your browser menu and tap "Install app" or "Add to Home Screen".'
};

const TA: typeof EN = {
  tagline: 'பாஸ் · ஜெட் · வின்',
  sound: 'ஒலி',
  muted: 'அமைதி',
  muteAria: 'விளையாட்டு ஒலியை நிறுத்து',
  unmuteAria: 'விளையாட்டு ஒலியை இயக்கு',
  switchLangAria: 'Switch language to English',
  langButtonText: 'EN',
  live: 'நேரலை',
  reconnecting: 'இணைக்கிறது…',
  heroEyebrow: 'நண்பர்கள் விளையாட்டு',
  heroTitle1: 'சீட்டைப் பாஸ் பண்ணுங்க.',
  heroTitle2: 'ஜெட்! சொல்லி கை வைங்க.',
  heroIntroBefore:
    'சுற்றாக உட்கார்ந்து, ஒவ்வொரு சீட்டாகப் பாஸ் பண்ணி, ஒரே மாதிரியான 3 முதல் 6 வார்த்தைகளைச் சேர்த்து, முதலில் ',
  heroIntroJet: 'ஜெட்!',
  heroIntroAfter: ' சொல்லுங்க; அடுத்து 2வது, 3வது, 4வது, 5வது இடங்களுக்குக் கை வைங்க!',
  sentInAppInvite: 'உங்களுக்கு ஆப்பில் அழைப்பு அனுப்பியுள்ளார்!',
  roomCodeLabelShort: 'ரூம் கோடு:',
  inLobbySuffix: 'பேர் லாபியில்',
  joinNow: 'உடனே சேரவும்',
  dismiss: 'மூடு',
  appTitle: 'PASS & MATCH',
  appDownloadDescBefore: 'உங்கள் போனில் ஆப்பை டவுன்லோட் / இன்ஸ்டால் செய்து, கீழே உள்ள ரூம் கோடு ',
  appDownloadDescAfter: '-ஐப் போட்டு சேரவும்!',
  downloadApp: 'ஆப் டவுன்லோட்',
  installApp: 'ஆப் இன்ஸ்டால்',
  yourNameLabel: 'உங்கள் பெயர்',
  yourNamePlaceholder: 'உங்கள் பெயரை எழுதுங்க',
  startNewGame: 'புதிய விளையாட்டு (Start a New Game)',
  startNewGameSub: 'AI பாட்களுடன் விளையாடுங்க (உள்ளே 2–5 பாட் தேர்வு)',
  createRoom: 'ரூம் உருவாக்கு (Create a Room)',
  createRoomSub: 'ரூம் கோடு பெற்று நண்பர்களை அழையுங்க',
  enterRoomCodeToJoin: 'சேர ரூம் கோடை உள்ளிடவும்',
  orJoinWithCode: 'அல்லது ரூம் கோடு மூலம் சேரவும்',
  codePlaceholder: 'கோடு',
  joinRoom: 'ரூமில் சேரவும்',
  howToPlay: 'விளையாடும் முறை',
  how1: '1. சுற்றாக உட்கார்ந்து ஒரு நேரத்தில் 1 சீட்டைப் பாஸ் செய்யுங்க',
  how2: '2. 3–6 ஒரே மாதிரி சீட்டுகளைச் சேர்த்து முதலில் ஜெட்! சொல்லுங்க',
  how3: '3. மற்றவர்கள் 2வது, 3வது, 4வது இடத்துக்குக் கை வைப்பாங்க',
  how4: '4. ஒவ்வொரு ரவுண்டுக்கும் பெயருக்குக் கீழே மார்க் எழுதப்படும்',
  soloMode: 'சோலோ முறை',
  quickGameTitle: 'AI பாட்களுடன் விரைவு விளையாட்டு',
  roomCodeEyebrow: 'ரூம் கோடு',
  roundPrefix: 'ரவுண்டு',
  cardsSuffix: 'சீட்டுகள்',
  copyCode: 'கோடு காப்பி',
  copied: 'காப்பியானது!',
  copyLink: 'லிங்க் காப்பி',
  linkCopied: 'லிங்க் காப்பியானது!',
  circleSeating: 'சுற்று வரிசை',
  youTag: '(நீங்கள்)',
  ptsUnit: 'மார்க்',
  papersUnit: 'சீட்டுகள்',
  wordReady: 'சொல் தயார்',
  typing: 'எழுதுகிறார்…',
  shufflerBadge: 'குலுக்குபவர்',
  turnBadge: 'முறை',
  nextBadge: 'அடுத்து',
  inviteFriends: 'நண்பர்களை அழையுங்க',
  codePrefix: 'கோடு:',
  alreadyHasApp: 'PASS & MATCH ஆப் ஏற்கனவே உள்ளவர்களுக்கு',
  sendCodeSub: 'ஆப்புக்குள்ளேயே நேரடியாக ரூம் கோடை அனுப்புங்க:',
  sendCodeBtn: 'கோடு அனுப்பு',
  noFriendsOnline:
    'இப்போது ஹோம் ஸ்கிரீனில் நண்பர்கள் யாரும் இல்லை. அவர்கள் ஆப்பைத் திறந்து பெயர் எழுதியதும் இங்கே கோடு அனுப்பலாம்.',
  doesNotHaveApp: 'ஆப் இல்லாதவர்களுக்கு',
  waShareSub: 'மேலே ஆப் லிங்க், கீழே ரூம் கோடு இருக்கும்படி WhatsApp-ல் பகிரவும்:',
  waAppSub: 'ஆப்பை டவுன்லோட் / ஓபன் செய்து கோடு போடுங்க',
  sendOnWhatsApp: 'WhatsApp-ல் அனுப்பு',
  readyForRound: (r: number) => `ரவுண்டு ${r}-க்குத் தயாரா?`,
  setupSub: (players: number, cards: number) =>
    `எத்தனை சீட்டுகள் மேட்ச் செய்ய வேண்டும், வகை (Category), மற்றும் ${players} தனித்துவமான வார்த்தைகளைத் தேர்வு செய்யுங்க (ஒருவருக்கு ${cards} சீட்டுகள் = மொத்தம் ${players * cards} சீட்டுகள்).`,
  aiBotsLabel: (bots: number, total: number) => `AI பாட்கள் (${bots} பாட் + நீங்கள் = ${total} பேர்)`,
  botsBtn: (n: number) => `${n} பாட்கள்`,
  step1Cards: '1. ஒருவருக்கு எத்தனை சீட்டுகள்',
  step2Category: '2. வகை (Category)',
  eachWritesWord: 'ஒவ்வொருவரும் 1 சொல் எழுதலாம்',
  hostWritesAll: 'ஹோஸ்ட் எல்லாம் எழுதுவார்',
  autoPick: (cat: string) => `தானாக எடு (${cat})`,
  customTopicLabel: 'தனிப்பயன் தலைப்பு பெயர் (தமிழ் / English, விருப்பம்)',
  customTopicPlaceholder: 'உதா: தமிழ் படங்கள் / Classic Tamil Movies',
  submitSecretWord: (cat: string, isCustom: boolean) =>
    `3. உங்கள் 1 ரகசிய ${isCustom ? 'வார்த்தையை' : `${cat} வார்த்தையை`} அனுப்புங்க`,
  playersReadyCount: (done: number, total: number) => `${done} / ${total} பேர் தயார்`,
  typeOneWordPlaceholder: (cat: string) => `1 ${cat} வார்த்தை எழுதுங்க (தமிழ் / English)`,
  updateWord: 'மாற்றி அனுப்பு',
  submitWord: 'வார்த்தை அனுப்பு',
  wordLockedIn: 'உங்கள் வார்த்தை பதிவு செய்யப்பட்டது:',
  enterDiffWords: (n: number, cat: string, isCustom: boolean) =>
    `3. ${n} வெவ்வேறு ${isCustom ? 'வார்த்தைகள்' : `${cat} பெயர்கள்`} எழுதுங்க (தமிழ் அல்லது English)`,
  sampleEn: 'மாதிரி (EN)',
  sampleTa: 'மாதிரி (தமிழ்)',
  clear: 'அழி',
  wordsCount: (done: number, total: number) => `${done} / ${total} வார்த்தைகள்`,
  wordSlotPlaceholder: (n: number) => `வார்த்தை #${n} (தமிழ் / EN)`,
  duplicateWordsWarn: 'ஒரே வார்த்தை மீண்டும் வந்துள்ளது — எல்லா வார்த்தையும் வெவ்வேறாக இருக்கணும்.',
  marksStepLabel: (n: number) => `4. கை வைக்கும் வரிசைக்கான மார்க் (${n} பேர்)`,
  waitingMinPlayers: 'குறைந்தது 2 பேர் சேர காத்திருக்கிறது…',
  shuffleAndStart: (r: number) => `சீட்டுகளைக் குலுக்கி ரவுண்டு ${r} தொடங்கு`,
  enoughShowFinal: 'போதும் — முடித்து ஃபைனல் வின்னர்ஸ் காட்டு',
  categoryLabelPrefix: 'வகை:',
  guestEnterOneWord: (cat: string, isCustom: boolean) =>
    `உங்கள் 1 ரகசிய ${isCustom ? 'வார்த்தையை' : `${cat} வார்த்தையை`} எழுதுங்க (தமிழ் / English)`,
  guestTypeWordPlaceholder: (cat: string) => `1 ${cat} வார்த்தை எழுதுங்க`,
  waitingForHostRound: (shuffler: string, r: number) =>
    `ரவுண்டு ${r}-ஐ ${shuffler} குலுக்கித் தொடங்கக் காத்திருக்கிறது…`,
  roundShufflerBanner: (r: number, name: string, isMe: boolean) =>
    isMe
      ? `ரவுண்டு ${r}: இந்த முறை நீங்களே சீட்டைக் குலுக்கிப் போடுவீர்கள்!`
      : `ரவுண்டு ${r} குலுக்குபவர்: ${name} (இவரே முதலில் பாஸ் செய்வார்)`,
  nextShufflerNote: (nextR: number, name: string, isMe: boolean) =>
    isMe
      ? `அடுத்த ரவுண்டு (ரவுண்டு ${nextR}): நீங்களே சீட்டைக் குலுக்கிப் போடுவீர்கள்.`
      : `அடுத்த ரவுண்டு (${nextR}) குலுக்குபவர்: ${name}`,
  shufflingEyebrow: (r: number) => `சீட்டுகள் குலுக்கல் · ரவுண்டு ${r}`,
  shufflingTitle: (total: number) => `எல்லா ${total} சீட்டுகளையும் கையில் வைத்துக் குலுக்குகிறது…`,
  shufflingTitleFor: (name: string, isMe: boolean, total: number) =>
    isMe
      ? `நீங்கள் எல்லா ${total} சீட்டுகளையும் கையில் வைத்துக் குலுக்குகிறீர்கள்…`
      : `${name} எல்லா ${total} சீட்டுகளையும் கையில் வைத்துக் குலுக்குகிறார்…`,
  shufflingSub: (players: number, cards: number) =>
    `${players} வார்த்தைகள் × ${cards} படிகள் கலந்து, ஒவ்வொருவருக்கும் ${cards} சீட்டுகள் கொடுக்கப்படுகிறது…`,
  matchingBannerTitle: (count: number, word: string | null) =>
    `${count} சீட்டுகள் மேட்ச் ஆனது: “${word ?? ''}”!`,
  matchingBannerSub: (count: number) =>
    `உங்களிடம் ${count} ஒரே மாதிரி சீட்டுகள் உள்ளன — உடனே கை வைத்து ஜெட்! சொல்லுங்க!`,
  callJetBtn: 'ஜெட்! (CALL JET!)',
  turnExtraCardMatch: (count: number, word: string | null, nextName: string) =>
    `உங்கள் முறை — ${count} × “${word ?? ''}” சேர்ந்துள்ளது! முதலில் 1 கூடுதல் சீட்டை ${nextName}-க்கு பாஸ் பண்ணிட்டு, அப்புறம் ஜெட்! சொல்லுங்க!`,
  turnHurry: (nextName: string) => `சீக்கிரம்! இப்போது ஒரு சீட்டை ${nextName}-க்கு பாஸ் செய்யுங்க!`,
  turnYours: (nextName: string) => `உங்கள் முறை — ${nextName}-க்கு பாஸ் செய்ய ஒரு சீட்டைத் தேர்ந்தெடுங்க`,
  turnWaitingQuickly: (activeName: string) => `${activeName} சீக்கிரம் பாஸ் செய்யக் காத்திருக்கிறது…`,
  turnOther: (activeName: string, nextName: string) =>
    `${activeName}, ${nextName}-க்கு பாஸ் செய்ய ஒரு சீட்டைத் தேர்வு செய்கிறார்…`,
  nextPlayerFallback: 'அடுத்த பிளேயர்',
  nextPlayerShort: 'அடுத்தவர்',
  yourPapers: 'உங்கள் சீட்டுகள்',
  tapToOpenChits: (left: number) => `மடித்த சீட்டைத் தொட்டு ஓபன் செய்யுங்க (இன்னும் ${left})`,
  passesPrefix: 'பாஸ்:',
  newTag: 'புதிது',
  chitLabel: (n: number) => `சீட்டு #${n}`,
  tapToOpen: 'தொட்டு திறக்கவும்',
  openChitsFirst: (left: number) => `முதலில் எல்லா சீட்டுகளையும் திறக்கவும் (இன்னும் ${left})`,
  passSelectedPaper: (nextName: string) => `தேர்ந்தெடுத்த சீட்டை ${nextName}-க்கு பாஸ் செய்`,
  reminderTitle: 'சீக்கிரம் சீட்டைப் பாஸ் செய்யுங்க!',
  reminderBodyUnopened: (left: number) =>
    `உங்கள் 15 செகண்ட் முடிந்தது — மீதமுள்ள ${left} சீட்டைத் திறந்து உடனே பாஸ் செய்யுங்க!`,
  reminderBodyOpened: (nextName: string) =>
    `உங்கள் 15 செகண்ட் முடிந்தது — ஒரு சீட்டைத் தேர்வு செய்து ${nextName}-க்கு பாஸ் செய்யுங்க!`,
  reminderBtn: 'இப்போது பாஸ் செய்',
  passedPaperLine: (from: string, to: string) => `${from} ஒரு சீட்டை ${to}-க்கு பாஸ் செய்தார்.`,
  youReceivedWord: (word: string) => ` உங்களுக்கு வந்த சீட்டு: “${word}”.`,
  papersDealtTap: 'சீட்டுகள் கொடுக்கப்பட்டது! ஒவ்வொன்றாகத் தொட்டுத் திறக்கவும்.',
  jetCalledEyebrow: (count: number, word: string) => `ஜெட்! சொல்லப்பட்டது · ${count} × ${word}`,
  calledJetHeading: (name: string) => `${name} ஜெட்! சொல்லிவிட்டார்!`,
  putHandInstruction: '2வது, 3வது, 4வது இடத்தைப் பிடிக்க உடனே கை வைங்க!',
  putHandNow: 'இப்போது கை வைங்க!',
  tapOrSpace: 'தொடுங்க அல்லது Spacebar அழுத்துங்க',
  handPlacedRank: (rankStr: string) =>
    `நீங்கள் ${rankStr} இடத்தில் கை வைத்துவிட்டீர்கள்! மற்றவர்களுக்காகக் காத்திருக்கிறது…`,
  handStackOrder: 'கை வைத்த வரிசை',
  jetTag: 'ஜெட்!',
  placedHandTag: 'கை வைத்தார்',
  lockFinishRound: 'மீதமுள்ளவர்களை லாக் செய்து ரவுண்டை முடி',
  roundCompleteEyebrow: (r: number, passes: number) => `ரவுண்டு ${r} முடிந்தது · ${passes} பாஸ்`,
  youWonRound: (r: number) => `நீங்கள் ரவுண்டு ${r}-ஐ வென்றீர்கள்!`,
  calledJetFirst: (name: string) => `${name} முதலில் ஜெட்! சொன்னார்!`,
  matchedSummary: (count: number, word: string) =>
    `${count} "${word}" சீட்டுகள் சேர்த்தார். கை வைத்த வரிசை & மார்க்:`,
  roundHandStackPlacement: (r: number) => `ரவுண்டு ${r} கை வைத்த வரிசை`,
  calledJetDetail: 'ஜெட்! சொன்னார்',
  lastHandDetail: 'கடைசி கை',
  stackedHandDetail: 'கை வைத்தார்',
  finalHandsTitle: 'அனைவரின் இறுதி சீட்டுகள்',
  nextRoundBtn: (nextR: number) => `அடுத்த ரவுண்டு (ரவுண்டு ${nextR})`,
  enoughFinalizeMarks: 'போதும் — முடித்து மார்க் கணக்கிடு',
  waitingHostNextRound: (host: string, nextR: number) =>
    `ரவுண்டு ${nextR} தொடங்கவோ அல்லது மேட்சை முடிக்கவோ ${host}-க்காகக் காத்திருக்கிறது…`,
  finalScoreSheetEyebrow: (count: number) => `ஃபைனல் மார்க் ஷீட் · ${count} ரவுண்டுகள்`,
  overallFirstHeading: (name?: string) => (name ? `${name} ஒட்டுமொத்த 1வது வின்னர்!` : 'இறுதி நிலை'),
  marksTalliedSub: 'எல்லா ரவுண்டுகளிலும் ஒவ்வொருவர் பெயருக்குக் கீழே கூடிய மொத்த மார்க்.',
  winnerRankTitle: (rankStr: string, name: string) => `${rankStr} வின்னர் — ${name}`,
  jetWinsSub: (wins: number) => `${wins} ஜெட் வெற்றி`,
  startBrandNewMatch: 'புதிய மேட்ச் தொடங்கு (மார்க் ரீசெட்)',
  waitingHostNewMatch: (host: string) => `புதிய மேட்ச் தொடங்க ${host}-க்காகக் காத்திருக்கிறது…`,
  pausedDefault: 'ஒரு பிளேயர் வெளியேறிவிட்டார். விளையாட்டு நிறுத்தப்பட்டுள்ளது.',
  returnRoomLobby: 'ரூம் லாபிக்குத் திரும்பு',
  finalizeCalculateMarks: 'முடித்து மார்க் கணக்கிடு',
  exitGame: 'விளையாட்டிலிருந்து வெளியேறு',
  leaveRoom: 'ரூமை விட்டு வெளியேறு',
  footerNote: 'நண்பர்கள் மற்றும் குடும்பத்துடன் மகிழ்ச்சியான விளையாட்டுக்காக.',
  marksPaperSheet: 'மார்க் பேப்பர் ஷீட்',
  finalResultStamp: 'இறுதி முடிவு',
  roundCol: 'ரவுண்டு',
  playerCol: (n: number) => `பிளேயர் ${n}`,
  totalCol: 'மொத்தம்',
  winnerCol: 'வின்னர்',
  standingCol: 'நிலை',
  championPill: 'ஒட்டுமொத்த 1வது சாம்பியன்',
  championWonHeadline: (name: string) => `${name} (நீங்கள்) வென்றீர்கள்!`,
  championStats: (pts: number, wins: number) => `${pts} மொத்த மார்க் · ${wins} ஜெட் வெற்றி`,
  burstCrackersAgain: 'மீண்டும் கிராக்கர்ஸ் வெடி',
  errEnterNameFirst: 'முதலில் உங்கள் பெயரை எழுதுங்க.',
  errEnterNameAndCode: 'உங்கள் பெயர் மற்றும் 5 எழுத்து ரூம் கோடை எழுதுங்க.',
  errEnterNameThenJoin: 'மேலே உங்கள் பெயரை எழுதிவிட்டு ரூமில் சேரவும்!',
  errEnterOneWordFirst: 'முதலில் உங்கள் 1 வார்த்தையை எழுதுங்க.',
  errSelectOnePaper: 'பாஸ் செய்ய உங்கள் கையிலிருந்து ஒரு சீட்டைத் தேர்ந்தெடுங்க.',
  inviteSentTo: (name: string) => `${name}-க்கு ஆப்புக்குள்ளேயே ரூம் கோடு அனுப்பப்பட்டது!`,
  installedHint: 'PASS & MATCH இன்ஸ்டால் ஆகிவிட்டது! திறந்து ரூம் கோடைப் போடுங்க.',
  installManualHint:
    'இன்ஸ்டால் செய்ய: உங்கள் browser மெனுவைத் திறந்து "Install app" அல்லது "Add to Home Screen" தட்டுங்க.'
};

export function getUiText(lang: UiLang) {
  return lang === 'ta' ? TA : EN;
}
