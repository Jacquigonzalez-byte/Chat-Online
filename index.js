const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Colores disponibles (Requisito: 8 colores)
const COLORS = [
    '#e74c3c', '#3498db', '#2ecc71', '#f1c40f', 
    '#9b59b6', '#1abc9c', '#e67e22', '#34495e'
];
let userCount = 0;

io.on('connection', (socket) => {
    // Asignar color basado en el orden de entrada (módulo 8)
    const userColor = COLORS[userCount % COLORS.length];
    userCount++;

    console.log('Nuevo usuario conectado');

    // Escuchar cuando el usuario se une
    socket.on('set username', (username) => {
        // Sanitización
        socket.username = username.replace(/<[^>]*>?/gm, ''); 
        socket.color = userColor;
    });

    // Escuchar mensajes
    socket.on('chat message', (msg) => {
        
        const cleanMsg = msg.replace(/<[^>]*>?/gm, '');
        
        if (cleanMsg.trim() !== '') {
            io.emit('chat message', {
                username: socket.username,
                message: cleanMsg,
                color: socket.color
            });
        }
    });

    socket.on('disconnect', () => {
        console.log('Usuario desconectado');
    });
});

//Inicia el servidor.
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});