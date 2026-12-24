# PASS & MATCH
**Pass • Match • Win** — multiplayer paper-passing game.

## Requirements
- Node.js 18+
- npm

## Run the game
1. Extract the ZIP.
2. Open a terminal in the `pass-and-match` folder.
3. Run `npm install`.
4. Run `npm run install:all`.
5. Run `npm run dev`.
6. Open the Vite URL shown in the terminal (normally http://localhost:5173).

Open the URL in separate browser windows/devices to play together. The backend runs on port 5000.

## Rules implemented
- Create a room and share its 5-character room code.
- Players join the same room. The host starts once at least 2 players have joined.
- Choose Movies, Actors, Colors, Foods, Sports, Places, Animals, Songs, or Custom (with optional custom topic name).
- The number of unique words equals the number of players. Each unique word has exactly 3 copies, so there are 3 papers per player in total.
- Papers are shuffled and dealt so every player starts with exactly 3 (never starting with an instant 3-of-a-kind).
- Passing is sequential: the active player chooses one paper and passes it to the next player. That player receives it and becomes the next active player.
- The game ends immediately when a player holds 3 matching papers, revealing the matched word and everyone's final hands. The host can start a new round in the same room.

Rooms, game state, and round/session scores are stored in server memory while playing, with no database setup required.
