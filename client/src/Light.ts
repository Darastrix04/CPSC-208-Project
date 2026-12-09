import audioHandler from "./SFX";

export default class Light {
    private isOn: boolean = false;
    private side: string;
    private wasAtDoor: boolean = false;


    constructor(side: string) {
        this.side = side;
    }

    public toggleLight(isAtDoor: boolean): void {
        if(this.isOn) {
            this.lightOff(isAtDoor);
        } else {
            this.lightOn(isAtDoor);
        }
    }

    private lightOn(isAtDoor: boolean): void {
        audioHandler.playSFX(audioHandler.SFX.light);
        this.updateImage(isAtDoor, true);
        this.wasAtDoor = isAtDoor;
        this.isOn = true;
    }

    // Keep the doorway image synchronized if the light was already on when
    // an animatronic arrives or retreats.
    public refresh(isAtDoor: boolean): void {
        if (this.isOn) {
            this.updateImage(isAtDoor, isAtDoor && !this.wasAtDoor);
            this.wasAtDoor = isAtDoor;
        }
    }

    private updateImage(isAtDoor: boolean, playRevealSound: boolean = false): void {
        if (this.side === "left") {
            if (isAtDoor) {
                if (playRevealSound) audioHandler.playSFX(audioHandler.SFX.light_jumpscare);
                document.getElementById("topLayer")!.setAttribute("src", "ASSETS/TEXTURES/OFFICE/office_bonnie.png");
            } else {
                document.getElementById("topLayer")!.setAttribute("src", "ASSETS/TEXTURES/OFFICE/office_left_empty.png");
            }
        } else if (isAtDoor) {
            if (playRevealSound) audioHandler.playSFX(audioHandler.SFX.light_jumpscare);
            document.getElementById("topLayer")!.setAttribute("src", "ASSETS/TEXTURES/OFFICE/office_chica.png");
        } else {
            document.getElementById("topLayer")!.setAttribute("src", "ASSETS/TEXTURES/OFFICE/office_right_empty.png");
        }
    }

    private lightOff(isAtDoor: boolean): void {
        audioHandler.stopSFX(audioHandler.SFX.light);
        document.getElementById("topLayer")!.setAttribute("src", `/ASSETS/TEXTURES/OFFICE/office_top_layer.png`);
        this.isOn = false;
        this.wasAtDoor = false;
    }

    public getIsOn(): boolean {
        return this.isOn;
    }
}