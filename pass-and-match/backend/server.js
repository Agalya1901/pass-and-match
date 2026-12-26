import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { randomInt } from 'node:crypto';

const app = express();
app.use(cors({ origin: true }));

const categories = {
  Movies: ['Ghilli', 'Theri', 'Leo', 'Mersal', 'Pokkiri', 'Inception', 'Titanic', 'Avatar', 'Joker', 'Frozen', 'Interstellar', 'Dangal'],
  Actors: ['Rajinikanth', 'Vijay', 'Suriya', 'Dhanush', 'Kamal Haasan', 'Ajith', 'Samantha', 'Nayanthara', 'Allu Arjun', 'Prabhas', 'Shah Rukh Khan', 'Deepika Padukone'],
  Colors: ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'Black', 'White', 'Brown', 'Silver', 'Gold'],
  Foods: ['Pizza', 'Burger', 'Dosa', 'Biryani', 'Pasta', 'Idli', 'Tacos', 'Noodles', 'Pongal', 'Sandwich', 'Pani Puri', 'Fried Rice'],
  Sports: ['Cricket', 'Football', 'Tennis', 'Badminton', 'Basketball', 'Hockey', 'Kabaddi', 'Chess', 'Swimming', 'Volleyball', 'Boxing', 'Athletics'],
  Places: ['Chennai', 'Mumbai', 'Paris', 'Tokyo', 'London', 'New York', 'Dubai', 'Ooty', 'Goa', 'Rome', 'Sydney', 'Singapore'],
  Animals: ['Lion', 'Tiger', 'Elephant', 'Dolphin', 'Eagle', 'Panda', 'Cheetah', 'Peacock', 'Wolf', 'Giraffe', 'Penguin', 'Koala'],
  Songs: ['Vaseegara', 'Arabic Kuthu', 'Rowdy Baby', 'Why This Kolaveri', 'Munbe Vaa', 'Kesariya', 'Naatu Naatu', 'Believer', 'Shape of You', 'Levitating', 'Blinding Lights', 'Perfect']
};

const tamilCategories = {
  Movies: ['கில்லி', 'தெறி', 'லியோ', 'மெர்சல்', 'போக்கிரி', 'விக்ரம்', 'கைதி', 'மாஸ்டர்', 'அந்நியன்', 'சிவாஜி', 'எந்திரன்', 'பாகுபலி'],
  Actors: ['ரஜினிகாந்த்', 'விஜய்', 'சூர்யா', 'தனுஷ்', 'கமல்ஹாசன்', 'அஜித்', 'சமந்தா', 'நயன்தாரா', 'விக்ரம்', 'சிவகார்த்திகேயன்', 'விஜய் சேதுபதி', 'த்ரிஷா'],
  Colors: ['சிவப்பு', 'நீலம்', 'பச்சை', 'மஞ்சள்', 'ஊதா', 'ஆரஞ்சு', 'இளஞ்சிவப்பு', 'கருப்பு', 'வெள்ளை', 'பழுப்பு', 'வெள்ளி', 'தங்கம்'],
  Foods: ['தோசை', 'இட்லி', 'பிரியாணி', 'பொங்கல்', 'பூரி', 'சப்பாத்தி', 'வடை', 'பரோட்டா', 'சாம்பார்', 'பீட்சா', 'பர்கர்', 'பானிபூரி'],
  Sports: ['கிரிக்கெட்', 'கால்பந்து', 'டென்னிஸ்', 'பாட்மிண்டன்', 'கபடி', 'சதுரங்கம்', 'ஹாக்கி', 'நீச்சல்', 'கைப்பந்து', 'குத்துச்சண்டை', 'கூடைப்பந்து', 'ஓட்டம்'],
  Places: ['சென்னை', 'மதுரை', 'கோயம்புத்தூர்', 'ஊட்டி', 'கொடைக்கானல்', 'மும்பை', 'டெல்லி', 'பாரிஸ்', 'டோக்கியோ', 'லண்டன்', 'துபாய்', 'சிங்கப்பூர்'],
  Animals: ['சிங்கம்', 'புலி', 'யானை', 'மான்', 'மயில்', 'கழுகு', 'பாண்டா', 'சிறுத்தை', 'ஓநாய்', 'ஒட்டகச்சிவிங்கி', 'நாய்', 'பூனை'],
  Songs: ['வசீகரா', 'முன்பே வா', 'ரவுடி பேபி', 'அரபிக் குத்து', 'நெஞ்சமே', 'கண்ணம்மா', 'மலரே', 'தள்ளிப் போகாதே', 'வாத்தி கம்மிங்', 'காதல் அணுக்கள்', 'உன்னாலே உன்னாலே', 'என்னைக் கொஞ்சம்']
};

app.get('/', (_req, res) => {
  res.json({ ok: true, name: 'PASS & MATCH', health: '/health' });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, name: 'PASS & MATCH' });
});

