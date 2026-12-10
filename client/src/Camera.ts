import audioHandler from "./SFX";



class Camera {
    private isUsingCam = false;
    private lastCam: string = "1A";
    private cameras = new Map<string, string>();
    private canRun: boolean = false;
    private emptyCameras = new Map<string, string>();

    constructor() {
        this.cameras.set("1A", "ASSETS/TEXTURES/CAMERA/show_stage/show_stage_everyone.png");
        this.cameras.set("1B", "ASSETS/TEXTURES/CAMERA/dining_area/dining_area_empty.png");
        this.cameras.set("1C", "ASSETS/TEXTURES/CAMERA/pirate_cove/pirate_cove_1.png");
        this.cameras.set("2A", "ASSETS/TEXTURES/CAMERA/west_hall/west_hall_empty.png");
        this.cameras.set("2B", "ASSETS/TEXTURES/CAMERA/w_hall_corner/w_hall_corner_empty.png");
        this.cameras.set("3", "ASSETS/TEXTURES/CAMERA/supply_closet/supply_closet_empty.png");
        this.cameras.set("4A", "ASSETS/TEXTURES/CAMERA/east_hall/east_hall_empty.png");
        this.cameras.set("4B", "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_empty.png");
        this.cameras.set("5", "ASSETS/TEXTURES/CAMERA/backstage/backstage_empty.png");
        this.cameras.set("6", "ASSETS/TEXTURES/OFFICE/office_bottom_layer.png");
        this.cameras.set("7", "ASSETS/TEXTURES/CAMERA/restrooms/restrooms_empty.png");
        this.emptyCameras = new Map(this.cameras);
    }
    public show(): void {
        this.isUsingCam = true;
        const cameraSection = document.getElementById("cameraSection");
        const cameraMonitor = document.getElementById("cameraScene") as HTMLImageElement | null;
        const cameraMap = cameraSection?.querySelector<HTMLElement>(".camera-map");
        if (!cameraSection || !cameraMonitor) {
            return;
        }
        cameraSection.style.display = "block";
        cameraSection.style.visibility = "visible";
        cameraMonitor.classList.remove("camera-pan");
        if (cameraMap) { 
            cameraMap.style.visibility = "hidden";
        }
        let frame = 1;
        const animation = setInterval(() => {
            cameraMonitor.src = `/ASSETS/TEXTURES/CAMERA/cam_flippa_annimation/camera_flip_${frame}.png`;
            frame++;
            if (frame > 10) {
                clearInterval(animation);
                cameraMonitor.src = this.getCamFeed(this.lastCam) ?? "";
                this.startCameraPan(cameraMonitor);
                if (cameraMap) {
                    cameraMap.style.visibility = "visible";
                } 
            }
        }, 30);
    }
    public close(): void {
        this.isUsingCam = false;
        const cameraSection = document.getElementById("cameraSection");
        const cameraMonitor = document.getElementById("cameraScene") as HTMLImageElement | null;
        const cameraMap = cameraSection?.querySelector<HTMLElement>(".camera-map");
        if (!cameraSection || !cameraMonitor) {
            return;
        }
        if (cameraMap) {
            cameraMap.style.visibility = "hidden";
        }
        cameraMonitor.classList.remove("camera-pan");
        let frame = 10;
        const animation = setInterval(() => {
            cameraMonitor.src = `/ASSETS/TEXTURES/CAMERA/cam_flippa_annimation/camera_flip_${frame}.png`
            frame--;
            if (frame < 1) {
                clearInterval(animation);
                cameraSection.style.visibility = "hidden";
                cameraSection.style.display = "none";
            }
        }, 30);
    }

    public getIsUsingCam(): boolean {
        return this.isUsingCam;
    }


    public getCamFeed(cam: string): string | undefined {
        return this.cameras.get(cam);
    }

    public isOccupied(cam: string): boolean {
        return this.cameras.get(cam) !== this.emptyCameras.get(cam);
    }

