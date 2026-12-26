import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  ArrowRightIcon,
  BrandLogo,
  CheckIcon,
  CopyIcon,
  CrownIcon,
  DownloadIcon,
  HandIcon,
  LanguageIcon,
  LinkIcon,
  MedalIcon,
  MessageIcon,
  PlayIcon,
  SendIcon,
  SheetIcon,
  SoundOffIcon,
  SoundOnIcon,
  TimerIcon,
  TrophyIcon,
  UsersIcon
} from './Icons';
import {
  isSoundMuted,
  playCardSelect,
  playChampionFanfare,
  playChitOpen,
  playCrackersBurst,
  playHandSlap,
  playJetCall,
  playPaperFlutter,
  playPaperPass,
  playPaperReceive,
  playRoundWin,
  playShuffleBurst,
  playTimeOut,
  playTimerTick,
  setSoundMuted,
  unlockAudio
} from './sound';
import {
  categoryLabel,
  getUiText,
  ordinalLabel,
  readSavedUiLang,
  saveUiLang,
  UiLang
} from './i18n';

type Player = {
  id: string;
  name: string;
  isBot?: boolean;
  wordSubmitted?: boolean;
  cardCount: number;
  totalPoints: number;
};

type OnlineUser = {
  id: string;
  name: string;
};

type IncomingInvite = {
  code: string;
  fromName: string;
  playerCount: number;
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type FinalHand = {
  id: string;
  name: string;
  cards: string[];
};

type HandStackEntry = {
  id: string;
  name: string;
  rank: number;
  calledJet: boolean;
  autoPlaced: boolean;
};

type RoundStanding = {
  id: string;
  name: string;
  rank: number;
  points: number;
  maxMatch: number;
  calledJet?: boolean;
  autoPlaced?: boolean;
};

type RoundRecord = {
  roundNumber: number;
  category: string | null;
  winnerName: string;
  winningWord: string;
  passCount: number;
  standings: RoundStanding[];
};

type SessionStanding = {
  id: string;
  name: string;
  rank: number;
  totalPoints: number;
  wins: number;
  roundPoints: Record<number, { points: number; rank: number }>;
};

type Room = {
  code: string;
  hostId: string;
  shufflerId?: string | null;
  isQuickGame?: boolean;
  status: 'lobby' | 'shuffling' | 'playing' | 'jet_race' | 'finished' | 'paused' | 'session_ended';
  category: string | null;
  lobbyCategory: string;
  lobbyCustomTopic: string;
  wordMode: 'each' | 'write' | 'auto';
  matchSize: number;
  turnDuration: number;
  turnDeadline: number | null;
  turnRemainingMs?: number | null;
  roundNumber: number;
  pointsScheme: number[];
  players: Player[];
  mySubmittedWord: string;
  currentTurn: string | null;
  jetReadyPlayerId: string | null;
  handStack: HandStackEntry[];
  myCards: string[];
  finalHands?: FinalHand[];
  winner: { id: string; name: string; word: string } | null;
  currentRoundStandings: RoundStanding[] | null;
  roundsHistory: RoundRecord[];
  sessionStandings: SessionStanding[];
  lastPass: {
    fromId: string;
    from: string;
    toId: string;
    to: string;
  } | null;
  receivedCard: string | null;
  passCount: number;
  pausedReason: string | null;
};

const rawSocketUrl = import.meta.env.VITE_SOCKET_URL?.trim();
const socketUrl = rawSocketUrl ? rawSocketUrl.replace(/\/+$/, '') : undefined;
const socket: Socket = io(socketUrl, { autoConnect: true });

const CATEGORIES = ['Movies', 'Actors', 'Colors', 'Foods', 'Sports', 'Places', 'Animals', 'Songs', 'Custom'];
const MATCH_SIZES = [3, 4, 5, 6];
const BOT_COUNTS = [2, 3, 4, 5];

const SAMPLE_WORDS: Record<string, string[]> = {
  Movies: ['Ghilli', 'Theri', 'Leo', 'Mersal', 'Pokkiri', 'Inception', 'Titanic', 'Avatar', 'Joker', 'Frozen', 'Interstellar', 'Dangal'],
  Actors: ['Rajinikanth', 'Vijay', 'Suriya', 'Dhanush', 'Kamal Haasan', 'Ajith', 'Samantha', 'Nayanthara', 'Allu Arjun', 'Prabhas', 'Shah Rukh Khan', 'Deepika Padukone'],
  Colors: ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'Black', 'White', 'Brown', 'Silver', 'Gold'],
  Foods: ['Pizza', 'Burger', 'Dosa', 'Biryani', 'Pasta', 'Idli', 'Tacos', 'Noodles', 'Pongal', 'Sandwich', 'Pani Puri', 'Fried Rice'],
  Sports: ['Cricket', 'Football', 'Tennis', 'Badminton', 'Basketball', 'Hockey', 'Kabaddi', 'Chess', 'Swimming', 'Volleyball', 'Boxing', 'Athletics'],
  Places: ['Chennai', 'Mumbai', 'Paris', 'Tokyo', 'London', 'New York', 'Dubai', 'Ooty', 'Goa', 'Rome', 'Sydney', 'Singapore'],
  Animals: ['Lion', 'Tiger', 'Elephant', 'Dolphin', 'Eagle', 'Panda', 'Cheetah', 'Peacock', 'Wolf', 'Giraffe', 'Penguin', 'Koala'],
  Songs: ['Vaseegara', 'Arabic Kuthu', 'Rowdy Baby', 'Why This Kolaveri', 'Munbe Vaa', 'Kesariya', 'Naatu Naatu', 'Believer', 'Shape of You', 'Levitating', 'Blinding Lights', 'Perfect']
};

const TAMIL_SAMPLE_WORDS: Record<string, string[]> = {
  Movies: ['கில்லி', 'தெறி', 'லியோ', 'மெர்சல்', 'போக்கிரி', 'விக்ரம்', 'கைதி', 'மாஸ்டர்', 'அந்நியன்', 'சிவாஜி', 'எந்திரன்', 'பாகுபலி'],
  Actors: ['ரஜினிகாந்த்', 'விஜய்', 'சூர்யா', 'தனுஷ்', 'கமல்ஹாசன்', 'அஜித்', 'சமந்தா', 'நயன்தாரா', 'விக்ரம்', 'சிவகார்த்திகேயன்', 'விஜய் சேதுபதி', 'த்ரிஷா'],
  Colors: ['சிவப்பு', 'நீலம்', 'பச்சை', 'மஞ்சள்', 'ஊதா', 'ஆரஞ்சு', 'இளஞ்சிவப்பு', 'கருப்பு', 'வெள்ளை', 'பழுப்பு', 'வெள்ளி', 'தங்கம்'],
  Foods: ['தோசை', 'இட்லி', 'பிரியாணி', 'பொங்கல்', 'பூரி', 'சப்பாத்தி', 'வடை', 'பரோட்டா', 'சாம்பார்', 'பீட்சா', 'பர்கர்', 'பானிபூரி'],
  Sports: ['கிரிக்கெட்', 'கால்பந்து', 'டென்னிஸ்', 'பாட்மிண்டன்', 'கபடி', 'சதுரங்கம்', 'ஹாக்கி', 'நீச்சல்', 'கைப்பந்து', 'குத்துச்சண்டை', 'கூடைப்பந்து', 'ஓட்டம்'],
  Places: ['சென்னை', 'மதுரை', 'கோயம்புத்தூர்', 'ஊட்டி', 'கொடைக்கானல்', 'மும்பை', 'டெல்லி', 'பாரிஸ்', 'டோக்கியோ', 'லண்டன்', 'துபாய்', 'சிங்கப்பூர்'],
  Animals: ['சிங்கம்', 'புலி', 'யானை', 'மான்', 'மயில்', 'கழுகு', 'பாண்டா', 'சிறுத்தை', 'ஓநாய்', 'ஒட்டகச்சிவிங்கி', 'நாய்', 'பூனை'],
  Songs: ['வசீகரா', 'முன்பே வா', 'ரவுடி பேபி', 'அரபிக் குத்து', 'நெஞ்சமே', 'கண்ணம்மா', 'மலரே', 'தள்ளிப் போகாதே', 'வாத்தி கம்மிங்', 'காதல் அணுக்கள்', 'உன்னாலே உன்னாலே', 'என்னைக் கொஞ்சம்']
};

function ordinal(n: number): string {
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

function findMatchedWord(cards: string[], matchSize = 3): string | null {
  const counts: Record<string, number> = {};
  for (const c of cards) {
    counts[c] = (counts[c] || 0) + 1;
    if (counts[c] >= matchSize) return c;
  }
  return null;
}

function readInviteCodeFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  if (url.searchParams.has('room')) {
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
  }
  const raw = url.searchParams.get('invite') ?? '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}

function clearRoomUrlParams() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has('invite') && !url.searchParams.has('room')) return;
  url.searchParams.delete('invite');
  url.searchParams.delete('room');
  window.history.replaceState({}, '', url.toString());
}

