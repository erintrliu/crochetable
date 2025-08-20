const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Serve static files
app.use(express.static(path.join(__dirname)));
app.use(cors());

// Store active rooms and their participants
const rooms = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join a room
    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        
        if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
        }
        rooms.get(roomId).add(socket.id);
        
        console.log(`User ${socket.id} joined room ${roomId}`);
        
        // Notify other users in the room
        socket.to(roomId).emit('user-joined', { userId: socket.id });
        
        // Send current participants count
        const participantCount = rooms.get(roomId).size;
        io.to(roomId).emit('room-update', { 
            participantCount,
            roomId 
        });
    });

    // Handle WebRTC signaling
    socket.on('offer', (data) => {
        socket.to(data.roomId).emit('offer', {
            offer: data.offer,
            from: socket.id
        });
    });

    socket.on('answer', (data) => {
        socket.to(data.roomId).emit('answer', {
            answer: data.answer,
            from: socket.id
        });
    });

    socket.on('ice-candidate', (data) => {
        socket.to(data.roomId).emit('ice-candidate', {
            candidate: data.candidate,
            from: socket.id
        });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        
        // Remove user from all rooms
        for (const [roomId, participants] of rooms.entries()) {
            if (participants.has(socket.id)) {
                participants.delete(socket.id);
                
                // Notify other users
                socket.to(roomId).emit('user-left', { userId: socket.id });
                
                // Update room info
                const participantCount = participants.size;
                io.to(roomId).emit('room-update', { 
                    participantCount,
                    roomId 
                });
                
                // Remove empty rooms
                if (participants.size === 0) {
                    rooms.delete(roomId);
                }
                
                break;
            }
        }
    });

    // Handle room leave
    socket.on('leave-room', (roomId) => {
        socket.leave(roomId);
        
        if (rooms.has(roomId)) {
            rooms.get(roomId).delete(socket.id);
            
            // Notify other users
            socket.to(roomId).emit('user-left', { userId: socket.id });
            
            // Update room info
            const participantCount = rooms.get(roomId).size;
            io.to(roomId).emit('room-update', { 
                participantCount,
                roomId 
            });
            
            // Remove empty rooms
            if (rooms.get(roomId).size === 0) {
                rooms.delete(roomId);
            }
        }
    });

    // Get room info
    socket.on('get-room-info', (roomId) => {
        const participantCount = rooms.has(roomId) ? rooms.get(roomId).size : 0;
        socket.emit('room-info', { 
            participantCount,
            roomId,
            exists: rooms.has(roomId)
        });
    });
});

// API endpoints
app.get('/api/rooms', (req, res) => {
    const roomList = Array.from(rooms.keys()).map(roomId => ({
        roomId,
        participantCount: rooms.get(roomId).size
    }));
    res.json(roomList);
});

app.get('/api/rooms/:roomId', (req, res) => {
    const { roomId } = req.params;
    if (rooms.has(roomId)) {
        res.json({
            roomId,
            participantCount: rooms.get(roomId).size,
            exists: true
        });
    } else {
        res.json({
            roomId,
            participantCount: 0,
            exists: false
        });
    }
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`VoiceCall signaling server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
