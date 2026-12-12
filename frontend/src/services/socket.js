import { io } from 'socket.io-client';
let socket;
export function getSocket() { if (!socket) socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { autoConnect: false }); return socket; }
export function connectSocket(token) { const current = getSocket(); current.auth = { token }; if (!current.connected) current.connect(); return current; }
export function disconnectSocket() { socket?.disconnect(); socket = undefined; }