export default function App() {
  const [connected, setConnected] = useState(socket.connected);
  const [name, setName] = useState('');
  const [code, setCode] = useState(readInviteCodeFromUrl);
  const [invitedCode, setInvitedCode] = useState(readInviteCodeFromUrl);
  const [room, setRoom] = useState<Room | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [category, setCategory] = useState('Movies');
  const [matchSize, setMatchSize] = useState(3);
  const [botCount, setBotCount] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [showPassReminder, setShowPassReminder] = useState(false);
  const lastTickSecRef = useRef<number | null>(null);
  const remindedTurnKeyRef = useRef<string | null>(null);
  const [wordEntryMode, setWordEntryMode] = useState<'each' | 'write' | 'auto'>('each');
  const [wordLang, setWordLang] = useState<'en' | 'ta'>('en');
  const [customTopic, setCustomTopic] = useState('');
  const [myWordInput, setMyWordInput] = useState('');
  const [wordSlots, setWordSlots] = useState<string[]>([]);
  const [pointsInputs, setPointsInputs] = useState<number[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [revealedCards, setRevealedCards] = useState<boolean[]>([]);
  const lastPassCountRef = useRef(0);
  const lastPassedIndexRef = useRef<number | null>(null);
  const [message, setMessage] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [crackerReplayKey, setCrackerReplayKey] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [incomingInvites, setIncomingInvites] = useState<IncomingInvite[]>([]);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installHint, setInstallHint] = useState('');
  const [soundMuted, setSoundMutedState] = useState(isSoundMuted);
  const [uiLang, setUiLang] = useState<UiLang>(readSavedUiLang);
  const uiLangRef = useRef<UiLang>(uiLang);
  const t = useMemo(() => getUiText(uiLang), [uiLang]);
  const prevStatusRef = useRef<Room['status'] | null>(null);
  const prevStackLenRef = useRef(0);
  const prevSoundPassCountRef = useRef(0);
  const lastSyncedRoundRef = useRef<number | null>(null);

  const toggleUiLang = () => {
    const next: UiLang = uiLang === 'en' ? 'ta' : 'en';
    setUiLang(next);
    uiLangRef.current = next;
    saveUiLang(next);
    playCardSelect();
  };

  useEffect(() => {
    uiLangRef.current = uiLang;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = uiLang === 'ta' ? 'ta' : 'en';
    }
  }, [uiLang]);

  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setSoundMutedState(next);
    if (!next) playCardSelect();
  };

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      if (name.trim()) {
        socket.emit('presence:set', { name: name.trim() });
      }
    };
    const onDisconnect = () => setConnected(false);
    const onJoined = (v: { code: string; playerId: string }) => {
      setCode(v.code);
      setInvitedCode('');
      setPlayerId(v.playerId);
      setMessage('');
      setInviteStatus('');
      setIncomingInvites([]);
      setSelectedIndex(null);
    };
    const onUpdate = (v: Room) => {
      setRoom(v);
      setSelectedIndex(null);
      clearRoomUrlParams();
    };
    const onError = (v: string) => setMessage(v);
    const onPaused = (v: string) => setMessage(v);
    const onPresence = (list: OnlineUser[]) => setOnlineUsers(Array.isArray(list) ? list : []);
    const onInvited = (invite: IncomingInvite) => {
      playCardSelect();
      setIncomingInvites((prev) => {
        const filtered = prev.filter((item) => item.code !== invite.code);
        return [invite, ...filtered];
      });
    };
    const onInviteSent = ({ targetName }: { targetName: string }) => {
      setInviteStatus(getUiText(uiLangRef.current).inviteSentTo(targetName));
      setTimeout(() => setInviteStatus(''), 3000);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room:joined', onJoined);
    socket.on('room:update', onUpdate);
    socket.on('game:error', onError);
    socket.on('game:paused', onPaused);
    socket.on('presence:list', onPresence);
    socket.on('room:invited', onInvited);
    socket.on('room:invite-sent', onInviteSent);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room:joined', onJoined);
      socket.off('room:update', onUpdate);
      socket.off('game:error', onError);
      socket.off('game:paused', onPaused);
      socket.off('presence:list', onPresence);
      socket.off('room:invited', onInvited);
      socket.off('room:invite-sent', onInviteSent);
    };
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  useEffect(() => {
    if (!connected || room) return;
    const t = window.setTimeout(() => {
      socket.emit('presence:set', { name: name.trim() });
    }, 220);
    return () => window.clearTimeout(t);
  }, [name, connected, room]);

  const playerCount = room?.players.length ?? 0;

  useEffect(() => {
    if (playerCount <= 0) return;
    setWordSlots((prev) => Array.from({ length: playerCount }, (_, i) => prev[i] ?? ''));
    setPointsInputs((prev) => {
      if (prev.length === playerCount) return prev;
      if (room?.pointsScheme && room.pointsScheme.length === playerCount) {
        return room.pointsScheme;
      }
      return Array.from({ length: playerCount }, (_, i) => (playerCount - i) * 10);
    });
  }, [playerCount, room?.pointsScheme]);

  const myCards = room?.myCards ?? [];
  const isHost = room?.hostId === playerId;
  const shufflerId =
    room?.shufflerId ||
    room?.players[(Math.max(1, room?.roundNumber ?? 1) - 1) % Math.max(1, room?.players.length ?? 1)]
      ?.id ||
    room?.hostId ||
    '';
  const shufflerPlayer = room?.players.find((p) => p.id === shufflerId);
  const isShuffler = Boolean(room && shufflerId === playerId);
  const canManageRound = Boolean(room?.isQuickGame ? isHost : isShuffler);
  const nextShufflerPlayer =
    room && room.players.length > 0
      ? room.players[room.roundNumber % room.players.length]
      : undefined;
  const myTurn = room?.status === 'playing' && room?.currentTurn === playerId;
  const activeWordMode: 'each' | 'write' | 'auto' = room?.isQuickGame
    ? wordEntryMode === 'auto'
      ? 'auto'
      : 'write'
    : canManageRound
      ? wordEntryMode
      : room?.wordMode ?? 'each';
  const activeCategory = canManageRound ? category : room?.lobbyCategory || 'Movies';
  const activeCustomTopic = canManageRound ? customTopic : room?.lobbyCustomTopic || '';
  const isWriteMode = activeWordMode === 'write' || (activeCategory === 'Custom' && activeWordMode !== 'each');
  const submittedCount = room?.players.filter((p) => p.wordSubmitted).length ?? 0;

  useEffect(() => {
    if (!room) {
      lastSyncedRoundRef.current = null;
      return;
    }
    if (!canManageRound || lastSyncedRoundRef.current !== room.roundNumber) {
      lastSyncedRoundRef.current = room.roundNumber;
      setCategory(room.lobbyCategory || 'Movies');
      setCustomTopic(room.lobbyCustomTopic || '');
      setMatchSize(room.matchSize || 3);
      if (!room.isQuickGame) {
        setWordEntryMode(room.wordMode || 'each');
      }
    }
  }, [
    room?.roundNumber,
    room?.lobbyCategory,
    room?.lobbyCustomTopic,
    room?.matchSize,
    room?.wordMode,
    room?.isQuickGame,
    canManageRound
  ]);

  useEffect(() => {
    if (!room) return;
    if (room.mySubmittedWord === '') {
      setMyWordInput('');
    }
  }, [room?.mySubmittedWord, room?.roundNumber, room?.lobbyCategory]);

  useEffect(() => {
    if (room?.isQuickGame && wordEntryMode === 'each') {
      setWordEntryMode('auto');
    }
    if (room?.isQuickGame) {
      const botsInRoom = room.players.filter((p) => p.isBot).length;
      if (botsInRoom >= 2 && botsInRoom <= 5) {
        setBotCount(botsInRoom);
      }
    }
  }, [room?.isQuickGame, room?.players, wordEntryMode]);

  // Keep chits folded on initial deal and on new incoming chits until clicked open
  useEffect(() => {
    if (!room || room.status !== 'playing') {
      setRevealedCards([]);
      lastPassCountRef.current = 0;
      lastPassedIndexRef.current = null;
      return;
    }

    setRevealedCards((prev) => {
      if (prev.length === 0 && myCards.length > 0) {
        lastPassCountRef.current = room.passCount;
        return myCards.map(() => false);
      }

      if (room.passCount > lastPassCountRef.current) {
        lastPassCountRef.current = room.passCount;
        if (room.lastPass?.fromId === playerId && lastPassedIndexRef.current !== null) {
          const passedIdx = lastPassedIndexRef.current;
          lastPassedIndexRef.current = null;
          const next = prev.filter((_, idx) => idx !== passedIdx);
          while (next.length < myCards.length) next.push(true);
          return next.slice(0, myCards.length);
        }
        if (room.lastPass?.toId === playerId) {
          const next = prev.slice(0, Math.max(0, myCards.length - 1));
          while (next.length < Math.max(0, myCards.length - 1)) next.push(true);
          next.push(false);
          return next;
        }
      }

      if (prev.length !== myCards.length) {
        return myCards.map((_, idx) => prev[idx] ?? false);
      }
      return prev;
    });
  }, [room?.status, room?.passCount, room?.lastPass?.fromId, room?.lastPass?.toId, myCards.length, playerId]);

  const targetMatch = room?.matchSize ?? 3;
  const allCardsRevealed =
    myCards.length > 0 && revealedCards.length === myCards.length && revealedCards.every(Boolean);
  const unopenedCount = myCards.filter((_, idx) => !revealedCards[idx]).length;
  const myMatchedWord = useMemo(() => findMatchedWord(myCards, targetMatch), [myCards, targetMatch]);
  const canCallJet =
    room?.status === 'playing' && allCardsRevealed && myCards.length === targetMatch && myMatchedWord !== null;
  const hasMatchWithFour =
    room?.status === 'playing' && allCardsRevealed && myCards.length === targetMatch + 1 && myMatchedWord !== null;

  // Sound effects for shuffling hands, passing chits, JET call, hand slaps, and wins
  useEffect(() => {
    if (room?.status !== 'shuffling') return;
    playShuffleBurst();
    const id = window.setInterval(() => {
      playShuffleBurst();
    }, 230);
    return () => window.clearInterval(id);
  }, [room?.status]);

  useEffect(() => {
    if (!room) {
      prevStatusRef.current = null;
      prevStackLenRef.current = 0;
      prevSoundPassCountRef.current = 0;
      return;
    }

    const prevStatus = prevStatusRef.current;
    if (room.status !== prevStatus) {
      if (room.status === 'jet_race') {
        playJetCall();
      } else if (room.status === 'finished') {
        playRoundWin();
        if (room.winner?.id === playerId) {
          playPaperFlutter();
        }
      } else if (room.status === 'session_ended') {
        playChampionFanfare();
        if (room.sessionStandings.some((s) => s.id === playerId && s.rank === 1)) {
          playCrackersBurst();
        }
      } else if (room.status === 'playing' && prevStatus === 'shuffling') {
        playPaperReceive(room.currentTurn === playerId);
      }
      prevStatusRef.current = room.status;
    }

    if (room.status === 'jet_race') {
      if (room.handStack.length > prevStackLenRef.current && room.handStack.length > 1) {
        playHandSlap(room.handStack.length);
      }
      prevStackLenRef.current = room.handStack.length;
    } else {
      prevStackLenRef.current = 0;
    }

    if (room.status === 'playing') {
      if (room.passCount > prevSoundPassCountRef.current) {
        if (room.lastPass?.toId === playerId) {
          playPaperReceive(room.currentTurn === playerId);
        } else if (room.lastPass?.fromId !== playerId) {
          playPaperPass();
        }
      }
      prevSoundPassCountRef.current = room.passCount;
    } else {
      prevSoundPassCountRef.current = 0;
    }
  }, [room, playerId]);

  // Live 15s (human) / 10s (AI) turn countdown using server-relative remaining time
  // so device clock differences (e.g. PC clock behind Render server) never skew the timer.
  useEffect(() => {
    if (!room || room.status !== 'playing' || !room.turnDeadline) {
      setSecondsLeft(null);
      setShowPassReminder(false);
      lastTickSecRef.current = null;
      remindedTurnKeyRef.current = null;
      return;
    }

    const turnKey = `${room.roundNumber}:${room.passCount}:${room.currentTurn}`;
    setShowPassReminder(false);
    lastTickSecRef.current = null;

    const maxMs = Math.max(1000, (room.turnDuration || 15) * 1000);
    const initialRemainingMs =
      typeof room.turnRemainingMs === 'number'
        ? Math.max(0, Math.min(maxMs, room.turnRemainingMs))
        : Math.max(0, Math.min(maxMs, room.turnDeadline - Date.now()));
    const deadline = Date.now() + initialRemainingMs;
    const update = () => {
      const rem = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (room.currentTurn === playerId && !canCallJet) {
        if (rem > 0 && rem <= 3 && lastTickSecRef.current !== rem) {
          lastTickSecRef.current = rem;
          playTimerTick();
        }
        if (rem === 0 && remindedTurnKeyRef.current !== turnKey) {
          remindedTurnKeyRef.current = turnKey;
          setShowPassReminder(true);
          playTimeOut();
        }
      }
    };

    update();
    const id = window.setInterval(update, 200);
    return () => window.clearInterval(id);
  }, [room?.status, room?.turnDeadline, room?.turnRemainingMs, room?.turnDuration, room?.roundNumber, room?.passCount, room?.currentTurn, playerId, canCallJet]);

  const myHandStackEntry = useMemo(
    () => room?.handStack?.find((h) => h.id === playerId) ?? null,
    [room?.handStack, playerId]
  );

  // Allow pressing Spacebar to put hand during JET race
  useEffect(() => {
    if (room?.status !== 'jet_race' || myHandStackEntry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        socket.emit('game:put-hand');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [room?.status, myHandStackEntry]);

  const activePlayerIndex = useMemo(() => {
    if (!room || !room.currentTurn) return -1;
    return room.players.findIndex((p) => p.id === room.currentTurn);
  }, [room]);

  const activePlayer = activePlayerIndex >= 0 ? room?.players[activePlayerIndex] : undefined;
  const nextPlayer =
    room && activePlayerIndex >= 0 && room.players.length > 0
      ? room.players[(activePlayerIndex + 1) % room.players.length]
      : undefined;

  const parsedWords = useMemo(() => {
    const cleaned = wordSlots.map((w) => w.trim().replace(/\s+/g, ' '));
    const seen = new Set<string>();
    const unique: string[] = [];
    let hasDuplicates = false;
    for (const word of cleaned) {
      if (!word) continue;
      const key = word.toLowerCase();
      if (seen.has(key)) {
        hasDuplicates = true;
      } else {
        seen.add(key);
        unique.push(word);
      }
    }
    return { unique, hasDuplicates };
  }, [wordSlots]);

  const wordsReady =
    activeWordMode === 'each'
      ? submittedCount === playerCount && playerCount >= 2
      : !isWriteMode || (!parsedWords.hasDuplicates && parsedWords.unique.length === playerCount);

  const startNewQuickGame = () => {
    setMessage('');
    socket.emit('room:quick-start', {
      name: name.trim() || 'You',
      category,
      matchSize,
      botCount
    });
  };

  const createRoom = () => {
    if (!name.trim()) {
      setMessage(t.errEnterNameFirst);
      return;
    }
    setMessage('');
    socket.emit('room:create', { name: name.trim() });
  };

  const joinRoom = (e?: FormEvent) => {
    e?.preventDefault();
    if (!name.trim() || !code.trim()) {
      setMessage(t.errEnterNameAndCode);
      return;
    }
    setMessage('');
    socket.emit('room:join', { name: name.trim(), code: code.trim().toUpperCase() });
  };

  const acceptInvite = (invCode: string) => {
    const playerName = name.trim();
    if (!playerName) {
      setCode(invCode);
      setMessage(t.errEnterNameThenJoin);
      return;
    }
    setMessage('');
    socket.emit('room:join', { name: playerName, code: invCode });
  };

  const sendInAppInvite = (targetId: string) => {
    setMessage('');
    socket.emit('room:invite', { targetId });
  };

  const handleInstallApp = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
        setInstallHint(t.installedHint);
      }
      return;
    }
    setInstallHint(t.installManualHint);
  };

  const handleWordSlotChange = (index: number, value: string) => {
    if (value.includes(',') || value.includes('\n')) {
      const parts = value
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length > 1) {
        setWordSlots((prev) => {
          const next = [...prev];
          for (let i = 0; i < parts.length && index + i < next.length; i++) {
            next[index + i] = parts[i].slice(0, 32);
          }
          return next;
        });
        return;
      }
    }
    setWordSlots((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const autoFillWords = (lang: 'en' | 'ta' = 'en') => {
    const source = lang === 'ta' ? TAMIL_SAMPLE_WORDS : SAMPLE_WORDS;
    const pool = source[category] || [];
    if (!pool.length || playerCount <= 0) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setWordSlots(Array.from({ length: playerCount }, (_, i) => shuffled[i] ?? ''));
    setMessage('');
  };

  const clearWordSlots = () => {
    setWordSlots(Array.from({ length: playerCount }, () => ''));
  };

  const updatePointForRank = (rankIdx: number, rawVal: string) => {
    const parsed = Math.max(0, Math.min(1000, Number(rawVal) || 0));
    setPointsInputs((prev) => {
      const next = [...prev];
      next[rankIdx] = Math.round(parsed);
      return next;
    });
  };

  const syncLobbyConfig = (patch: {
    category?: string;
    wordMode?: 'each' | 'write' | 'auto';
    customCategoryName?: string;
    matchSize?: number;
    botCount?: number;
  }) => {
    if (!canManageRound || room?.status !== 'lobby') return;
    socket.emit('lobby:config', {
      category: patch.category ?? category,
      wordMode: patch.wordMode ?? wordEntryMode,
      customCategoryName: patch.customCategoryName ?? customTopic,
      matchSize: patch.matchSize ?? matchSize,
      botCount: room.isQuickGame ? (patch.botCount ?? botCount) : undefined
    });
  };

  const submitMyWord = (e?: FormEvent) => {
    e?.preventDefault();
    if (!myWordInput.trim()) {
      setMessage(t.errEnterOneWordFirst);
      return;
    }
    setMessage('');
    playCardSelect();
    socket.emit('lobby:submit-word', { word: myWordInput.trim() });
  };

  const startGame = () => {
    setMessage('');
    socket.emit('game:start', {
      category,
      wordMode: activeWordMode,
      useCustomWords: isWriteMode,
      customWords: parsedWords.unique,
      customCategoryName: customTopic.trim(),
      pointsScheme: pointsInputs,
      wordLang,
      matchSize
    });
  };

  const passPaper = () => {
    if (selectedIndex === null || selectedIndex < 0 || selectedIndex >= myCards.length) {
      setMessage(t.errSelectOnePaper);
      return;
    }
    setMessage('');
    lastPassedIndexRef.current = selectedIndex;
    playPaperPass();
    socket.emit('game:pass', { cardIndex: selectedIndex });
    setSelectedIndex(null);
  };

  const handleCardClick = (index: number) => {
    if (!revealedCards[index]) {
      playChitOpen();
      setRevealedCards((prev) => {
        const next = [...prev];
        next[index] = true;
        return next;
      });
      return;
    }
    if (myTurn && !canCallJet && allCardsRevealed) {
      playCardSelect();
      setSelectedIndex((prev) => (prev === index ? null : index));
    }
  };

  const callJet = () => {
    setMessage('');
    socket.emit('game:jet');
  };

  const putHand = () => {
    socket.emit('game:put-hand');
  };

  const finishJetRace = () => {
    socket.emit('game:finish-jet-race');
  };

  const nextRound = () => {
    setMessage('');
    setWordSlots(Array.from({ length: playerCount }, () => ''));
    socket.emit('game:next-round');
  };

  const finishSession = () => {
    setMessage('');
    socket.emit('game:finish-session');
  };

  const startNewSession = () => {
    setMessage('');
    setWordSlots(Array.from({ length: playerCount }, () => ''));
    socket.emit('game:new-session');
  };

  const leaveRoom = () => {
    socket.emit('room:leave');
    setRoom(null);
    setSelectedIndex(null);
    setMessage('');
    setCode('');
    setInvitedCode('');
    clearRoomUrlParams();
  };

  const copyRoomCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard?.writeText(room.code);
      setCopied('code');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setMessage(`Room code: ${room.code}`);
    }
  };

  const buildInviteLink = (roomCode: string) => {
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    url.searchParams.set('invite', roomCode);
    return url.toString();
  };

  const copyInviteLink = async () => {
    if (!room) return;
    const inviteUrl = buildInviteLink(room.code);
    try {
      await navigator.clipboard?.writeText(inviteUrl);
      setCopied('link');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setMessage(`Invite link: ${inviteUrl}`);
    }
  };

  const openWhatsAppShare = () => {
    if (!room) return;
    const inviteUrl = buildInviteLink(room.code);
    const text = [
      '*PASS & MATCH* — Party Paper-Passing Game',
      '',
      `Room Code: *${room.code}*`,
      'Download / Open the app using the link below and enter the room code:',
      inviteUrl
    ].join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const hostPlayer = room?.players.find((p) => p.id === room.hostId);
  const availableOnlineFriends = onlineUsers.filter(
    (u) => u.id !== playerId && !room?.players.some((p) => p.id === u.id)
  );

  return (
    <main className="shell mx-auto max-w-[860px] px-3.5 py-5 sm:px-6 sm:py-7">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-7">
        <div className="brand-wrap flex min-w-0 items-center gap-3">
          <div className="logo flex shrink-0 items-center justify-center rounded-2xl" aria-hidden="true">
            <BrandLogo size={36} />
          </div>
          <div className="min-w-0">
            <div className="brand font-bold tracking-[2px]">PASS &amp; MATCH</div>
            <div className="tagline text-[11px] font-semibold tracking-widest">{t.tagline}</div>
          </div>
        </div>
        <div className="header-controls flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            className="sound-toggle inline-flex items-center gap-1.5 rounded-full transition-transform active:scale-95"
            onClick={toggleUiLang}
            aria-label={t.switchLangAria}
            title={t.switchLangAria}
          >
            <LanguageIcon size={15} />
            <span>{t.langButtonText}</span>
          </button>
          <button
            type="button"
            className={`sound-toggle inline-flex items-center gap-1.5 rounded-full transition-transform active:scale-95 ${soundMuted ? 'muted' : ''}`}
            onClick={toggleSound}
            aria-pressed={!soundMuted}
            aria-label={soundMuted ? t.unmuteAria : t.muteAria}
          >
            {soundMuted ? <SoundOffIcon size={15} /> : <SoundOnIcon size={15} />}
            <span>{soundMuted ? t.muted : t.sound}</span>
          </button>
          <div className={`conn-pill inline-flex items-center gap-2 rounded-full ${connected ? 'online' : 'offline'}`} aria-live="polite">
            <span className="dot" aria-hidden="true" />
            {connected ? t.live : t.reconnecting}
          </div>
        </div>
      </header>

      {!room ? (
        <section className="panel hero rounded-3xl backdrop-blur-md">
          <div className="eyebrow">{t.heroEyebrow}</div>
          <h1>
            {t.heroTitle1}
            <br />
            <em>{t.heroTitle2}</em>
          </h1>
          <p className="intro">
            {t.heroIntroBefore}
            <b>{t.heroIntroJet}</b>
            {t.heroIntroAfter}
          </p>

          {incomingInvites.length > 0 && (
            <div className="inapp-invites" role="status">
              {incomingInvites.map((inv) => (
                <div className="inapp-invite-card" key={inv.code}>
                  <div>
                    <strong>{inv.fromName}</strong> {t.sentInAppInvite}
                    <div className="invite-sub">
                      {t.roomCodeLabelShort} <b>{inv.code}</b> · {inv.playerCount} {t.inLobbySuffix}
                    </div>
                  </div>
                  <div className="invite-card-btns">
                    <button
                      type="button"
                      className="tiny"
                      onClick={() => acceptInvite(inv.code)}
                    >
                      {t.joinNow}
                    </button>
                    <button
                      type="button"
                      className="tiny secondary"
                      onClick={() =>
                        setIncomingInvites((prev) => prev.filter((item) => item.code !== inv.code))
                      }
                    >
                      {t.dismiss}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {invitedCode && (
            <div className="app-download-card">
              <div className="app-card-top">
                <div className="logo small-logo" aria-hidden="true">
                  <BrandLogo size={30} />
                </div>
                <div className="app-card-info">
                  <div className="app-card-title">{t.appTitle}</div>
                  <p>
                    {t.appDownloadDescBefore}
                    <strong>{invitedCode}</strong>
                    {t.appDownloadDescAfter}
                  </p>
                </div>
                <button
                  type="button"
                  className="tiny btn-with-icon"
                  onClick={handleInstallApp}
                >
                  <DownloadIcon size={15} />
                  <span>{installPrompt ? t.downloadApp : t.installApp}</span>
                </button>
              </div>
              {installHint && <p className="install-hint">{installHint}</p>}
            </div>
          )}

          <form onSubmit={joinRoom}>
            <label htmlFor="player-name">{t.yourNameLabel}</label>
            <input
              id="player-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.yourNamePlaceholder}
              maxLength={48}
              autoComplete="nickname"
              autoFocus={Boolean(invitedCode)}
            />

            {!invitedCode && (
              <div className="start-choice-grid">
                <button
                  type="button"
                  className="choice-card primary-choice"
                  onClick={startNewQuickGame}
                  disabled={!connected}
                >
                  <span className="choice-head btn-with-icon">
                    <PlayIcon size={18} />
                    <span>{t.startNewGame}</span>
                  </span>
                  <small>{t.startNewGameSub}</small>
                </button>

                <button
                  type="button"
                  className="choice-card secondary choice-secondary"
                  onClick={createRoom}
                  disabled={!connected}
                >
                  <span className="choice-head btn-with-icon">
                    <UsersIcon size={18} />
                    <span>{t.createRoom}</span>
                  </span>
                  <small>{t.createRoomSub}</small>
                </button>
              </div>
            )}

            <div className="join-box">
              <label htmlFor="room-code">
                {invitedCode ? t.enterRoomCodeToJoin : t.orJoinWithCode}
              </label>
              <div className="join">
                <input
                  id="room-code"
                  value={code}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                    setCode(next);
                    if (!next) setInvitedCode('');
                  }}
                  placeholder={t.codePlaceholder}
                  maxLength={5}
                  aria-label="Room code"
                />
                <button
                  type="submit"
                  className={invitedCode ? undefined : 'secondary'}
                  disabled={!connected}
                >
                  {t.joinRoom}
                </button>
              </div>
            </div>
          </form>

          {message && (
            <p className="error" role="alert">
              {message}
            </p>
          )}

          <div className="how">
            <b>{t.howToPlay}</b>
            <span>{t.how1}</span>
            <span>{t.how2}</span>
            <span>{t.how3}</span>
            <span>{t.how4}</span>
          </div>
        </section>
      ) : (
        <section className="panel game">
          <div className="roomtop">
            {room.isQuickGame ? (
              <div>
                <div className="eyebrow">{t.soloMode}</div>
                <div className="roomtitle">{t.quickGameTitle}</div>
              </div>
            ) : (
              <div>
                <div className="eyebrow">{t.roomCodeEyebrow}</div>
                <div className="roomcode">{room.code}</div>
              </div>
            )}
            <div className="roomtop-actions">
              <span className="meta-pill">
                {t.roundPrefix} {room.roundNumber}
              </span>
              {room.status !== 'lobby' && (
                <span className="meta-pill">
                  {targetMatch} {t.cardsSuffix}
                </span>
              )}
              {room.category && (
                <span className="meta-pill">{categoryLabel(room.category, uiLang)}</span>
              )}
              {!room.isQuickGame && (
                <>
                  <button type="button" className="tiny secondary btn-with-icon" onClick={copyRoomCode}>
                    {copied === 'code' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                    <span>{copied === 'code' ? t.copied : t.copyCode}</span>
                  </button>
                  <button type="button" className="tiny secondary btn-with-icon" onClick={copyInviteLink}>
                    {copied === 'link' ? <CheckIcon size={14} /> : <LinkIcon size={14} />}
                    <span>{copied === 'link' ? t.linkCopied : t.copyLink}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="players">
            <h3>
              {t.circleSeating} <small>({room.players.length} / 12)</small>
            </h3>
            <div className="playerlist">
              {room.players.map((p, idx) => {
                const isRoomHost = p.id === room.hostId;
                const isRoundShuffler =
                  (room.status === 'lobby' || room.status === 'shuffling') && p.id === shufflerId;
                const isActive = room.status === 'playing' && room.currentTurn === p.id;
                const isNext =
                  room.status === 'playing' && nextPlayer?.id === p.id && nextPlayer?.id !== room.currentTurn;
                return (
                  <span
                    className={`playerpill ${isActive ? 'active-turn' : ''} ${isNext ? 'next-turn' : ''}`}
                    key={p.id}
                  >
                    <span className="seat-num">{idx + 1}</span>
                    {isRoomHost && <CrownIcon size={13} className="host-crown" />}
                    {p.name}
                    {p.id === playerId ? ` ${t.youTag}` : ''}
                    {room.roundsHistory.length > 0 && (
                      <small className="score-tag">
                        {' '}
                        · {p.totalPoints} {t.ptsUnit}
                      </small>
                    )}
                    {room.status === 'playing' && (
                      <small className="card-count">
                        {' '}
                        · {p.cardCount} {t.papersUnit}
                      </small>
                    )}
                    {isRoundShuffler && (
                      <span className="badge shuffler-pill">{t.shufflerBadge}</span>
                    )}
                    {room.status === 'lobby' && !room.isQuickGame && activeWordMode === 'each' && (
                      <span className={`badge ${p.wordSubmitted ? 'ready-pill' : 'subtle'}`}>
                        {p.wordSubmitted ? t.wordReady : t.typing}
                      </span>
                    )}
                    {isActive && <span className="badge">{t.turnBadge}</span>}
                    {isNext && <span className="badge subtle">{t.nextBadge}</span>}
                  </span>
                );
              })}
            </div>
          </div>

          {room.status === 'lobby' && (
            <div className="setup">
              {!room.isQuickGame && (
                <div className="invite-panel">
                  <div className="invite-panel-head">
                    <h3>{t.inviteFriends}</h3>
                    <span className="meta-pill">
                      {t.codePrefix} {room.code}
                    </span>
                  </div>

                  <div className="invite-methods">
                    <div className="invite-method-box">
                      <div className="method-title">{t.alreadyHasApp}</div>
                      <p className="method-sub">{t.sendCodeSub}</p>
                      {availableOnlineFriends.length > 0 ? (
                        <div className="online-friends-list">
                          {availableOnlineFriends.map((u) => (
                            <div className="online-friend-row" key={u.id}>
                              <span>{u.name}</span>
                              <button
                                type="button"
                                className="tiny btn-with-icon"
                                onClick={() => sendInAppInvite(u.id)}
                              >
                                <SendIcon size={13} />
                                <span>{t.sendCodeBtn}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="method-empty">{t.noFriendsOnline}</p>
                      )}
                      {inviteStatus && <p className="invite-sent-msg">{inviteStatus}</p>}
                    </div>

                    <div className="invite-method-box whatsapp-box">
                      <div className="method-title">{t.doesNotHaveApp}</div>
                      <p className="method-sub">{t.waShareSub}</p>
                      <div className="wa-preview">
                        <div className="wa-app-row">
                          <BrandLogo size={24} />
                          <div>
                            <strong>PASS &amp; MATCH</strong>
                            <small>{t.waAppSub}</small>
                          </div>
                        </div>
                        <div className="wa-link-line">
                          {t.codePrefix} <b>{room.code}</b> · {buildInviteLink(room.code)}
                        </div>
                      </div>
                      <div className="wa-actions">
                        <button
                          type="button"
                          className="tiny wa-btn btn-with-icon"
                          onClick={openWhatsAppShare}
                        >
                          <MessageIcon size={15} />
                          <span>{t.sendOnWhatsApp}</span>
                        </button>
                        <button
                          type="button"
                          className="tiny secondary btn-with-icon"
                          onClick={copyInviteLink}
                        >
                          {copied === 'link' ? <CheckIcon size={14} /> : <LinkIcon size={14} />}
                          <span>{copied === 'link' ? t.linkCopied : t.copyLink}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <h2>{t.readyForRound(room.roundNumber)}</h2>
              <p>{t.setupSub(room.players.length, canManageRound ? matchSize : targetMatch)}</p>
              {shufflerPlayer && (
                <div className={`shuffler-turn-banner ${isShuffler ? 'is-me' : ''}`}>
                  {t.roundShufflerBanner(room.roundNumber, shufflerPlayer.name, isShuffler)}
                </div>
              )}

              {canManageRound ? (
                <>
                  {room.isQuickGame && (
                    <>
                      <label>{t.aiBotsLabel(botCount, playerCount)}</label>
                      <div className="match-size-row" role="group" aria-label="Number of AI bots">
                        {BOT_COUNTS.map((count) => (
                          <button
                            type="button"
                            key={count}
                            className={botCount === count ? 'chosen tiny' : 'secondary tiny'}
                            aria-pressed={botCount === count}
                            onClick={() => {
                              setBotCount(count);
                              syncLobbyConfig({ botCount: count });
                            }}
                          >
                            {t.botsBtn(count)}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  <label>{t.step1Cards}</label>
                  <div className="match-size-row" role="group" aria-label="Cards to match">
                    {MATCH_SIZES.map((size) => (
                      <button
                        type="button"
                        key={size}
                        className={matchSize === size ? 'chosen tiny' : 'secondary tiny'}
                        aria-pressed={matchSize === size}
                        onClick={() => {
                          setMatchSize(size);
                          syncLobbyConfig({ matchSize: size });
                        }}
                      >
                        {size} {t.cardsSuffix}
                      </button>
                    ))}
                  </div>

                  <label>{t.step2Category}</label>
                  <div className="categories" role="group" aria-label="Word categories">
                    {CATEGORIES.map((c) => (
                      <button
                        type="button"
                        key={c}
                        className={category === c ? 'chosen' : 'secondary'}
                        aria-pressed={category === c}
                        onClick={() => {
                          setCategory(c);
                          setMessage('');
                          const nextMode = c === 'Custom' && wordEntryMode === 'auto' ? 'each' : wordEntryMode;
                          if (nextMode !== wordEntryMode) setWordEntryMode(nextMode);
                          syncLobbyConfig({ category: c, wordMode: nextMode });
                        }}
                      >
                        {categoryLabel(c, uiLang)}
                      </button>
                    ))}
                  </div>

                  <div className="mode-toggle" role="group" aria-label="Word entry mode">
                    {!room.isQuickGame && (
                      <button
                        type="button"
                        className={wordEntryMode === 'each' ? 'chosen tiny' : 'secondary tiny'}
                        aria-pressed={wordEntryMode === 'each'}
                        onClick={() => {
                          setWordEntryMode('each');
                          syncLobbyConfig({ wordMode: 'each' });
                        }}
                      >
                        {t.eachWritesWord}
                      </button>
                    )}
                    <button
                      type="button"
                      className={wordEntryMode === 'write' ? 'chosen tiny' : 'secondary tiny'}
                      aria-pressed={wordEntryMode === 'write'}
                      onClick={() => {
                        setWordEntryMode('write');
                        syncLobbyConfig({ wordMode: 'write' });
                      }}
                    >
                      {t.hostWritesAll}
                    </button>
                    {category !== 'Custom' && (
                      <button
                        type="button"
                        className={wordEntryMode === 'auto' ? 'chosen tiny' : 'secondary tiny'}
                        aria-pressed={wordEntryMode === 'auto'}
                        onClick={() => {
                          setWordEntryMode('auto');
                          syncLobbyConfig({ wordMode: 'auto' });
                        }}
                      >
                        {t.autoPick(categoryLabel(category, uiLang))}
                      </button>
                    )}
                    {wordEntryMode === 'auto' && category !== 'Custom' && (
                      <>
                        <button
                          type="button"
                          className={wordLang === 'en' ? 'chosen tiny' : 'secondary tiny'}
                          onClick={() => setWordLang('en')}
                        >
                          English
                        </button>
                        <button
                          type="button"
                          className={wordLang === 'ta' ? 'chosen tiny' : 'secondary tiny'}
                          onClick={() => setWordLang('ta')}
                        >
                          தமிழ்
                        </button>
                      </>
                    )}
                  </div>

                  {activeWordMode === 'each' && !room.isQuickGame && (
                    <div className="custom-box each-word-box">
                      {category === 'Custom' && (
                        <>
                          <label htmlFor="custom-topic">{t.customTopicLabel}</label>
                          <input
                            id="custom-topic"
                            value={customTopic}
                            onChange={(e) => {
                              setCustomTopic(e.target.value);
                              syncLobbyConfig({ customCategoryName: e.target.value });
                            }}
                            placeholder={t.customTopicPlaceholder}
                            maxLength={48}
                          />
                        </>
                      )}
                      <div className="custom-header">
                        <label htmlFor="my-one-word">
                          {t.submitSecretWord(categoryLabel(category, uiLang), category === 'Custom')}
                        </label>
                        <span className={`word-counter ${submittedCount === playerCount ? 'ready' : ''}`}>
                          {t.playersReadyCount(submittedCount, playerCount)}
                        </span>
                      </div>
                      <form className="each-word-form" onSubmit={submitMyWord}>
                        <input
                          id="my-one-word"
                          value={myWordInput}
                          onChange={(e) => setMyWordInput(e.target.value)}
                          placeholder={t.typeOneWordPlaceholder(categoryLabel(category, uiLang))}
                          maxLength={64}
                        />
                        <button type="submit" className="tiny">
                          {room.mySubmittedWord ? t.updateWord : t.submitWord}
                        </button>
                      </form>
                      {room.mySubmittedWord && (
                        <p className="submitted-note">
                          {t.wordLockedIn} <strong>{room.mySubmittedWord}</strong>
                        </p>
                      )}
                    </div>
                  )}

                  {isWriteMode && (
                    <div className="custom-box">
                      {category === 'Custom' && (
                        <>
                          <label htmlFor="custom-topic">{t.customTopicLabel}</label>
                          <input
                            id="custom-topic"
                            value={customTopic}
                            onChange={(e) => {
                              setCustomTopic(e.target.value);
                              syncLobbyConfig({ customCategoryName: e.target.value });
                            }}
                            placeholder={t.customTopicPlaceholder}
                            maxLength={48}
                          />
                        </>
                      )}

                      <div className="custom-header">
                        <label>
                          {t.enterDiffWords(playerCount, categoryLabel(category, uiLang), category === 'Custom')}
                        </label>
                        <div className="custom-tools">
                          {category !== 'Custom' && (
                            <>
                              <button
                                type="button"
                                className="tiny secondary"
                                onClick={() => autoFillWords('en')}
                              >
                                {t.sampleEn}
                              </button>
                              <button
                                type="button"
                                className="tiny secondary"
                                onClick={() => autoFillWords('ta')}
                              >
                                {t.sampleTa}
                              </button>
                            </>
                          )}
                          <button type="button" className="tiny secondary" onClick={clearWordSlots}>
                            {t.clear}
                          </button>
                          <span
                            className={`word-counter ${parsedWords.unique.length === playerCount && !parsedWords.hasDuplicates
                                ? 'ready'
                                : ''
                              }`}
                          >
                            {t.wordsCount(parsedWords.unique.length, playerCount)}
                          </span>
                        </div>
                      </div>

                      <div className="word-grid">
                        {wordSlots.map((val, idx) => (
                          <div className="word-slot" key={idx}>
                            <span className="slot-num">{idx + 1}</span>
                            <input
                              value={val}
                              onChange={(e) => handleWordSlotChange(idx, e.target.value)}
                              placeholder={
                                SAMPLE_WORDS[category]?.[idx] && TAMIL_SAMPLE_WORDS[category]?.[idx]
                                  ? `e.g. ${SAMPLE_WORDS[category][idx]} / ${TAMIL_SAMPLE_WORDS[category][idx]}`
                                  : t.wordSlotPlaceholder(idx + 1)
                              }
                              maxLength={64}
                              aria-label={`${category} word ${idx + 1}`}
                            />
                          </div>
                        ))}
                      </div>

                      {parsedWords.hasDuplicates && (
                        <p className="hint-warn">{t.duplicateWordsWarn}</p>
                      )}
                    </div>
                  )}

                  {playerCount >= 2 && (
                    <div className="marks-box">
                      <div className="custom-header">
                        <label>{t.marksStepLabel(playerCount)}</label>
                      </div>
                      <div className="marks-grid">
                        {pointsInputs.map((pts, idx) => (
                          <div className="mark-item" key={idx}>
                            <span className="mark-rank">{ordinalLabel(idx + 1, uiLang)}</span>
                            <input
                              type="number"
                              min={0}
                              max={1000}
                              value={pts}
                              onChange={(e) => updatePointForRank(idx, e.target.value)}
                              aria-label={`Points for ${ordinal(idx + 1)} place`}
                            />
                            <span className="mark-unit">{t.ptsUnit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="lobby-actions">
                    <button
                      type="button"
                      onClick={startGame}
                      disabled={playerCount < 2 || !wordsReady}
                    >
                      {playerCount < 2
                        ? t.waitingMinPlayers
                        : t.shuffleAndStart(room.roundNumber)}
                    </button>

                    {room.roundsHistory.length > 0 && isHost && (
                      <button type="button" className="secondary" onClick={finishSession}>
                        {t.enoughShowFinal}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="guest-lobby-box">
                  <div className="guest-meta-row">
                    <span className="meta-pill">
                      {t.categoryLabelPrefix}{' '}
                      {activeCategory === 'Custom' && activeCustomTopic
                        ? `${categoryLabel('Custom', uiLang)}: ${activeCustomTopic}`
                        : categoryLabel(activeCategory, uiLang)}
                    </span>
                    <span className="meta-pill">
                      {room.matchSize} {t.cardsSuffix}
                    </span>
                  </div>

                  {activeWordMode === 'each' ? (
                    <div className="custom-box each-word-box">
                      <div className="custom-header">
                        <label htmlFor="guest-one-word">
                          {t.guestEnterOneWord(
                            categoryLabel(activeCategory, uiLang),
                            activeCategory === 'Custom'
                          )}
                        </label>
                        <span className={`word-counter ${submittedCount === playerCount ? 'ready' : ''}`}>
                          {t.playersReadyCount(submittedCount, playerCount)}
                        </span>
                      </div>
                      <form className="each-word-form" onSubmit={submitMyWord}>
                        <input
                          id="guest-one-word"
                          value={myWordInput}
                          onChange={(e) => setMyWordInput(e.target.value)}
                          placeholder={t.guestTypeWordPlaceholder(categoryLabel(activeCategory, uiLang))}
                          maxLength={64}
                        />
                        <button type="submit" className="tiny">
                          {room.mySubmittedWord ? t.updateWord : t.submitWord}
                        </button>
                      </form>
                      {room.mySubmittedWord && (
                        <p className="submitted-note">
                          {t.wordLockedIn} <strong>{room.mySubmittedWord}</strong>
                        </p>
                      )}
                    </div>
                  ) : null}

                  <p className="waiting">
                    {t.waitingForHostRound(
                      shufflerPlayer?.name || hostPlayer?.name || 'host',
                      room.roundNumber
                    )}
                  </p>
                  {room.roundsHistory.length > 0 && isHost && (
                    <div className="lobby-actions">
                      <button type="button" className="secondary" onClick={finishSession}>
                        {t.enoughShowFinal}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {room.roundsHistory.length > 0 && (
                <ScoreSheet
                  players={room.players}
                  roundsHistory={room.roundsHistory}
                  standings={room.sessionStandings}
                  uiLang={uiLang}
                />
              )}
            </div>
          )}

          {room.status === 'shuffling' && (
            <div className="shuffle-stage" aria-live="polite">
              <div className="eyebrow">{t.shufflingEyebrow(room.roundNumber)}</div>
              <h2>
                {shufflerPlayer
                  ? t.shufflingTitleFor(
                      shufflerPlayer.name,
                      isShuffler,
                      room.players.length * targetMatch
                    )
                  : t.shufflingTitle(room.players.length * targetMatch)}
              </h2>

              <div className="shuffle-bowl" aria-hidden="true">
                <div className="chit-cloud">
                  {Array.from({ length: Math.min(room.players.length * targetMatch, 12) }, (_, idx) => (
                    <span
                      key={idx}
                      className={`folded-chit chit-${(idx % 6) + 1}`}
                    />
                  ))}
                </div>
                <div className="cupped-hands">🤲</div>
              </div>

              <p className="shuffle-sub">
                {t.shufflingSub(room.players.length, targetMatch)}
              </p>
            </div>
          )}

          {room.status === 'playing' && (
            <div className="play-area">
              {canCallJet ? (
                <div className="jet-ready-banner" role="alert">
                  <div>
                    <strong>{t.matchingBannerTitle(targetMatch, myMatchedWord)}</strong>
                    <p>{t.matchingBannerSub(targetMatch)}</p>
                  </div>
                  <button type="button" className="jet-btn btn-with-icon" onClick={callJet}>
                    <HandIcon size={20} />
                    <span>{t.callJetBtn}</span>
                  </button>
                </div>
              ) : (
                <div className={`turnbanner ${myTurn ? 'yours' : ''}`} aria-live="polite">
                  <div className="turnbanner-top">
                    <span>
                      {hasMatchWithFour
                        ? t.turnExtraCardMatch(
                            targetMatch,
                            myMatchedWord,
                            nextPlayer?.name ?? t.nextPlayerFallback
                          )
                        : myTurn
                          ? secondsLeft === 0
                            ? t.turnHurry(nextPlayer?.name ?? t.nextPlayerFallback)
                            : t.turnYours(nextPlayer?.name ?? t.nextPlayerFallback)
                          : secondsLeft === 0
                            ? t.turnWaitingQuickly(activePlayer?.name ?? t.nextPlayerShort)
                            : t.turnOther(
                                activePlayer?.name ?? t.nextPlayerShort,
                                nextPlayer?.name ?? t.nextPlayerFallback
                              )}
                    </span>
                    {secondsLeft !== null && room.turnDuration > 0 && (
                      <span className={`turn-timer ${secondsLeft <= 3 ? 'urgent' : ''}`}>
                        <TimerIcon size={14} />
                        <span>{secondsLeft}s</span>
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="hand-header">
                <h2>
                  {t.yourPapers} <small>({myCards.length})</small>
                </h2>
                <span className="pass-counter">
                  {unopenedCount > 0
                    ? t.tapToOpenChits(unopenedCount)
                    : `${t.passesPrefix} ${room.passCount}`}
                </span>
              </div>

              <div className="cards">
                {myCards.map((card, i) => {
                  const isOpened = Boolean(revealedCards[i]);
                  const isNewlyReceived =
                    myTurn && room.receivedCard !== null && i === myCards.length - 1;
                  const isSelected = isOpened && selectedIndex === i;
                  const isMatchCard =
                    isOpened && allCardsRevealed && myMatchedWord !== null && card === myMatchedWord;
                  const canSelectToPass = myTurn && !canCallJet && allCardsRevealed;
                  const clickable = !isOpened || canSelectToPass;

                  return (
                    <button
                      type="button"
                      key={`${i}-${isOpened ? 'open' : 'closed'}`}
                      className={`paper ${!isOpened ? 'folded' : 'unfolded'} ${room.passCount === 0 && !isOpened ? 'deal-in' : ''
                        } ${isSelected ? 'selected' : ''} ${isNewlyReceived ? 'received' : ''
                        } ${isMatchCard ? 'matched-glow' : ''}`}
                      style={
                        room.passCount === 0 && !isOpened ? { animationDelay: `${i * 90}ms` } : undefined
                      }
                      aria-pressed={isOpened ? isSelected : undefined}
                      aria-label={isOpened ? card : `Folded chit ${i + 1}, tap to open`}
                      onClick={() => handleCardClick(i)}
                      disabled={!clickable}
                    >
                      {isNewlyReceived && <span className="new-tag">{t.newTag}</span>}
                      {isOpened ? (
                        <span className="chit-word">{card}</span>
                      ) : (
                        <span className="chit-folded-face">
                          <span className="chit-crease" aria-hidden="true" />
                          <span className="chit-label">{t.chitLabel(i + 1)}</span>
                          <small>{t.tapToOpen}</small>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {myTurn && !canCallJet && (
                <button
                  type="button"
                  onClick={passPaper}
                  disabled={selectedIndex === null || !allCardsRevealed}
                  className="pass-btn btn-with-icon"
                >
                  <span>
                    {!allCardsRevealed
                      ? t.openChitsFirst(unopenedCount)
                      : t.passSelectedPaper(nextPlayer?.name ?? t.nextPlayerShort)}
                  </span>
                  {allCardsRevealed && <ArrowRightIcon size={16} />}
                </button>
              )}

              {showPassReminder && myTurn && !canCallJet && (
                <div className="pass-reminder-overlay" role="dialog" aria-modal="true" aria-labelledby="pass-reminder-title">
                  <div className="pass-reminder-modal">
                    <div className="reminder-icon-badge" aria-hidden="true">
                      <TimerIcon size={28} />
                    </div>
                    <h3 id="pass-reminder-title">{t.reminderTitle}</h3>
                    <p>
                      {!allCardsRevealed
                        ? t.reminderBodyUnopened(unopenedCount)
                        : t.reminderBodyOpened(nextPlayer?.name ?? t.nextPlayerFallback)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowPassReminder(false)}
                    >
                      {t.reminderBtn}
                    </button>
                  </div>
                </div>
              )}

              <div className="lastpass" aria-live="polite">
                {room.lastPass ? (
                  <>
                    {t.passedPaperLine(room.lastPass.from, room.lastPass.to)}
                    {room.lastPass.toId === playerId &&
                      room.receivedCard &&
                      revealedCards[myCards.length - 1] && (
                        <strong>{t.youReceivedWord(room.receivedCard)}</strong>
                      )}
                  </>
                ) : (
                  t.papersDealtTap
                )}
              </div>
            </div>
          )}

          {room.status === 'jet_race' && (
            <div className="jet-arena">
              <div className="jet-alert" role="alert">
                <div className="eyebrow">
                  {t.jetCalledEyebrow(targetMatch, room.winner?.word ?? '')}
                </div>
                <h2 className="heading-with-icon">
                  <HandIcon size={28} />
                  <span>{t.calledJetHeading(room.winner?.name ?? '')}</span>
                </h2>
                <p>{t.putHandInstruction}</p>
              </div>

              {!myHandStackEntry ? (
                <button type="button" className="put-hand-btn" onClick={putHand}>
                  <span className="btn-with-icon">
                    <HandIcon size={24} />
                    <span>{t.putHandNow}</span>
                  </span>
                  <small>{t.tapOrSpace}</small>
                </button>
              ) : (
                <div className="hand-placed-note btn-with-icon">
                  <HandIcon size={18} />
                  <span>{t.handPlacedRank(ordinalLabel(myHandStackEntry.rank, uiLang))}</span>
                </div>
              )}

              <div className="hand-stack-pile">
                <h3>{t.handStackOrder}</h3>
                <div className="stack-layers">
                  {room.handStack.map((entry) => (
                    <div
                      key={entry.id}
                      className={`stack-layer ${entry.calledJet ? 'jet-caller' : ''}`}
                    >
                      <span className="stack-rank icon-inline">
                        <MedalIcon rank={entry.rank} size={16} />
                        <span>{ordinalLabel(entry.rank, uiLang)}</span>
                      </span>
                      <span className="stack-name icon-inline">
                        <HandIcon size={15} />
                        <span>
                          {entry.name}
                          {entry.id === playerId ? ` ${t.youTag}` : ''}
                        </span>
                      </span>
                      <span className="stack-tag">
                        {entry.calledJet ? t.jetTag : t.placedHandTag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {isHost && (
                <button type="button" className="tiny secondary" onClick={finishJetRace}>
                  {t.lockFinishRound}
                </button>
              )}
            </div>
          )}

          {room.status === 'finished' && (() => {
            const isRoundWinner = room.winner?.id === playerId;
            return (
              <div className="winner">
                {isRoundWinner ? (
                  <TrophyCelebration variant="papers" />
                ) : (
                  <div className="trophy-badge" aria-hidden="true">
                    <HandIcon size={30} />
                  </div>
                )}
                <div className="eyebrow">
                  {t.roundCompleteEyebrow(room.roundNumber, room.passCount)}
                </div>
                <h2>
                  {isRoundWinner
                    ? t.youWonRound(room.roundNumber)
                    : t.calledJetFirst(room.winner?.name ?? '')}
                </h2>
              <p>{t.matchedSummary(targetMatch, room.winner?.word ?? '')}</p>

              {room.currentRoundStandings && (
                <div className="round-marks">
                  <h3>{t.roundHandStackPlacement(room.roundNumber)}</h3>
                  <div className="round-ranks">
                    {room.currentRoundStandings.map((s) => (
                      <div key={s.id} className={`rank-row rank-${s.rank}`}>
                        <span className="rank-medal icon-inline">
                          <MedalIcon rank={s.rank} size={16} />
                          <span>{ordinalLabel(s.rank, uiLang)}</span>
                        </span>
                        <span className="rank-name">
                          {s.name}
                          {s.id === playerId ? ` ${t.youTag}` : ''}
                        </span>
                        <span className="rank-detail">
                          {s.calledJet
                            ? t.calledJetDetail
                            : s.autoPlaced
                              ? t.lastHandDetail
                              : t.stackedHandDetail}
                        </span>
                        <span className="rank-pts">
                          +{s.points} {t.ptsUnit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <ScoreSheet
                players={room.players}
                roundsHistory={room.roundsHistory}
                standings={room.sessionStandings}
                uiLang={uiLang}
              />

              {room.finalHands && (
                <div className="final-hands">
                  <h3>{t.finalHandsTitle}</h3>
                  <div className="final-grid">
                    {room.finalHands.map((hand) => (
                      <div
                        key={hand.id}
                        className={`final-card ${hand.id === room.winner?.id ? 'is-winner' : ''}`}
                      >
                        <div className="final-name icon-inline">
                          {hand.id === room.winner?.id && <HandIcon size={14} />}
                          <span>
                            {hand.name}
                            {hand.id === playerId ? ` ${t.youTag}` : ''}
                          </span>
                        </div>
                        <div className="final-chips">
                          {hand.cards.map((c, idx) => (
                            <span
                              key={`${c}-${idx}`}
                              className={`mini-chip ${hand.id === room.winner?.id && c === room.winner?.word ? 'match' : ''
                                }`}
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="winner-actions">
                {nextShufflerPlayer && (
                  <p className="next-shuffler-hint">
                    {t.nextShufflerNote(
                      room.roundNumber + 1,
                      nextShufflerPlayer.name,
                      nextShufflerPlayer.id === playerId
                    )}
                  </p>
                )}
                {isHost ? (
                  <div className="host-end-actions">
                    <button type="button" className="btn-with-icon" onClick={nextRound}>
                      <span>{t.nextRoundBtn(room.roundNumber + 1)}</span>
                      <ArrowRightIcon size={16} />
                    </button>
                    <button type="button" className="secondary" onClick={finishSession}>
                      {t.enoughFinalizeMarks}
                    </button>
                  </div>
                ) : (
                  <p className="waiting">
                    {t.waitingHostNextRound(hostPlayer?.name || 'host', room.roundNumber + 1)}
                  </p>
                )}
              </div>
            </div>
            );
          })()}

          {room.status === 'session_ended' && (() => {
            const mySessionStanding = room.sessionStandings.find((s) => s.id === playerId);
            const isSessionChampion = mySessionStanding?.rank === 1;
            const replayCrackers = () => {
              setCrackerReplayKey((k) => k + 1);
              playCrackersBurst();
            };
            return (
              <div className="winner final-podium">
                {isSessionChampion && <FullPageCrackers replayKey={crackerReplayKey} />}

                {isSessionChampion ? (
                  <ChampionTrophyShowcase
                    winnerName={mySessionStanding?.name || room.sessionStandings[0]?.name || 'Champion'}
                    totalPoints={mySessionStanding?.totalPoints ?? 0}
                    wins={mySessionStanding?.wins ?? 0}
                    onReplay={replayCrackers}
                    uiLang={uiLang}
                  />
                ) : (
                  <div className="trophy-badge champion" aria-hidden="true">
                    <TrophyIcon size={32} />
                  </div>
                )}

                <div className="eyebrow">
                  {t.finalScoreSheetEyebrow(room.roundsHistory.length)}
                </div>
                {!isSessionChampion && (
                  <h2>{t.overallFirstHeading(room.sessionStandings[0]?.name)}</h2>
                )}
                <p>{t.marksTalliedSub}</p>

              <ScoreSheet
                players={room.players}
                roundsHistory={room.roundsHistory}
                standings={room.sessionStandings}
                isFinal
                uiLang={uiLang}
              />

              <div className="podium-list">
                {room.sessionStandings.map((s) => (
                  <div key={s.id} className={`podium-card place-${s.rank}`}>
                    <div className="podium-left">
                      <span className="podium-medal">
                        <MedalIcon rank={s.rank} size={24} />
                      </span>
                      <div>
                        <div className="podium-title">
                          {t.winnerRankTitle(ordinalLabel(s.rank, uiLang), s.name)}
                          {s.id === playerId ? ` ${t.youTag}` : ''}
                        </div>
                        <div className="podium-sub">{t.jetWinsSub(s.wins)}</div>
                      </div>
                    </div>
                    <div className="podium-score">
                      {s.totalPoints} {t.ptsUnit}
                    </div>
                  </div>
                ))}
              </div>

              <div className="winner-actions">
                {nextShufflerPlayer && (
                  <p className="next-shuffler-hint">
                    {t.nextShufflerNote(
                      room.roundNumber + 1,
                      nextShufflerPlayer.name,
                      nextShufflerPlayer.id === playerId
                    )}
                  </p>
                )}
                {isHost ? (
                  <button type="button" onClick={startNewSession}>
                    {t.startBrandNewMatch}
                  </button>
                ) : (
                  <p className="waiting">
                    {t.waitingHostNewMatch(hostPlayer?.name || 'host')}
                  </p>
                )}
              </div>
            </div>
            );
          })()}

          {room.status === 'paused' && (
            <div className="paused-box">
              <p className="error" role="alert">
                {room.pausedReason || t.pausedDefault}
              </p>
              {isHost && (
                <div className="host-end-actions">
                  {room.players.length >= 1 && (
                    <button type="button" onClick={nextRound}>
                      {t.returnRoomLobby}
                    </button>
                  )}
                  {room.roundsHistory.length > 0 && (
                    <button type="button" className="secondary" onClick={finishSession}>
                      {t.finalizeCalculateMarks}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {message && room.status !== 'paused' && (
            <p className="error" role="alert">
              {message}
            </p>
          )}

          <button type="button" className="exit secondary" onClick={leaveRoom}>
            {room.isQuickGame ? t.exitGame : t.leaveRoom}
          </button>
        </section>
      )}

      <footer className="my-6 text-center text-xs text-slate-400">
        {t.footerNote}
      </footer>
    </main>
  );
}

function ScoreSheet({
  players,
  roundsHistory,
  standings,
  isFinal = false,
  uiLang = 'en'
}: {
  players: Player[];
  roundsHistory: RoundRecord[];
  standings: SessionStanding[];
  isFinal?: boolean;
  uiLang?: UiLang;
}) {
  if (!roundsHistory.length || !standings.length) return null;
  const t = getUiText(uiLang);

  const standingById = new Map(standings.map((s) => [s.id, s]));
  const orderedCols: SessionStanding[] = [];
  const seen = new Set<string>();
  for (const p of players) {
    const s = standingById.get(p.id);
    if (s) {
      orderedCols.push(s);
      seen.add(p.id);
    }
  }
  for (const s of standings) {
    if (!seen.has(s.id)) {
      orderedCols.push(s);
    }
  }

  return (
    <div className="scoreboard-wrap">
      <div className="paper-sheet">
        <div className="sheet-title-row">
          <h3 className="icon-inline">
            <SheetIcon size={18} />
            <span>{t.marksPaperSheet}</span>
          </h3>
          {isFinal && <span className="final-stamp">{t.finalResultStamp}</span>}
        </div>
        <div
          className="table-scroll paper-scroll"
          role="region"
          tabIndex={0}
          aria-label={t.marksPaperSheet}
        >
          <table className="scoreboard notebook-sheet ruled-paper">
            <thead>
              <tr>
                <th>{t.roundCol}</th>
                {orderedCols.map((s, idx) => (
                  <th key={s.id} className={s.rank === 1 && isFinal ? 'winner-col-head' : ''}>
                    <div className="col-player-num">{t.playerCol(idx + 1)}</div>
                    <div className="col-player-name">{s.name}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roundsHistory.map((r) => (
                <tr key={r.roundNumber}>
                  <td className="round-label">
                    {t.roundPrefix} {r.roundNumber}
                    {r.category ? (
                      <small className="round-cat"> · {categoryLabel(r.category, uiLang)}</small>
                    ) : (
                      ''
                    )}
                  </td>
                  {orderedCols.map((s) => {
                    const rp = s.roundPoints[r.roundNumber];
                    return (
                      <td key={s.id}>
                        {rp ? (
                          <span className="sheet-cell">
                            <strong>{rp.points}</strong>
                            <small className="sheet-rank">{ordinalLabel(rp.rank, uiLang)}</small>
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="total-row">
                <td>{t.totalCol}</td>
                {orderedCols.map((s) => (
                  <td key={s.id} className="total-col">
                    {s.totalPoints}
                  </td>
                ))}
              </tr>
              <tr className="place-row">
                <td>{isFinal ? t.winnerCol : t.standingCol}</td>
                {orderedCols.map((s) => (
                  <td key={s.id} className={s.rank === 1 ? 'first-place-cell' : ''}>
                    <span className="icon-inline center-inline">
                      <MedalIcon rank={s.rank} size={15} />
                      <span>{ordinalLabel(s.rank, uiLang)}</span>
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const FLYING_PAPERS = [
  { tx: '-136px', ty: '-110px', rot: '-210deg', tilt: '-24deg', delay: '0s', dur: '1.9s', tone: 'cream', shape: 'chit' },
  { tx: '-104px', ty: '-138px', rot: '185deg', tilt: '30deg', delay: '0.08s', dur: '2.1s', tone: 'gold', shape: 'ribbon' },
  { tx: '-74px', ty: '-122px', rot: '-260deg', tilt: '-18deg', delay: '0.04s', dur: '1.85s', tone: 'coral', shape: 'chit' },
  { tx: '-44px', ty: '-148px', rot: '240deg', tilt: '26deg', delay: '0.14s', dur: '2.2s', tone: 'mint', shape: 'chit' },
  { tx: '-16px', ty: '-132px', rot: '-175deg', tilt: '-32deg', delay: '0.02s', dur: '2.05s', tone: 'violet', shape: 'ribbon' },
  { tx: '18px', ty: '-146px', rot: '220deg', tilt: '20deg', delay: '0.1s', dur: '1.95s', tone: 'cream', shape: 'chit' },
  { tx: '50px', ty: '-128px', rot: '-245deg', tilt: '-28deg', delay: '0.06s', dur: '2.15s', tone: 'gold', shape: 'chit' },
  { tx: '84px', ty: '-136px', rot: '275deg', tilt: '34deg', delay: '0.16s', dur: '1.9s', tone: 'coral', shape: 'ribbon' },
  { tx: '118px', ty: '-114px', rot: '-195deg', tilt: '-22deg', delay: '0.05s', dur: '2.1s', tone: 'mint', shape: 'chit' },
  { tx: '146px', ty: '-92px', rot: '250deg', tilt: '18deg', delay: '0.12s', dur: '2.0s', tone: 'cream', shape: 'chit' },
  { tx: '-152px', ty: '-68px', rot: '295deg', tilt: '-35deg', delay: '0.24s', dur: '2.15s', tone: 'gold', shape: 'ribbon' },
  { tx: '154px', ty: '-58px', rot: '-310deg', tilt: '28deg', delay: '0.26s', dur: '2.2s', tone: 'violet', shape: 'chit' },
  { tx: '-122px', ty: '-118px', rot: '215deg', tilt: '24deg', delay: '0.52s', dur: '2.05s', tone: 'coral', shape: 'chit' },
  { tx: '-88px', ty: '-142px', rot: '-230deg', tilt: '-26deg', delay: '0.6s', dur: '2.25s', tone: 'cream', shape: 'chit' },
  { tx: '-54px', ty: '-126px', rot: '195deg', tilt: '32deg', delay: '0.46s', dur: '1.95s', tone: 'gold', shape: 'chit' },
  { tx: '-20px', ty: '-150px', rot: '-270deg', tilt: '-20deg', delay: '0.68s', dur: '2.1s', tone: 'mint', shape: 'ribbon' },
  { tx: '24px', ty: '-134px', rot: '260deg', tilt: '22deg', delay: '0.55s', dur: '2.0s', tone: 'violet', shape: 'chit' },
  { tx: '62px', ty: '-146px', rot: '-215deg', tilt: '-30deg', delay: '0.64s', dur: '2.2s', tone: 'cream', shape: 'ribbon' },
  { tx: '98px', ty: '-120px', rot: '235deg', tilt: '26deg', delay: '0.48s', dur: '1.9s', tone: 'gold', shape: 'chit' },
  { tx: '132px', ty: '-104px', rot: '-255deg', tilt: '-24deg', delay: '0.72s', dur: '2.15s', tone: 'coral', shape: 'chit' },
  { tx: '-140px', ty: '-88px', rot: '185deg', tilt: '16deg', delay: '0.82s', dur: '2.05s', tone: 'mint', shape: 'chit' },
  { tx: '140px', ty: '-82px', rot: '-190deg', tilt: '-18deg', delay: '0.86s', dur: '2.1s', tone: 'cream', shape: 'ribbon' }
] as const;

const FULL_PAGE_CRACKERS = [
  { left: '12%', top: '16%', delay: '0.04s', color: '#ffd166', scale: 1.25 },
  { left: '86%', top: '18%', delay: '0.22s', color: '#ff5e7e', scale: 1.2 },
  { left: '50%', top: '14%', delay: '0.42s', color: '#5eead4', scale: 1.38 },
  { left: '22%', top: '42%', delay: '0.68s', color: '#c084fc', scale: 1.15 },
  { left: '78%', top: '44%', delay: '0.9s', color: '#38bdf8', scale: 1.2 },
  { left: '14%', top: '74%', delay: '1.15s', color: '#fb923c', scale: 1.1 },
  { left: '86%', top: '72%', delay: '1.36s', color: '#a3e635', scale: 1.15 },
  { left: '34%', top: '24%', delay: '1.62s', color: '#ffd166', scale: 1.3 },
  { left: '66%', top: '26%', delay: '1.86s', color: '#ff5e7e', scale: 1.28 },
  { left: '50%', top: '52%', delay: '2.12s', color: '#5eead4', scale: 1.35 },
  { left: '18%', top: '28%', delay: '2.38s', color: '#38bdf8', scale: 1.12 },
  { left: '82%', top: '30%', delay: '2.62s', color: '#c084fc', scale: 1.18 },
  { left: '36%', top: '78%', delay: '2.86s', color: '#ffd166', scale: 1.1 },
  { left: '65%', top: '78%', delay: '3.08s', color: '#fb923c', scale: 1.15 }
] as const;

const FULL_CRACKER_ANGLES = [
  0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5
];

function FullPageCrackers({ replayKey }: { replayKey: number }) {
  return (
    <div key={replayKey} className="full-page-crackers" aria-hidden="true">
      {FULL_PAGE_CRACKERS.map((burst, bIdx) => {
        const burstStyle: Record<string, string | number> = {
          left: burst.left,
          top: burst.top,
          '--burst-delay': burst.delay,
          '--burst-color': burst.color,
          '--burst-scale': burst.scale
        };
        return (
          <span key={bIdx} className="page-cracker-burst" style={burstStyle}>
            <span className="page-cracker-ring" />
            <span className="page-cracker-ring ring-outer" />
            <span className="page-cracker-core" />
            {FULL_CRACKER_ANGLES.map((deg, sIdx) => {
              const sparkStyle: Record<string, string | number> = {
                '--angle': `${deg}deg`,
                '--dist': `${sIdx % 2 === 0 ? 108 : 74}px`
              };
              return <span key={sIdx} className="page-cracker-spark" style={sparkStyle} />;
            })}
          </span>
        );
      })}
    </div>
  );
}

function ChampionTrophyShowcase({
  winnerName,
  totalPoints,
  wins,
  onReplay,
  uiLang
}: {
  winnerName: string;
  totalPoints: number;
  wins: number;
  onReplay: () => void;
  uiLang: UiLang;
}) {
  const t = getUiText(uiLang);
  return (
    <div className="champion-trophy-showcase mx-auto mb-6 flex flex-col items-center rounded-3xl px-6 py-8 text-center">
      <div className="champion-pill mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold tracking-widest uppercase">
        <CrownIcon size={15} />
        <span>{t.championPill}</span>
      </div>

      <div className="champion-pedestal relative my-2 grid place-items-center" aria-hidden="true">
        <div className="champion-halo" />
        <div className="champion-ring-orbit" />
        <div className="champion-trophy-emblem grid place-items-center rounded-[36px]">
          <TrophyIcon size={66} />
        </div>
      </div>

      <h2 className="mt-4 mb-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
        {t.championWonHeadline(winnerName)}
      </h2>
      <p className="mb-4 text-sm font-semibold text-amber-100/90">
        {t.championStats(totalPoints, wins)}
      </p>

      <button
        type="button"
        className="tiny secondary replay-crackers-btn"
        onClick={onReplay}
      >
        {t.burstCrackersAgain}
      </button>
    </div>
  );
}

function TrophyCelebration({ variant }: { variant: 'papers' }) {
  return (
    <div className="trophy-stage trophy-stage-papers" aria-hidden="true">
      <div className="trophy-aura" />

      {variant === 'papers' && (
        <div className="flying-papers-layer">
          {FLYING_PAPERS.map((p, idx) => {
            const style: Record<string, string | number> = {
              '--tx': p.tx,
              '--ty': p.ty,
              '--rot': p.rot,
              '--tilt': p.tilt,
              '--delay': p.delay,
              '--dur': p.dur
            };
            return (
              <span
                key={idx}
                className={`flying-paper tone-${p.tone} shape-${p.shape}`}
                style={style}
              />
            );
          })}
        </div>
      )}

      <div className="trophy-badge champion winner-trophy-badge">
        <TrophyIcon size={34} />
      </div>
    </div>
  );
}