    public setCameraFeed(cam: string) {
        if (cam != this.lastCam) {
            audioHandler.playSFX(audioHandler.SFX.cam_switch);
            const cameraName = document.getElementById("cameraName") as HTMLImageElement;
            switch (cam) {
                case "1A":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/show_stage_text.png";
                    break;
                case "1B":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/dining_area_text.png";
                    break;
                case "1C":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/pirate_cove_text.png";
                    break;
                case "2A":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/west_hall_text.png";
                    break;
                case "2B":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/w_hall_corner_text.png";
                    // switch (Math.floor(Math.random() * 10)) {
                    //     case 0:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/w_hall_corner/w_hall_corner_spooky.png");
                    //         break;
                    //     default:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/w_hall_corner/w_hall_corner_empty.png");
                    // }
                    break;
                case "3":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/supply_closet_text.png";
                    break;
                case "4A":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/east_hall_text.png";
                    // switch (Math.floor(Math.random() * 10)) {
                    //     case 0: 
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/east_hall/east_hall_spooky_1.png");
                    //         break;
                    //     case 1:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/east_hall/east_hall_spooky_2.png");
                    //         break;
                    //     default:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/east_hall/east_hall_empty.png");
                    // }
                    break;
                case "4B":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/e_hall_corner_text.png";
                    // switch (Math.floor(Math.random() * 10)) {
                    //     case 0:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_lore_1.png");
                    //         break;
                    //     case 1:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_lore_2.png");
                    //         break;
                    //     case 2:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_lore_3.png");
                    //         break;
                    //     case 3:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_lore_4.png");
                    //         break;
                    //     default:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/e_hall_corner/e_hall_corner_empty.png");
                    // }
                    break;
                case "5":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/backstage_text.png";
                    // switch (Math.floor(Math.random() * 10)) {
                    //     case 0:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/backstage/backstage_spooky.png");
                    //         break;
                    //     default:
                    //         this.cameras.set(cam, "ASSETS/TEXTURES/CAMERA/backstage/backstage_empty.png");
                    // }
                    break;
                case "6":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/kitchen_text.png";
                    break;
                case "7":
                    cameraName.src = "ASSETS/TEXTURES/CAMERA/camera_names/restrooms_text.png";
                    break;
                default:
                    break;
            }
        }
            this.lastCam = cam;
            const cameraMonitor = document.getElementById("cameraScene") as HTMLImageElement;
            if (cam === "6" && camFeed.getCamFeed("6") !== "ASSETS/TEXTURES/OFFICE/office_bottom_layer.png") {
                cameraMonitor.src = "ASSETS/TEXTURES/OFFICE/office_bottom_layer.png";
                if(this.getCamFeed("6") === "ASSETS/SFX/cameras/kitchen/sfx_fumbling_kitchen_short.mp3") {
                    audioHandler.playSFX(audioHandler.SFX.chica_kitchen_audio);
                } else {
                    audioHandler.playSFX(audioHandler.SFX.freddy_kitchen_audio);
                }
            } else if(cam === "2A" && this.canRun){
                let frame = 1;
                audioHandler.playSFX(audioHandler.SFX.foxy_running)
                const animation = setInterval(() => {
                    cameraMonitor.src = `ASSETS/TEXTURES/CAMERA/west_hall/foxy_running/foxy_running_${frame}.png`;
                    frame++;
                    if (frame > 29) {
                        clearInterval(animation);
                        cameraMonitor.src = this.getCamFeed(this.lastCam) ?? "";
                    }
                }, 20);
                this.setFoxyRun(false);
            } else {
                audioHandler.stopSFX(audioHandler.SFX.chica_kitchen_audio);
                audioHandler.stopSFX(audioHandler.SFX.freddy_kitchen_audio);
                cameraMonitor.src = this.cameras.get(cam) ?? "ASSETS/TEXTURES/CAMERA/show_stage/show_stage_everyone.png";
            }
    }

    private startCameraPan(cameraMonitor: HTMLImageElement): void {
        // Start once when the monitor finishes opening. Changing feed images must not
        // restart the animation, so the pan stays at its current position.
        if (!cameraMonitor.classList.contains("camera-pan")) {
            cameraMonitor.classList.add("camera-pan");
        }
    }

    public updateCamFeed(cam: string, src: string) {
        this.cameras.set(cam, src);
        // Always cache the new image, even when this camera is not being viewed.
        // If it is the active camera, refresh the monitor immediately as well.
        if (cam === this.lastCam) {
            this.setCameraFeed(cam);
        }
    }

    public setFoxyRun(canRun: boolean) {
        this.canRun = canRun;
    }

    public getFoxyRun(): boolean {
        return this.canRun;
    }

    public resetAllCams() {
        this.cameras = new Map(this.emptyCameras);
    }


    public updateCamEmpty(cam: string) {
        // Clearing a room must update its cached feed even when it is off-screen.
        this.updateCamFeed(cam, this.emptyCameras.get(cam)!);
    }
    public getLastCam(): string {
        return this.lastCam;
    }
}
const camFeed = new Camera();
export default camFeed;