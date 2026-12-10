import audioHandler from "./SFX";

export default class Light {
    private isOn: boolean = false;
    private side: string;
    private wasAtDoor: boolean = false;


    constructor(side: string) {
        this.side = side;
    }

    private getLayer(): HTMLImageElement {
        const layerId = this.side === "left" ? "leftLightLayer" : "rightLightLayer";
        return document.getElementById(layerId) as HTMLImageElement;
    }

    public toggleLight(isAtDoor: boolean): void {
        if(this.isOn) {
            this.lightOff();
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

    // Keep this side's doorway image synchronized if an animatronic arrives
    // or retreats while its light is already on.
    public refresh(isAtDoor: boolean): void {
        if (this.isOn) {
            this.updateImage(isAtDoor, isAtDoor && !this.wasAtDoor);
            this.wasAtDoor = isAtDoor;
        }
    }

    private updateImage(isAtDoor: boolean, playRevealSound: boolean = false): void {
        const layer = this.getLayer();
        if (this.side === "left") {
            if (isAtDoor) {
                if (playRevealSound) audioHandler.playSFX(audioHandler.SFX.light_jumpscare);
                layer.setAttribute("src", "/ASSETS/TEXTURES/OFFICE/office_bonnie.png");
            } else {
                layer.setAttribute("src", "/ASSETS/TEXTURES/OFFICE/office_left_empty.png");
            }
        } else if (isAtDoor) {
            if (playRevealSound) audioHandler.playSFX(audioHandler.SFX.light_jumpscare);
            layer.setAttribute("src", "/ASSETS/TEXTURES/OFFICE/office_chica.png");
        } else {
            layer.setAttribute("src", "/ASSETS/TEXTURES/OFFICE/office_right_empty.png");
        }
    }

    private lightOff(): void {
        audioHandler.stopSFX(audioHandler.SFX.light);
        // Reset only this side. The other light's image remains untouched.
        this.getLayer().setAttribute("src", "/ASSETS/TEXTURES/OFFICE/office_top_layer.png");
        this.isOn = false;
        this.wasAtDoor = false;
    }

    public getIsOn(): boolean {
        return this.isOn;
    }
}
