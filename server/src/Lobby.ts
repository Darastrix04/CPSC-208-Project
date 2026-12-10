import { WebSocket } from "ws";
export class Lobby {
    private player: string | null;
    private host: string;
    private hostSocket: WebSocket;
    private playerSocket: WebSocket | null;
    private hostTeam: string | null;
    private playerTeam: string | null;

    constructor(host:string, socket: WebSocket) {
        this.host = host;
        this.hostSocket = socket;
        this.playerSocket = null;
        this.hostTeam = null;
        this.playerTeam = null;
        this.player = null;
    }


    public addPlayer(playerid: string, socket: WebSocket) {
        if(this.player === null) {
            this.player = playerid;
            this.playerSocket = socket;
        }
    }

    public setTeam(id: string, team: string): boolean {
    if (team !== "anima" && team !== "minWage") {
        return false;
    }

    if (id === this.player && this.hostTeam !== team) {
        this.playerTeam = team;
        return true;
    } else if (id === this.host && this.playerTeam !== team) {
        this.hostTeam = team;
        return true;
    }
    return false;
}

    public getTeam(id: string): string | null {
    if (id === this.player) {
        return this.playerTeam;
    } else if (id === this.host) {
        return this.hostTeam;
    }

    return null;
}
    public getAnimatronicTeam(): string | null {
        if (this.playerTeam === "anima") {
            return this.player;
        } else if (this.hostTeam === "anima") {
            return this.host;
        }
        return null;
    }
    public getMinWageTeam(): string | null {
        if (this.playerTeam === "minWage") {
            return this.player;
        } else if (this.hostTeam === "minWage") {
            return this.host;
        }
        return null;
    }

    public removePlayer() {
        if(this.player !== null) {
            this.player = null;
            this.playerSocket = null;
        }
    }

    public getHost(): string {
        return this.host;
    }
    public getHostWebSocket() : WebSocket {
        return this.hostSocket;
    }

    public getPlayer(): string | null {
        return this.player;
    }

    public getPlayerWebSocket(): WebSocket | null {
        return this.playerSocket;
    }

}