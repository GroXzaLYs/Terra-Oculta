# Terra Oculta: Definitive Edition

A modern multiplayer 2D sandbox game with survival elements, built with HTML5 Canvas and WebSockets.

## Features

- **Modern UI**: Sleek design with gradients, shadows, and responsive elements
- **Procedural World Generation**: Dynamic terrain with grass, trees, stone, and water
- **Multiplayer Support**: Real-time player movement and block updates via WebSocket
- **Survival System**: Health and hunger mechanics with starvation damage
- **Inventory Management**: 4x4 grid inventory with hotbar (press 'I' to open)
- **Real-time Chat**: In-game messaging system
- **Touch Controls**: Mobile-friendly D-pad for movement
- **Persistent Worlds**: Server-side world saving

## Controls

- **WASD / Arrow Keys**: Move character
- **Mouse**: Left-click to mine, right-click to place blocks
- **I**: Open/close inventory
- **Enter**: Send chat message
- **Touch**: Use on-screen D-pad on mobile devices

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd terra-oculta
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Play the game**
   - Open `game.html` in your web browser
   - Enter your player name
   - Set server IP (default: localhost) and port (default: 3000)
   - Click "JOIN SERVER" for multiplayer or "PLAY OFFLINE" for single-player

## Game Mechanics

### Survival
- **Health**: Decreases when hunger reaches zero
- **Hunger**: Gradually decreases over time
- **Death**: Game restarts when health reaches zero

### Building & Mining
- Mine blocks by holding left mouse button
- Place blocks from inventory by right-clicking on grass
- Different blocks have varying durability

### Multiplayer
- Connect to a server to play with others
- Chat with other players in real-time
- World changes are synchronized across all players

## Architecture

- **Client** (`game.html`): Game engine, rendering, UI, and client-side logic
- **Server** (`server.js`): WebSocket server handling game state, networking, and persistence
- **Assets**: Procedural pixel art textures generated at runtime

## Technologies

- HTML5 Canvas for rendering
- WebSockets for real-time multiplayer
- Node.js for server-side logic
- Modern CSS with gradients and animations

## License

See LICENSE file.