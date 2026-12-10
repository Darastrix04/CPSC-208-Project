"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lobby = void 0;
class Lobby {
    player;
    host;
    hostSocket;
    playerSocket;
    hostTeam;
    playerTeam;
    constructor(host, socket) {
        this.host = host;
        this.hostSocket = socket;
        this.playerSocket = null;
        this.hostTeam = null;
        this.playerTeam = null;
        this.player = null;
    }
    addPlayer(playerid, socket) {
        if (this.player === null) {
            this.player = playerid;
            this.playerSocket = socket;
        }
    }
    setTeam(id, team) {
        if (team !== "anima" && team !== "minWage") {
            return false;
        }
        if (id === this.player && this.hostTeam !== team) {
            this.playerTeam = team;
            return true;
        }
        else if (id === this.host && this.playerTeam !== team) {
            this.hostTeam = team;
            return true;
        }
        return false;
    }
    getTeam(id) {
        if (id === this.player) {
            return this.playerTeam;
        }
        else if (id === this.host) {
            return this.hostTeam;
        }
        return null;
    }
    getAnimatronicTeam() {
        if (this.playerTeam === "anima") {
            return this.player;
        }
        else if (this.hostTeam === "anima") {
            return this.host;
        }
        return null;
    }
    getMinWageTeam() {
        if (this.playerTeam === "minWage") {
            return this.player;
        }
        else if (this.hostTeam === "minWage") {
            return this.host;
        }
        return null;
    }
    removePlayer() {
        if (this.player !== null) {
            this.player = null;
            this.playerSocket = null;
        }
    }
    getHost() {
        return this.host;
    }
    getHostWebSocket() {
        return this.hostSocket;
    }
    getPlayer() {
        return this.player;
    }
    getPlayerWebSocket() {
        return this.playerSocket;
    }
}
exports.Lobby = Lobby;
//# sourceMappingURL=Lobby.js.map