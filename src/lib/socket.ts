import { io, Socket } from "socket.io-client";

const SOCKET_URL = "http://localhost:3000";

class SocketClient {
    private socket: Socket | null = null;

    connect() {
        if (!this.socket) {
            this.socket = io(SOCKET_URL);

            this.socket.on("connect", () => {
                console.log("Socket connected:", this.socket?.id);
            });

            this.socket.on("disconnect", () => {
                console.log("Socket disconnected");
            });
        }
        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    joinChat(chatId: string) {
        if (this.socket) {
            this.socket.emit("join_chat", chatId);
        }
    }

    leaveChat(chatId: string) {
        if (this.socket) {
            this.socket.emit("leave_chat", chatId);
        }
    }

    onNewMessage(callback: (message: any) => void) {
        if (this.socket) {
            this.socket.on("new_message", callback);
        }
    }

    offNewMessage() {
        if (this.socket) {
            this.socket.off("new_message");
        }
    }

    getSocket() {
        return this.socket;
    }
}

export const socketClient = new SocketClient();
