import { useEffect, useState } from "react";
import camFeed from "./Camera";
import { useGame } from "./GameContext";
import audioHandler from "./SFX";
import type Animatronic from "./Animatronics/Animatronic";
import Chicka from "./Animatronics/Chicka";
import Foxy from "./Animatronics/Foxy";

type MarkerCharacter = {
    name: string;
    image: string;
};

type MarkerGroup = {
    room: string;
    characters: MarkerCharacter[];
};

const CAMERA_ROOMS = new Set(["1A", "1B", "1C", "2A", "2B", "3", "4A", "4B", "5", "6", "7"]);

const MARKER_IMAGES: Record<string, string> = {
    bonnie: "/ASSETS/TEXTURES/CAMERA/animatronic_markers/bonnie.svg",
    chica: "/ASSETS/TEXTURES/CAMERA/animatronic_markers/chica.svg",
    foxy: "/ASSETS/TEXTURES/CAMERA/animatronic_markers/foxy.svg",
    freddy: "/ASSETS/TEXTURES/CAMERA/animatronic_markers/freddy.svg"
};

function getAnimatronicRoom(animatronic: Animatronic): string | null {
    if (!animatronic.isActive()) {
        return null;
    }

    if (animatronic instanceof Foxy) {
        return animatronic.getPosition() >= 4 || camFeed.getFoxyRun() ? "2A" : "1C";
    }

    const position = animatronic.getPos();

    // The door locations are not separate camera-map rooms, so use the
    // nearest hallway corner for their map indicators.
    if (position === "leftDoor") {
        return animatronic instanceof Chicka ? "4B" : "2B";
    }
    if (position === "rightDoor") {
        return "4B";
    }

    return CAMERA_ROOMS.has(position) ? position : null;
}

function getMarkerGroups(animatronics: Animatronic[]): MarkerGroup[] {
    const groups = new Map<string, MarkerCharacter[]>();

    animatronics.forEach((animatronic) => {
        const room = getAnimatronicRoom(animatronic);
        const name = animatronic.toString().toLowerCase();
        const image = MARKER_IMAGES[name];

        if (!room || !image) {
            return;
        }

        const characters = groups.get(room) ?? [];
        characters.push({ name, image });
        groups.set(room, characters);
    });

    return Array.from(groups, ([room, characters]) => ({ room, characters }));
}

export default function CameraView({ animatronics }: { animatronics: Animatronic[] }) {
    const { isUsingCam, setIsUsingCam } = useGame();
    const [showAnimatronicTracker, setShowAnimatronicTracker] = useState(false);
    const [markerGroups, setMarkerGroups] = useState<MarkerGroup[]>([]);

    // Slash toggles the tracker only while the camera monitor is open.
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            const isTyping = target?.tagName === "INPUT" ||
                target?.tagName === "TEXTAREA" ||
                target?.isContentEditable;

            if (event.key === "/" && !event.repeat && !isTyping && camFeed.getIsUsingCam()) {
                event.preventDefault();
                setShowAnimatronicTracker((visible) => !visible);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    // Refresh positions while enabled so movement is reflected without
    // switching feeds or reopening the monitor.
    useEffect(() => {
        if (!showAnimatronicTracker) {
            setMarkerGroups([]);
            return;
        }

        const updateMarkers = () => {
            if (!camFeed.getIsUsingCam()) {
                setShowAnimatronicTracker(false);
                setMarkerGroups([]);
                return;
            }
            setMarkerGroups(getMarkerGroups(animatronics));
        };

        updateMarkers();
        const interval = window.setInterval(updateMarkers, 150);
        return () => window.clearInterval(interval);
    }, [showAnimatronicTracker, animatronics]);

    // Closing the monitor always turns the tracker off.
    useEffect(() => {
        if (!isUsingCam) {
            setShowAnimatronicTracker(false);
            setMarkerGroups([]);
        }
    }, [isUsingCam]);

    return (
        <div id="cameraView">
            <div className="camera-button">
                <img
                    id="cameraMonitor"
                    src="/ASSETS/TEXTURES/OFFICE/camera_button.png"
                    onClick={() => {
                        if (!isUsingCam) {
                            camFeed.show();
                            setIsUsingCam(true);
                        } else {
                            camFeed.close();
                            audioHandler.playSFX(audioHandler.SFX.cam_down);
                            setIsUsingCam(false);
                        }
                    }}
                    draggable={false}
                />
            </div>
            <div id="cameraSection">
                <img className="camera-scene" id="cameraScene" src="" />
                <img className="camera-map-outline" draggable={false} src="/ASSETS/TEXTURES/CAMERA/camera_outline.png" />
                <div className="camera-map" draggable={false}>
                    <img className="camera-name" id="cameraName" draggable={false} src="/ASSETS/TEXTURES/CAMERA/camera_names/show_stage_text.png" />
                    <img id="selectedMapButton" />
                    <img className="cam-1a-button" draggable={false} onClick={() => camFeed.setCameraFeed("1A")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_1a_button.png" />
                    <img className="cam-1b-button" draggable={false} onClick={() => camFeed.setCameraFeed("1B")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_1b_button.png" />
                    <img className="cam-1c-button" draggable={false} onClick={() => camFeed.setCameraFeed("1C")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_1c_button.png" />
                    <img className="cam-2a-button" draggable={false} onClick={() => camFeed.setCameraFeed("2A")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_2a_button.png" />
                    <img className="cam-2b-button" draggable={false} onClick={() => camFeed.setCameraFeed("2B")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_2b_button.png" />
                    <img className="cam-3-button" draggable={false} onClick={() => camFeed.setCameraFeed("3")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_3_button.png" />
                    <img className="cam-4a-button" draggable={false} onClick={() => camFeed.setCameraFeed("4A")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_4a_button.png" />
                    <img className="cam-4b-button" draggable={false} onClick={() => camFeed.setCameraFeed("4B")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_4b_button.png" />
                    <img className="cam-5-button" draggable={false} onClick={() => camFeed.setCameraFeed("5")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_5_button.png" />
                    <img className="cam-6-button" draggable={false} onClick={() => camFeed.setCameraFeed("6")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_6_button.png" />
                    <img className="cam-7-button" draggable={false} onClick={() => camFeed.setCameraFeed("7")} src="ASSETS/TEXTURES/CAMERA/camera_buttons/camera_7_button.png" />
                    <img className="camera-feed-image" draggable={false} id="cameraFeed" src="ASSETS/TEXTURES/CAMERA/camera_map.png" />

                    {showAnimatronicTracker && (
                        <>
                            <div className="animatronic-tracker-hint">TRACKER ON · / TO HIDE</div>
                            {markerGroups.map((group) => (
                                <div
                                    key={group.room}
                                    className={`animatronic-map-marker-group marker-room-${group.room.toLowerCase()}`}
                                    aria-label={`${group.characters.map((character) => character.name).join(", ")} in room ${group.room}`}
                                >
                                    {group.characters.map((character) => (
                                        <div className="animatronic-map-marker-card" key={character.name}>
                                            <img
                                                className={`animatronic-map-marker marker-${character.name}`}
                                                src={character.image}
                                                alt=""
                                                draggable={false}
                                            />
                                            <span className={`animatronic-map-marker-name name-${character.name}`}>
                                                {character.name.toUpperCase()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
