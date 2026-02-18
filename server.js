const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

// --- CONFIGURATION ---
const PORT = 3000;
const WORLD_FILE = path.join(__dirname, 'world.json');
const MAP_SIZE = 64; // 64x64 Chunks area
const TILE_SIZE = 32;

// --- GAME STATE ---
let world = {
    map: new Array(MAP_SIZE * MAP_SIZE).fill(1), // 1 = Grass
    players: {},
    seed: Math.random()
};

// --- WORLD GENERATION LOGIC ---
function generateWorld() {
    console.log("Generating Terrain...");
    const noise = (x, y) => Math.sin(x * 0.1) * Math.cos(y * 0.1); // Simple noise sim
    
    for (let y = 0; y < MAP_SIZE; y++) {
        for (let x = 0; x < MAP_SIZE; x++) {
            const idx = y * MAP_SIZE + x;
            const n = noise(x, y) + Math.random() * 0.5;
            
            // Biome Logic
            if (n > 0.8) world.map[idx] = 5; // Stone patch
            else if (n > 0.6) world.map[idx] = 2; // Forest
            else if (n < -0.5) world.map[idx] = 0; // Water
            else if (Math.random() > 0.98) world.map[idx] = 9; // Random ruins (Wall)
            else world.map[idx] = 1; // Grass
        }
    }
    saveWorld();
}

// --- PERSISTENCE ---
function saveWorld() {
    fs.writeFileSync(WORLD_FILE, JSON.stringify(world));
    console.log("[SERVER] World Saved.");
}

function loadWorld() {
    if (fs.existsSync(WORLD_FILE)) {
        try {
            world = JSON.parse(fs.readFileSync(WORLD_FILE));
            console.log("[SERVER] World Loaded.");
        } catch (e) { generateWorld(); }
    } else {
        generateWorld();
    }
}

// --- SERVER INIT ---
loadWorld();
const wss = new WebSocket.Server({ port: PORT });
console.log(`[SERVER] Terra Oculta BDS running on port ${PORT}`);

// --- NETWORK LOGIC ---
wss.on('connection', (ws) => {
    const pid = 'P-' + Math.random().toString(36).substr(2, 5).toUpperCase();
    console.log(`[NET] Player ${pid} connected`);

    // Init Player
    world.players[pid] = {
        id: pid, x: 1000, y: 1000, facing: 'front', moving: false
    };

    // Send Initial State
    ws.send(JSON.stringify({
        type: 'INIT',
        id: pid,
        map: world.map,
        players: world.players
    }));

    ws.on('message', (msg) => {
        try {
            const packet = JSON.parse(msg);
            handlePacket(ws, pid, packet);
        } catch (e) {
            console.error(`[NET] Invalid packet from ${pid}:`, e.message);
        }
    });

    ws.on('close', () => {
        console.log(`[NET] Player ${pid} disconnected`);
        delete world.players[pid];
        broadcast('PLAYER_LEAVE', { id: pid });
    });
});

function handlePacket(ws, pid, pkt) {
    if (!pkt || !pkt.type) {
        console.warn(`[NET] Invalid packet structure from ${pid}`);
        return;
    }

    if (pkt.type === 'MOVE') {
        if (world.players[pid] && pkt.data && typeof pkt.data.x === 'number' && typeof pkt.data.y === 'number') {
            // Update authoritative position
            world.players[pid].x = pkt.data.x;
            world.players[pid].y = pkt.data.y;
            world.players[pid].facing = pkt.data.facing || 'front';
            world.players[pid].moving = pkt.data.moving || false;
        } else {
            console.warn(`[NET] Invalid MOVE data from ${pid}`);
        }
    }
    else if (pkt.type === 'BLOCK_UPDATE') {
        const { idx, type } = pkt.data;
        if (typeof idx === 'number' && typeof type === 'number' && idx >= 0 && idx < world.map.length) {
            world.map[idx] = type;
            broadcast('BLOCK_UPDATE', { idx, type });
            saveWorld(); // Save on modification
        } else {
            console.warn(`[NET] Invalid BLOCK_UPDATE data from ${pid}`);
        }
    }
    else if (pkt.type === 'CHAT') {
        if (pkt.data && pkt.data.message && typeof pkt.data.message === 'string' && pkt.data.message.length <= 200) {
            const sender = world.players[pid] ? world.players[pid].name || pid : pid;
            broadcast('CHAT', { sender, message: pkt.data.message });
        } else {
            console.warn(`[NET] Invalid CHAT data from ${pid}`);
        }
    }
}

function broadcast(type, data) {
    const msg = JSON.stringify({ type, data });
    wss.clients.forEach(c => {
        if (c.readyState === WebSocket.OPEN) c.send(msg);
    });
}

// Sync Loop (20 TPS)
setInterval(() => {
    broadcast('STATE_UPDATE', { players: world.players });
}, 50);