app.get('/api/categories', (_req, res) => {
  res.json(categories);
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: true, methods: ['GET', 'POST'] }
});

const rooms = new Map();
const onlineUsers = new Map(); // socket.id -> { id, name, inRoom }

const BOT_NAMES = ['Arun (Bot)', 'Priya (Bot)', 'Karthik (Bot)', 'Divya (Bot)', 'Vikram (Bot)'];

function normalizeBotCount(val) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return 3;
  return Math.min(5, Math.max(2, n));
}

function broadcastPresence() {
  const available = [...onlineUsers.values()]
    .filter((u) => !u.inRoom && u.name)
    .map((u) => ({ id: u.id, name: u.name }));
  io.emit('presence:list', available);
}

function setUserRoomState(socketId, inRoom) {
  const entry = onlineUsers.get(socketId);
  if (entry) {
    entry.inRoom = inRoom;
    broadcastPresence();
  }
}

function clearRoomTimers(room) {
  if (room.shuffleTimer) {
    clearTimeout(room.shuffleTimer);
    room.shuffleTimer = null;
  }
  if (room.botTurnTimer) {
    clearTimeout(room.botTurnTimer);
    room.botTurnTimer = null;
  }
  if (Array.isArray(room.botRaceTimers)) {
    for (const t of room.botRaceTimers) clearTimeout(t);
    room.botRaceTimers = [];
  }
  room.turnDuration = 15;
  room.turnDeadline = null;
}

function getTurnDurationSeconds(room) {
  const active = room.players.find((p) => p.id === room.currentTurn);
  return active?.isBot ? 10 : 15;
}

function getRoundShuffler(room) {
  if (!room || !Array.isArray(room.players) || room.players.length === 0) return null;
  const roundNum = Math.max(1, Number(room.roundNumber) || 1);
  return room.players[(roundNum - 1) % room.players.length] ?? room.players[0];
}

function canControlRoundLobby(room, socketId) {
  if (!room) return false;
  if (room.isQuickGame) return room.hostId === socketId;
  const shuffler = getRoundShuffler(room);
  return shuffler ? shuffler.id === socketId : room.hostId === socketId;
}

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

const clean = (s, maxGraphemes = 32) => {
  const normalized = String(s ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!normalized) return '';
  return [...graphemeSegmenter.segment(normalized)].slice(0, maxGraphemes).map((seg) => seg.segment).join('');
};

const roomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[randomInt(chars.length)];
  }
  return code;
};

function defaultPointsScheme(playerCount) {
  return Array.from({ length: playerCount }, (_, idx) => (playerCount - idx) * 10);
}

function normalizePointsScheme(rawScheme, playerCount) {
  const defaults = defaultPointsScheme(playerCount);
  if (!Array.isArray(rawScheme) || rawScheme.length !== playerCount) {
    return defaults;
  }
  return rawScheme.map((v, i) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : defaults[i];
  });
}

function deduplicateWords(rawWords) {
  const seen = new Set();
  const unique = [];
  for (const raw of rawWords) {
    const word = clean(raw, 32);
    if (!word) continue;
    const key = word.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(word);
    }
  }
  return unique;
}

