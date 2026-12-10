import { WebSocket } from "ws";
import { Lobby } from "./Lobby";


const wsServer = new WebSocket.Server({port: 443}, () => {
    console.log("WebSocket server ready....");
});

const activeLobbies = new Map<string, Lobby>();



wsServer.on("connection", (observer: WebSocket) => { //observer registration
    console.log("Client Connected");

    observer.on("message", (message: string) => {
        console.log(String(message));
        const MessageParts: string[] = String(message).split("_");
        const messageType: string = MessageParts[0];
        const pid = MessageParts[1];
        switch(messageType) {
            case "createLobby":
                if(!activeLobbies.get(pid)) {
                    activeLobbies.set(pid, new Lobby(pid, observer));
                    wsServer.clients.forEach((observer: WebSocket) => {
                        observer.send(`lobby_${pid}`)
                    })
                }
            break;
            case "endLobby":
                if(activeLobbies.get(pid)) {
                    const playerSocket = activeLobbies.get(pid)?.getPlayerWebSocket();
                    const hostSocket = activeLobbies.get(pid)?.getHostWebSocket();
                    if(playerSocket !== null && playerSocket?.readyState === WebSocket.OPEN) {
                        playerSocket.send(`lobbyEnded_${pid}`);
                    }
                    hostSocket?.send(`${pid}`);
                    activeLobbies.delete(pid);
                    let lobbyMessage: string = "returnedLobbies";
                    const ids = [...activeLobbies.keys()];
                    if(activeLobbies.size > 0) {
                            for(let i = 0; i < ids.length; i++) {
                                lobbyMessage += `_${ids[i]}`;
                            }
                        } else {
                            lobbyMessage += "_";
                        }
                    wsServer.clients.forEach((observer: WebSocket) => {
                        observer.send(lobbyMessage);
                    }
                    )
                }
                break;
            case "getLobbies":
                let lobbyMessage: string = "returnedLobbies";
                const ids = [...activeLobbies.keys()];
                if(activeLobbies.size > 0) {
                    for(let i = 0; i < ids.length; i++) {
                        lobbyMessage += `_${ids[i]}`;
                    }
                    observer.send(lobbyMessage);
                } else {
                    observer.send("returnedLobbies_");
                }
            break;
            case "joinLobby": {
                const hostId = MessageParts[2];
                const lobby = activeLobbies.get(hostId);
                if(lobby) {
                if (lobby?.getPlayer() === null) {
                    const hostSocket = activeLobbies.get(hostId)?.getHostWebSocket();
                    lobby.addPlayer(pid, observer);
                    if (hostSocket?.readyState === WebSocket.OPEN) {
                        hostSocket.send(`joined_${hostId}_${MessageParts[1]}`);
                    }
                    if (observer.readyState === WebSocket.OPEN) {
                        observer.send(`joined_${hostId}_${MessageParts[1]}`);
                    }
                    console.log(`${pid} joined ${hostId}'s lobby`);
                } else {
                    observer.send(`attempted_join_${hostId}`);
                }
            }
                break;
            }
            case "leaveLobby":
                const hostId = MessageParts[2];
                if(activeLobbies.get(hostId)) {
                    const lobby = activeLobbies.get(hostId);
                    if(lobby) {
                        const hostSocket = activeLobbies.get(hostId)?.getHostWebSocket();
                        const playerSocket = activeLobbies.get(hostId)?.getPlayerWebSocket();
                        if(playerSocket?.readyState === WebSocket.OPEN) {
                            playerSocket.send(`leftLobby_${hostId}`);
                            console.log("left lobby");
                        }
                        if(hostSocket?.readyState === WebSocket.OPEN) {
                            hostSocket.send(`leftLobby_${pid}`)
                            console.log("leftLobby");
                        }
                        activeLobbies.get(hostId)?.removePlayer();
                    }
                }
                break;
                case "chooseTeam":
                    const hostIds = MessageParts[2];
                    if(activeLobbies.get(hostIds)) {
                        const lobby = activeLobbies.get(hostIds);
                        if(lobby) {
                            const hostSocket = activeLobbies.get(hostIds)?.getHostWebSocket();
                            const playerSocket = activeLobbies.get(hostIds)?.getPlayerWebSocket();
                            activeLobbies.get(hostIds)?.setTeam(pid, MessageParts[3]);
                            if(playerSocket?.readyState === WebSocket.OPEN) {
                                playerSocket.send(`setTeamSelection_${activeLobbies.get(hostIds)?.getTeam(pid)}_${pid}`);
                            }
                            if(hostSocket?.readyState === WebSocket.OPEN) {
                                hostSocket.send(`setTeamSelection_${activeLobbies.get(hostIds)?.getTeam(pid)}_${pid}`);
                            }
                        }
                    }
                break;
                case "getTeamSelection":
                    const lobbyTeam = activeLobbies.get(MessageParts[2]);
                    const hostSocketTeam = activeLobbies.get(MessageParts[2])?.getHostWebSocket();
                    const playerSocketTeam = activeLobbies.get(MessageParts[2])?.getPlayerWebSocket();
                    if(playerSocketTeam?.readyState === WebSocket.OPEN) {
                        playerSocketTeam.send(`teamsChosen_${lobbyTeam?.getAnimatronicTeam()}_${lobbyTeam?.getMinWageTeam()}`);
                    }
                    if(hostSocketTeam?.readyState === WebSocket.OPEN) {
                        hostSocketTeam.send(`teamsChosen_${lobbyTeam?.getAnimatronicTeam()}_${lobbyTeam?.getMinWageTeam()}`);
                    }
                break;
                case "removeFromTeam":
                    const lobbyToRemoveFrom = activeLobbies.get(MessageParts[2]);
                    const previousTeam = lobbyToRemoveFrom?.getTeam(MessageParts[1]);
                    const hostSocket = activeLobbies.get(MessageParts[2])?.getHostWebSocket();
                    const playerSocket = activeLobbies.get(MessageParts[2])?.getPlayerWebSocket();
                    lobbyToRemoveFrom?.setTeam(MessageParts[1], "");
                    if(playerSocket?.readyState === WebSocket.OPEN) {
                        playerSocket.send(`setTeamSelection_${activeLobbies.get(MessageParts[2])?.getTeam(pid)}_${pid}_${previousTeam}`);
                    }
                    if(hostSocket?.readyState === WebSocket.OPEN) {
                        hostSocket.send(`setTeamSelection_${activeLobbies.get(MessageParts[2])?.getTeam(pid)}_${pid}_${previousTeam}`);
                    }
                break;
            }
        });
    const pid: string = `pid${String(new Date().getTime() * (Math.random() * 20)).slice(0, 6)}`;
    const message = `connected_${pid}`;
    console.log(message);

    observer.send(message);

});