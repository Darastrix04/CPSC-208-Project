import camFeed from "../Camera";
import audioHandler from "../SFX";
import Animatronic from "./Animatronic";
import MoveNode from "./MoveNode";

class Freddy extends Animatronic{
    readonly moveInt: number = 3;
    constructor(difficulty: string, night: number) {
        super(difficulty, night);
        switch(night) {
            case 1:
                this.aiLvl = 0;
                break
            case 2:
                this.aiLvl = 0;
                break;
            case 3:
                this.aiLvl = 1;
                break;
            case 4:
                this.aiLvl = Math.floor(Math.random() * 2);
                break;
            case 5:
                this.aiLvl = 3;
                break;
            case 6:
                this.aiLvl = 4;
                break;
            default:
                this.aiLvl = 0;
                break;
        }
        if(this.difficulty === "easy") {
            this.aiLvl -= 2;
        } else if (this.difficulty === "hard") {
            this.aiLvl += 3;
        }
        const room1A = new MoveNode("1A", "ASSETS/TEXTURES/CAMERA/show_stage/show_stage_freddy.png");
        const room1B = new MoveNode("1B", "ASSETS/TEXTURES/CAMERA/dining_area/dining_area_freddy.png");
        const room7 = new MoveNode("7", "ASSETS/TEXTURES/CAMERA/restrooms/restrooms_freddy.png");
        const room4A = new MoveNode("4A", "ASSETS/TEXTURES/CAMERA/east_hall/east_hall_freddy.png");
        const room6 = new MoveNode("6", "ASSETS/SFX/cameras/kitchen/music box.wav");
        const room4B = new MoveNode("4B", "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_freddy.png");
        const rightDoor = new MoveNode("rightDoor", "");
        room1A.addNode(room1B);
        room7.addNode(room6, room1B);
        room1B.addNode(room7);
        room4A.addNode(room4B, room6);
        room6.addNode(room4A, room7);
        room4B.addNode(room4A, rightDoor);
        rightDoor.addNode(room4B);
        this.pos = room1A;
    }


    override move(): void {
        if((!camFeed.getIsUsingCam() || camFeed.getLastCam() !== this.pos?.getName())) {
            this.advancePosition();
        } else {
            console.log("freddy attempted to move, but there is someone still on stage with him or someone is looking at him");
        }
    }

    // Debug-only movement bypasses the normal camera-stalling rule.
    public forceAdvance(): void {
        this.advancePosition();
    }

    private advancePosition(): void {
        const next = this.pos!.nextNode();
        const currentRoom = this.pos!.getName();
        const stageFeed = camFeed.getCamFeed("1A") ?? "";
        const freddyIsOnStage = stageFeed.includes("/show_stage_") &&
            !stageFeed.endsWith("/show_stage_empty.png");

        // Bonnie and Chica can change the stage image while Freddy is still there.
        // Recognize every occupied stage composition, not only Freddy's solo image.
        if (currentRoom === "1A" && freddyIsOnStage) {
            camFeed.updateCamFeed("1A", "ASSETS/TEXTURES/CAMERA/show_stage/show_stage_empty.png");
            this.pos = next;
        } else if (stageFeed === "ASSETS/TEXTURES/CAMERA/show_stage/show_stage_empty.png") {
            camFeed.updateCamEmpty(currentRoom);
            this.pos = next;
            if(this.getPos() === "rightDoor" || currentRoom === "rightDoor") {
                this.toggleLastTurnAtDoor();
            }
            if(!camFeed.isOccupied(next.getName())) {
                camFeed.updateCamFeed(next.getName(), next.getSrc());
            }
        }
        console.log(`Freddy moved to ${this.getPos()}`);
        audioHandler.playSFX(audioHandler.SFX.freddy_laugh);
    }

    public override attack() {
        const jumpscare = document.getElementById("topLayer") as HTMLImageElement;
        if((camFeed.getIsUsingCam() && camFeed.getLastCam() !== "4B") || (!camFeed.getIsUsingCam())) {
            this.anim.animate(
                jumpscare,
                29,
                "/ASSETS/TEXTURES/OFFICE/1-FREDDY/",
                40,
                () => {
                    console.log("Freddy attacked");
                    audioHandler.playSFX(audioHandler.SFX.foxy_scream);
                    document.getElementById("rightDoor")?.setAttribute("style", "Display: none;");
                }
            )
        } else if ((document.getElementById("topLayer") as HTMLImageElement).src.endsWith("office_dark.png")){
            this.anim.animate(
                jumpscare,
                20,
                "/ASSETS/TEXTURES/OFFICE/1-FREDDY_LIGHTS_OUT/",
                40,
                () => {
                    console.log("Freddy attacked");
                    audioHandler.playSFX(audioHandler.SFX.foxy_scream);
                    document.getElementById("rightDoor")?.setAttribute("style", "Display: none;");
                }

            )
        } else {
            console.log("player was looking at freddy during attack chance");
        }
    }


    override toString(): string {
        return "freddy";
    }

}


export default Freddy;