function shuffleInPlace(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function maxMatchCount(cards) {
  const counts = {};
  let max = 0;
  for (const card of cards) {
    counts[card] = (counts[card] || 0) + 1;
    if (counts[card] > max) max = counts[card];
  }
  return max;
}

const ALLOWED_MATCH_SIZES = new Set([3, 4, 5, 6]);

function normalizeMatchSize(val) {
  const n = Number(val);
  return ALLOWED_MATCH_SIZES.has(n) ? n : 3;
}

function findMatchingWord(cards, matchSize = 3) {
  const counts = {};
  for (const word of cards) {
    counts[word] = (counts[word] || 0) + 1;
    if (counts[word] >= matchSize) return word;
  }
  return null;
}

function hasMatchingSet(cards, matchSize = 3) {
  return findMatchingWord(cards, matchSize) !== null;
}

function deal(room, words, matchSize = 3) {
  const baseDeck = words.flatMap((word) => Array.from({ length: matchSize }, () => word));

  for (let attempt = 0; attempt < 50; attempt++) {
    const papers = shuffleInPlace([...baseDeck]);
    room.players.forEach((p, i) => {
      p.cards = papers.slice(i * matchSize, (i + 1) * matchSize);
    });
    if (!room.players.some((p) => hasMatchingSet(p.cards, matchSize))) {
      return;
    }
  }

  for (let i = 0; i < room.players.length; i++) {
    const player = room.players[i];
    if (hasMatchingSet(player.cards, matchSize)) {
      const next = room.players[(i + 1) % room.players.length];
      const diffIdx = next.cards.findIndex((c) => c !== player.cards[0]);
      if (diffIdx >= 0) {
        [player.cards[0], next.cards[diffIdx]] = [next.cards[diffIdx], player.cards[0]];
      }
    }
  }
}

function computeSessionStandings(room) {
  const byPlayer = new Map();

  for (const p of room.players) {
    byPlayer.set(p.id, {
      id: p.id,
      name: p.name,
      totalPoints: 0,
      wins: 0,
      roundPoints: {}
    });
  }

  for (const round of room.roundsHistory) {
    for (const s of round.standings) {
      if (!byPlayer.has(s.id)) {
        byPlayer.set(s.id, {
          id: s.id,
          name: s.name,
          totalPoints: 0,
          wins: 0,
          roundPoints: {}
        });
      }
      const entry = byPlayer.get(s.id);
      entry.name = s.name;
      entry.totalPoints += s.points;
      if (s.rank === 1) entry.wins += 1;
      entry.roundPoints[round.roundNumber] = { points: s.points, rank: s.rank };
    }
  }

  const sorted = [...byPlayer.values()].sort(
    (a, b) => b.totalPoints - a.totalPoints || b.wins - a.wins || a.name.localeCompare(b.name)
  );

  let prevRank = 1;
  return sorted.map((entry, idx) => {
    let rank = idx + 1;
    if (
      idx > 0 &&
      entry.totalPoints === sorted[idx - 1].totalPoints &&
      entry.wins === sorted[idx - 1].wins
    ) {
      rank = prevRank;
    } else {
      prevRank = rank;
    }
    return { ...entry, rank };
  });
}

async function finalizeJetRace(room) {
  const scheme = normalizePointsScheme(room.pointsScheme, room.players.length);
  const placedIds = new Set(room.handStack.map((h) => h.id));
  const remainingPlayers = room.players.filter((p) => !placedIds.has(p.id));

  // Any remaining unplaced player(s) take the final rank(s)
  const nextRank = room.handStack.length + 1;
  for (const rem of remainingPlayers) {
    room.handStack.push({
      id: rem.id,
      name: rem.name,
      rank: nextRank,
      calledJet: false,
      autoPlaced: true
    });
  }

  const roundStandings = room.handStack.map((entry) => {
    const player = room.players.find((p) => p.id === entry.id);
    const cards = player ? [...player.cards] : [];
    return {
      id: entry.id,
      name: entry.name,
      rank: entry.rank,
      points: scheme[entry.rank - 1] ?? 0,
      maxMatch: maxMatchCount(cards),
      calledJet: Boolean(entry.calledJet),
      autoPlaced: Boolean(entry.autoPlaced),
      cards
    };
  });

  room.status = 'finished';
  room.currentTurn = null;
  room.jetReadyPlayerId = null;

  room.roundsHistory.push({
    roundNumber: room.roundNumber,
    category: room.category,
    winnerId: room.winner.id,
    winnerName: room.winner.name,
    winningWord: room.winner.word,
    passCount: room.passCount,
    standings: roundStandings
  });

  emitRoom(room);
}

function roomForPlayer(room, viewerId) {
  const viewer = room.players.find((p) => p.id === viewerId);
  const sessionStandings = computeSessionStandings(room);
  const scoreMap = new Map(sessionStandings.map((s) => [s.id, s.totalPoints]));
  const currentRoundRecord =
    room.status === 'finished' ? room.roundsHistory[room.roundsHistory.length - 1] ?? null : null;

  const shuffler = getRoundShuffler(room);

  return {
    code: room.code,
    hostId: room.hostId,
    shufflerId: shuffler?.id ?? null,
    status: room.status,
    category: room.category,
    lobbyCategory: room.lobbyCategory || 'Movies',
    lobbyCustomTopic: room.lobbyCustomTopic || '',
    wordMode: room.wordMode || 'write',
    matchSize: room.matchSize,
    turnDuration: room.turnDuration || getTurnDurationSeconds(room),
    turnDeadline: room.status === 'playing' ? room.turnDeadline : null,
    turnRemainingMs:
      room.status === 'playing' && room.turnDeadline
        ? Math.max(0, room.turnDeadline - Date.now())
        : null,
    roundNumber: room.roundNumber,
    pointsScheme: normalizePointsScheme(room.pointsScheme, room.players.length),
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      isBot: Boolean(p.isBot),
      wordSubmitted: Boolean(p.submittedWord),
      cardCount: p.cards.length,
      totalPoints: scoreMap.get(p.id) ?? 0
    })),
    mySubmittedWord: viewer?.submittedWord ?? '',
    isQuickGame: Boolean(room.isQuickGame),
    currentTurn: room.currentTurn,
    jetReadyPlayerId: room.jetReadyPlayerId,
    handStack: room.handStack,
    myCards:
      ['playing', 'jet_race', 'finished', 'paused'].includes(room.status) && viewer
        ? viewer.cards
        : [],
    finalHands:
      room.status === 'finished'
        ? room.players.map((p) => ({ id: p.id, name: p.name, cards: p.cards }))
        : undefined,
    winner: room.winner
      ? { id: room.winner.id, name: room.winner.name, word: room.winner.word }
      : null,
    currentRoundStandings: currentRoundRecord?.standings ?? null,
    roundsHistory: room.roundsHistory.map((r) => ({
      roundNumber: r.roundNumber,
      category: r.category,
      winnerName: r.winnerName,
      winningWord: r.winningWord,
      passCount: r.passCount,
      standings: r.standings.map((s) => ({
        id: s.id,
        name: s.name,
        rank: s.rank,
        points: s.points,
        maxMatch: s.maxMatch,
        calledJet: s.calledJet,
        autoPlaced: s.autoPlaced
      }))
    })),
    sessionStandings,
    lastPass: room.lastPass
      ? {
          fromId: room.lastPass.fromId,
          from: room.lastPass.from,
          toId: room.lastPass.toId,
          to: room.lastPass.to
        }
      : null,
    receivedCard:
      room.status === 'playing' && room.lastPass?.toId === viewerId
        ? room.lastPass.card
        : null,
    passCount: room.passCount,
    pausedReason: room.pausedReason
  };
}

function emitRoom(room) {
  for (const player of room.players) {
    if (!player.isBot) {
      io.to(player.id).emit('room:update', roomForPlayer(room, player.id));
    }
  }
}

function pickBotCardIndex(cards) {
  const counts = {};
  for (const c of cards) counts[c] = (counts[c] || 0) + 1;
  let bestIdx = 0;
  let minCount = Infinity;
  cards.forEach((c, idx) => {
    if (counts[c] < minCount) {
      minCount = counts[c];
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function updateTurnDeadline(room) {
  if (!rooms.has(room.code) || room.status !== 'playing' || !room.currentTurn) {
    room.turnDeadline = null;
    return;
  }
  const durationSec = getTurnDurationSeconds(room);
  room.turnDuration = durationSec;
  room.turnDeadline = Date.now() + durationSec * 1000;
}

function beginPlayingState(room) {
  const shuffler = getRoundShuffler(room);
  room.status = 'playing';
  room.currentTurn = shuffler?.id ?? room.players[0]?.id ?? null;
  updateTurnDeadline(room);
  emitRoom(room);
  scheduleBotActions(room);
}

function performPass(room, fromIndex, cardIndex) {
  const from = room.players[fromIndex];
  const to = room.players[(fromIndex + 1) % room.players.length];
  const [passedCard] = from.cards.splice(cardIndex, 1);
  to.cards.push(passedCard);
  room.passCount += 1;
  room.lastPass = {
    fromId: from.id,
    from: from.name,
    toId: to.id,
    to: to.name,
    card: passedCard
  };

  const targetSize = room.matchSize || 3;
  const jetReady = room.players.find((p) => p.cards.length === targetSize && findMatchingWord(p.cards, targetSize));
  room.jetReadyPlayerId = jetReady ? jetReady.id : null;
  room.currentTurn = to.id;
  updateTurnDeadline(room);
  emitRoom(room);
  scheduleBotActions(room);
}

function triggerJet(room, player) {
  clearRoomTimers(room);
  const targetSize = room.matchSize || 3;
  const matchedWord = findMatchingWord(player.cards, targetSize);
  if (!matchedWord || player.cards.length !== targetSize) return false;

  room.status = 'jet_race';
  room.currentTurn = null;
  room.jetReadyPlayerId = null;
  room.winner = { id: player.id, name: player.name, word: matchedWord };
  room.handStack = [
    {
      id: player.id,
      name: player.name,
      rank: 1,
      calledJet: true,
      autoPlaced: false
    }
  ];

  emitRoom(room);
  scheduleBotActions(room);
  return true;
}

async function placeHand(room, player) {
  if (room.status !== 'jet_race') return;
  if (room.handStack.some((h) => h.id === player.id)) return;

  room.handStack.push({
    id: player.id,
    name: player.name,
    rank: room.handStack.length + 1,
    calledJet: false,
    autoPlaced: false
  });

  const targetCount = Math.max(2, room.players.length - 1);
  if (room.handStack.length >= targetCount || room.handStack.length >= room.players.length) {
    clearRoomTimers(room);
    await finalizeJetRace(room);
  } else {
    emitRoom(room);
  }
}

function scheduleBotActions(room) {
  if (!rooms.has(room.code)) return;

  if (room.status === 'playing') {
    if (room.botTurnTimer) {
      clearTimeout(room.botTurnTimer);
      room.botTurnTimer = null;
    }

    const botStepMs = Math.max(120, Number(process.env.BOT_STEP_MS ?? 2200));
    const targetSize = room.matchSize || 3;

    // If a bot already holds exact matchSize matching cards after passing, it calls JET!
    const jetBot = room.players.find(
      (p) => p.isBot && p.cards.length === targetSize && findMatchingWord(p.cards, targetSize)
    );
    if (jetBot) {
      room.botTurnTimer = setTimeout(() => {
        room.botTurnTimer = null;
        if (!rooms.has(room.code) || room.status !== 'playing') return;
        triggerJet(room, jetBot);
      }, Math.min(450, botStepMs));
      return;
    }

    const turnIdx = room.players.findIndex((p) => p.id === room.currentTurn);
    const active = turnIdx >= 0 ? room.players[turnIdx] : null;
    if (!active || !active.isBot) return;

    room.botTurnTimer = setTimeout(() => {
      room.botTurnTimer = null;
      if (!rooms.has(room.code) || room.status !== 'playing' || room.currentTurn !== active.id) return;
      const idx = pickBotCardIndex(active.cards);
      performPass(room, turnIdx, idx);
    }, botStepMs);
  } else if (room.status === 'jet_race') {
    if (Array.isArray(room.botRaceTimers) && room.botRaceTimers.length > 0) return;
    room.botRaceTimers = [];
    const baseDelay = Math.max(100, Number(process.env.BOT_RACE_MS ?? 650));

    room.players.forEach((p, i) => {
      if (!p.isBot || room.handStack.some((h) => h.id === p.id)) return;
      const delay = baseDelay + i * 240 + randomInt(320);
      const timer = setTimeout(() => {
        if (!rooms.has(room.code) || room.status !== 'jet_race') return;
        void placeHand(room, p);
      }, delay);
      room.botRaceTimers.push(timer);
    });
  }
}

function sendError(socket, message) {
  socket.emit('game:error', message);
}

function findRoomByPlayer(socketId) {
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === socketId)) {
      return room;
    }
  }
  return null;
}

function removePlayerFromRooms(socket, reasonSuffix = 'disconnected') {
  for (const [code, room] of rooms) {
    const idx = room.players.findIndex((p) => p.id === socket.id);
    if (idx < 0) continue;

    const [removed] = room.players.splice(idx, 1);
    socket.leave(code);
    setUserRoomState(socket.id, false);

    if (room.players.length === 0 || !room.players.some((p) => !p.isBot)) {
      clearRoomTimers(room);
      rooms.delete(code);
      break;
    }

    if (room.hostId === socket.id) {
      const nextHuman = room.players.find((p) => !p.isBot);
      if (nextHuman) room.hostId = nextHuman.id;
    }

    if (room.status === 'shuffling' || room.status === 'playing' || room.status === 'jet_race') {
      clearRoomTimers(room);
      room.status = 'paused';
      room.currentTurn = null;
      room.jetReadyPlayerId = null;
      room.pausedReason = `${removed.name} ${reasonSuffix}. Return to the lobby to start the next round.`;
      io.to(code).emit('game:paused', room.pausedReason);
    }

    emitRoom(room);
    break;
  }
}

io.on('connection', (socket) => {
  onlineUsers.set(socket.id, { id: socket.id, name: '', inRoom: false });
  socket.emit(
    'presence:list',
    [...onlineUsers.values()].filter((u) => !u.inRoom && u.name).map((u) => ({ id: u.id, name: u.name }))
  );

  socket.on('presence:set', ({ name } = {}) => {
    const cleanName = clean(name);
    const entry = onlineUsers.get(socket.id) || { id: socket.id, name: '', inRoom: false };
    entry.name = cleanName;
    onlineUsers.set(socket.id, entry);
    broadcastPresence();
  });

  socket.on('room:invite', ({ targetId } = {}) => {
    const room = [...rooms.values()].find((r) => r.hostId === socket.id || r.players.some((p) => p.id === socket.id));
    if (!room || room.status !== 'lobby') {
      return sendError(socket, 'Create or wait in a room lobby before inviting friends.');
    }
    const sender = room.players.find((p) => p.id === socket.id);
    const target = onlineUsers.get(targetId);
    if (!target || target.inRoom) {
      return sendError(socket, 'That friend is no longer available in the lobby.');
    }
    io.to(targetId).emit('room:invited', {
      code: room.code,
      fromName: sender?.name || 'A friend',
      playerCount: room.players.length
    });
    socket.emit('room:invite-sent', { targetName: target.name || 'Friend' });
  });

  socket.on('room:quick-start', ({ name, category = 'Movies', matchSize = 3, botCount = 3 } = {}) => {
    const playerName = clean(name) || 'You';
    removePlayerFromRooms(socket, 'left the room');

    let code;
    do {
      code = roomCode();
    } while (rooms.has(code));

    const resolvedMatchSize = normalizeMatchSize(matchSize);
    const resolvedBotCount = normalizeBotCount(botCount);
    const botPlayers = BOT_NAMES.slice(0, resolvedBotCount).map((bName, i) => ({
      id: `bot-${code}-${i + 1}`,
      name: bName,
      isBot: true,
      submittedWord: null,
      cards: []
    }));

    const players = [{ id: socket.id, name: playerName, isBot: false, submittedWord: null, cards: [] }, ...botPlayers];

    const room = {
      code,
      hostId: socket.id,
      isQuickGame: true,
      status: 'lobby',
      category: null,
      lobbyCategory: categories[category] ? category : 'Movies',
      lobbyCustomTopic: '',
      wordMode: 'auto',
      matchSize: resolvedMatchSize,
      turnDuration: 15,
      turnDeadline: null,
      roundNumber: 1,
      pointsScheme: defaultPointsScheme(players.length),
      roundsHistory: [],
      players,
      currentTurn: null,
      jetReadyPlayerId: null,
      shuffleTimer: null,
      botTurnTimer: null,
      botRaceTimers: [],
      handStack: [],
      winner: null,
      lastPass: null,
      passCount: 0,
      pausedReason: null
    };

    rooms.set(code, room);
    socket.join(code);
    setUserRoomState(socket.id, true);
    socket.emit('room:joined', { code, playerId: socket.id });
    emitRoom(room);
  });

  socket.on('room:create', ({ name } = {}) => {
    const playerName = clean(name);
    if (!playerName) return sendError(socket, 'Enter your name first.');

    removePlayerFromRooms(socket, 'left the room');

    let code;
    do {
      code = roomCode();
    } while (rooms.has(code));

    const room = {
      code,
      hostId: socket.id,
      isQuickGame: false,
      status: 'lobby',
      category: null,
      lobbyCategory: 'Movies',
      lobbyCustomTopic: '',
      wordMode: 'each',
      matchSize: 3,
      turnDuration: 15,
      turnDeadline: null,
      roundNumber: 1,
      pointsScheme: null,
      roundsHistory: [],
      players: [{ id: socket.id, name: playerName, isBot: false, submittedWord: null, cards: [] }],
      currentTurn: null,
      jetReadyPlayerId: null,
      shuffleTimer: null,
      botTurnTimer: null,
      botRaceTimers: [],
      handStack: [],
      winner: null,
      lastPass: null,
      passCount: 0,
      pausedReason: null
    };

    rooms.set(code, room);
    socket.join(code);
    setUserRoomState(socket.id, true);
    const entry = onlineUsers.get(socket.id);
    if (entry) {
      entry.name = playerName;
      broadcastPresence();
    }
    socket.emit('room:joined', { code, playerId: socket.id });
    emitRoom(room);
  });

  socket.on('room:join', ({ code, name } = {}) => {
    const normalizedCode = clean(code, 5).toUpperCase();
    const room = rooms.get(normalizedCode);
    const playerName = clean(name);

    if (!room) return sendError(socket, 'Room not found. Check the room code.');
    if (room.status !== 'lobby') return sendError(socket, 'Wait until the current round finishes before joining.');
    if (!playerName) return sendError(socket, 'Enter your name first.');
    if (room.players.length >= 12) return sendError(socket, 'This room is full (maximum 12 players).');
    if (room.players.some((p) => p.name.toLowerCase() === playerName.toLowerCase())) {
      return sendError(socket, 'That name is already used in this room.');
    }

    removePlayerFromRooms(socket, 'left the room');

    room.players.push({ id: socket.id, name: playerName, isBot: false, submittedWord: null, cards: [] });
    socket.join(room.code);
    setUserRoomState(socket.id, true);
    const entry = onlineUsers.get(socket.id);
    if (entry) {
      entry.name = playerName;
      broadcastPresence();
    }
    socket.emit('room:joined', { code: room.code, playerId: socket.id });
    emitRoom(room);
  });

  socket.on('room:leave', () => {
    removePlayerFromRooms(socket, 'left the room');
  });

  socket.on('lobby:config', ({ category, wordMode, customCategoryName, matchSize, botCount } = {}) => {
    const room = findRoomByPlayer(socket.id);
    if (!room || room.status !== 'lobby' || !canControlRoundLobby(room, socket.id)) return;

    if (room.isQuickGame && botCount !== undefined) {
      const resolvedBotCount = normalizeBotCount(botCount);
      const humans = room.players.filter((p) => !p.isBot);
      const botPlayers = BOT_NAMES.slice(0, resolvedBotCount).map((bName, i) => ({
        id: `bot-${room.code}-${i + 1}`,
        name: bName,
        isBot: true,
        submittedWord: null,
        cards: []
      }));
      room.players = [...humans, ...botPlayers];
      room.pointsScheme = defaultPointsScheme(room.players.length);
    }

    if (typeof category === 'string' && (category === 'Custom' || categories[category])) {
      if (room.lobbyCategory !== category) {
        room.players.forEach((p) => {
          p.submittedWord = null;
        });
      }
      room.lobbyCategory = category;
    }

    if (typeof customCategoryName === 'string') {
      room.lobbyCustomTopic = clean(customCategoryName, 24);
    }

    if (wordMode === 'each' || wordMode === 'write' || wordMode === 'auto') {
      room.wordMode = room.isQuickGame && wordMode === 'each' ? 'write' : wordMode;
    }

    if (matchSize !== undefined) {
      room.matchSize = normalizeMatchSize(matchSize);
    }

    emitRoom(room);
  });

  socket.on('lobby:submit-word', ({ word } = {}) => {
    const room = findRoomByPlayer(socket.id);
    if (!room || room.status !== 'lobby') return sendError(socket, 'Words can only be submitted in the lobby.');

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    const cleaned = clean(word, 32);
    if (!cleaned) return sendError(socket, 'Enter a word first.');

    const duplicate = room.players.some(
      (p) => p.id !== socket.id && p.submittedWord && p.submittedWord.toLowerCase() === cleaned.toLowerCase()
    );
    if (duplicate) {
      return sendError(socket, 'Another player already picked that word. Try a different word!');
    }

    player.submittedWord = cleaned;
    emitRoom(room);
  });

  socket.on('game:start', ({ category, customWords, customCategoryName, useCustomWords, wordMode, pointsScheme, wordLang, matchSize } = {}) => {
    const room = findRoomByPlayer(socket.id);
    if (!room) return sendError(socket, 'Join a room first.');
    if (!canControlRoundLobby(room, socket.id)) {
      const shufflerName = getRoundShuffler(room)?.name || 'the round shuffler';
      return sendError(socket, `It is ${shufflerName}'s turn to shuffle & deal Round ${room.roundNumber}.`);
    }
    if (room.status !== 'lobby') return sendError(socket, 'This round has already started.');
    if (room.players.length < 2) return sendError(socket, 'At least 2 players are needed to start.');

    const playerCount = room.players.length;
    const effectiveCategory = category || room.lobbyCategory || 'Movies';
    const isCustomCategory = effectiveCategory === 'Custom';
    const effectiveWordMode = wordMode || (useCustomWords || isCustomCategory ? 'write' : 'auto');

    let words = [];
    let displayCategory = effectiveCategory;

    if (effectiveWordMode === 'each' && !room.isQuickGame) {
      if (!isCustomCategory && !categories[effectiveCategory]) {
        return sendError(socket, 'Choose a valid category.');
      }
      const missing = room.players.filter((p) => !p.submittedWord);
      if (missing.length > 0) {
        return sendError(
          socket,
          `Waiting for ${missing.map((p) => p.name).join(', ')} to submit their word.`
        );
      }
      words = deduplicateWords(room.players.map((p) => p.submittedWord));
      if (words.length !== playerCount) {
        return sendError(socket, 'Each player must submit a unique word.');
      }
      if (isCustomCategory) {
        const topic = clean(customCategoryName ?? room.lobbyCustomTopic, 24);
        displayCategory = topic ? `Custom: ${topic}` : 'Custom';
      }
    } else if (isCustomCategory || effectiveWordMode === 'write' || Boolean(useCustomWords)) {
      if (!isCustomCategory && !categories[effectiveCategory]) {
        return sendError(socket, 'Choose a valid category.');
      }
      const rawList = Array.isArray(customWords) ? customWords : [];
      const nonEmptyCount = rawList.map((w) => clean(w, 32)).filter(Boolean).length;
      words = deduplicateWords(rawList);

      if (words.length < nonEmptyCount) {
        return sendError(socket, 'Duplicate words detected. Every word must be unique.');
      }
      if (words.length !== playerCount) {
        return sendError(socket, `Enter exactly ${playerCount} different words (currently ${words.length}).`);
      }

      if (isCustomCategory) {
        const topic = clean(customCategoryName ?? room.lobbyCustomTopic, 24);
        displayCategory = topic ? `Custom: ${topic}` : 'Custom';
      }
    } else {
      const source = wordLang === 'ta' ? tamilCategories : categories;
      const preset = source[effectiveCategory];
      if (!preset) return sendError(socket, 'Choose a valid category.');
      words = shuffleInPlace([...preset]).slice(0, playerCount);
    }

    const resolvedMatchSize = normalizeMatchSize(matchSize ?? room.matchSize);
    room.matchSize = resolvedMatchSize;
    room.pointsScheme = normalizePointsScheme(pointsScheme, playerCount);
    room.roundNumber = room.roundsHistory.length + 1;
    room.category = displayCategory;
    room.winner = null;
    room.lastPass = null;
    room.passCount = 0;
    room.pausedReason = null;
    room.jetReadyPlayerId = null;
    room.handStack = [];
    room.players.forEach((p) => {
      p.submittedWord = null;
    });

    deal(room, words, resolvedMatchSize);
    clearRoomTimers(room);

    const shuffleMs = Math.max(0, Number(process.env.SHUFFLE_DELAY_MS ?? 2400));
    if (shuffleMs === 0) {
      beginPlayingState(room);
      return;
    }

    room.status = 'shuffling';
    room.currentTurn = null;
    emitRoom(room);

    room.shuffleTimer = setTimeout(() => {
      room.shuffleTimer = null;
      if (!rooms.has(room.code) || room.status !== 'shuffling') return;
      beginPlayingState(room);
    }, shuffleMs);
  });

  socket.on('game:pass', ({ cardIndex, card } = {}) => {
    const room = findRoomByPlayer(socket.id);
    if (!room || room.status !== 'playing') return sendError(socket, 'No active game found.');
    if (room.currentTurn !== socket.id) return sendError(socket, 'Wait for your turn.');

    const fromIndex = room.players.findIndex((p) => p.id === socket.id);
    const from = room.players[fromIndex];

    let idx = -1;
    if (Number.isInteger(cardIndex) && cardIndex >= 0 && cardIndex < from.cards.length) {
      idx = cardIndex;
    } else if (typeof card === 'string') {
      idx = from.cards.indexOf(card);
    }

    if (idx < 0) return sendError(socket, 'Choose a paper from your hand.');
    performPass(room, fromIndex, idx);
  });

  socket.on('game:jet', () => {
    const room = findRoomByPlayer(socket.id);
    if (!room || room.status !== 'playing') return sendError(socket, 'No active round to call JET.');

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    const targetSize = room.matchSize || 3;
    if (player.cards.length !== targetSize) {
      return sendError(
        socket,
        `You cannot call JET with ${player.cards.length} papers. Pass 1 paper so you hold ${targetSize} papers first!`
      );
    }

    const matchedWord = findMatchingWord(player.cards, targetSize);
    if (!matchedWord) {
      return sendError(socket, `You need ${targetSize} matching papers before calling JET!`);
    }

    triggerJet(room, player);
  });

  socket.on('game:put-hand', async () => {
    const room = findRoomByPlayer(socket.id);
    if (!room || room.status !== 'jet_race') return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;
    await placeHand(room, player);
  });

  socket.on('game:finish-jet-race', async () => {
    const room = [...rooms.values()].find((r) => r.hostId === socket.id);
    if (!room || room.status !== 'jet_race') return;
    clearRoomTimers(room);
    await finalizeJetRace(room);
  });

  const handleNextRound = (socket) => {
    const room = [...rooms.values()].find((r) => r.hostId === socket.id);
    if (!room) return sendError(socket, 'Only the host can start the next round.');
    if (room.status === 'lobby') return;

    clearRoomTimers(room);
    room.status = 'lobby';
    room.category = null;
    room.currentTurn = null;
    room.jetReadyPlayerId = null;
    room.handStack = [];
    room.winner = null;
    room.lastPass = null;
    room.passCount = 0;
    room.pausedReason = null;
    room.roundNumber = room.roundsHistory.length + 1;
    room.players.forEach((p) => {
      p.cards = [];
      p.submittedWord = null;
    });
    emitRoom(room);
  };

  socket.on('game:next-round', () => handleNextRound(socket));
  socket.on('game:restart', () => handleNextRound(socket));

  socket.on('game:finish-session', async () => {
    const room = [...rooms.values()].find((r) => r.hostId === socket.id);
    if (!room) return sendError(socket, 'Only the host can finish the match.');
    if (room.roundsHistory.length === 0) {
      return sendError(socket, 'Play at least 1 round before calculating final winners.');
    }

    room.status = 'session_ended';
    room.currentTurn = null;
    room.jetReadyPlayerId = null;
    room.pausedReason = null;
    const finalStandings = computeSessionStandings(room);
    emitRoom(room);
  });

  socket.on('game:new-session', () => {
    const room = [...rooms.values()].find((r) => r.hostId === socket.id);
    if (!room) return sendError(socket, 'Only the host can start a new match.');

    clearRoomTimers(room);
    room.status = 'lobby';
    room.category = null;
    room.currentTurn = null;
    room.jetReadyPlayerId = null;
    room.handStack = [];
    room.winner = null;
    room.lastPass = null;
    room.passCount = 0;
    room.pausedReason = null;
    room.roundNumber = 1;
    room.roundsHistory = [];
    room.pointsScheme = null;
    room.players.forEach((p) => {
      p.cards = [];
      p.submittedWord = null;
    });
    emitRoom(room);
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(socket.id);
    removePlayerFromRooms(socket, 'disconnected');
    broadcastPresence();
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`PASS & MATCH server running at http://localhost:${PORT}`);
});

function shutdown() {
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
