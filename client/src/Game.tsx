import { useEffect, useMemo, useRef, useState } from "react";
import {Pages, usePage } from "./PageContext"
import Animatronic from "./Animatronics/Animatronic";
import { useGlobal } from "./GlobalContext";
import audioHandler from "./SFX";
import camFeed from "./Camera";
import DoorSwitch from "./DoorSwitch";
import { useGame } from "./GameContext";
import Bonnie from "./Animatronics/Bonnie";
import Chicka from "./Animatronics/Chicka";
import Foxy from "./Animatronics/Foxy";
import Freddy from "./Animatronics/Freddy";
import CameraView from "./CameraView";
import GameHUD from "./GameHUD";
import CutsceneView from "./CutSceneView";
import Office from "./Office";
import OfficeScene from "./OfficeScene";

    
export default function Game() {
    const isAnimatronicAttacking = useRef(false);
    const isExitingGame = useRef(false);
    const staticAnimation = useRef<ReturnType<typeof setInterval> | null>(null);
    const [showExitConfirmation, setShowExitConfirmation] = useState(false);
    const foxyDmg = useRef(1);
    const leftSwitch = useRef<DoorSwitch | null>(null);
    const rightSwitch = useRef<DoorSwitch | null>(null);
    const {setDisplay, display} = usePage();
    const {night, setNight, difficulty, volume, ws, setWs, pid, setPid, clickPid, setClickPid, setMaxNight, maxNight} = useGlobal();
    const {setHr,pause, hr,SECONDS,time, setTime,battery,setBattery, isAtLeftDoor, isAtRightDoor, setAtLeftDoor, setAtRightDoor} = useGame();

    const animatronics = useMemo<Animatronic[]>(() => {
        return [new Bonnie(difficulty, night), new Chicka(difficulty, night), new Foxy(difficulty,night), new Freddy(difficulty, night)];
    }, [night, display]);










    
    
    //Things that start up once and never again
    useEffect(() => {

        const left = document.getElementById("leftSwitch") as HTMLImageElement | null;
        const right = document.getElementById("rightSwitch") as HTMLImageElement | null;
        if (left && right) {
            leftSwitch.current = new DoorSwitch(left);
            rightSwitch.current = new DoorSwitch(right);
        }

        Object.values(audioHandler.SFX).forEach(sfx => {
            sfx.volume = volume / 100;
        });
        Object.values(audioHandler.BACKGROUND_SFX).forEach(sfx => {
            sfx.volume = volume / 100;
        });

        audioHandler.playSFX(audioHandler.SFX.ballast_humming);
        audioHandler.stopSFX(audioHandler.SFX.main_menu);
        audioHandler.playBackGround();
        return () => {
            audioHandler.stopBackGround();
        }
    }, []);

    // Listen for gameplay shortcuts anywhere in the browser window
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !event.repeat) {
                event.preventDefault();
                setShowExitConfirmation(true);
                return;
            }

            if (event.key.toLowerCase() === "f") {
                console.log("F key detected");
                setHr(5);
                setTime(89);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);
    
    // Debug shortcuts: force the selected animatronic to attempt its next move.
    useEffect(() => {
        const handleForceMove = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            const isTyping = target?.tagName === "INPUT" ||
                target?.tagName === "TEXTAREA" ||
                target?.isContentEditable;

            if (event.repeat || isTyping || display !== Pages.Game || showExitConfirmation ||
                isExitingGame.current || isAnimatronicAttacking.current) {
                return;
            }

            const key = event.key.toLowerCase();
            const shortcuts: Record<string, string> = {
                u: "bonnie",
                i: "chica",
                o: "foxy",
                p: "freddy"
            };
            const selectedName = shortcuts[key];
            if (!selectedName) return;

            const animatronic = animatronics.find((character) => character.toString() === selectedName);
            if (!animatronic || !animatronic.isActive() || animatronic.isAttacking()) return;

            event.preventDefault();

            // A second press at the attack position launches that character's death sequence.
            const isAtAttackPosition =
                (animatronic instanceof Bonnie && animatronic.getPos() === "leftDoor") ||
                (animatronic instanceof Chicka && animatronic.getPos() === "rightDoor") ||
                (animatronic instanceof Freddy && animatronic.getPos() === "rightDoor") ||
                (animatronic instanceof Foxy && animatronic.getPosition() >= 4);

            if (isAtAttackPosition) {
                void forceAnimatronicDeath(animatronic);
                return;
            }

            if (animatronic instanceof Foxy || animatronic instanceof Freddy) {
                animatronic.forceAdvance();
            } else {
                animatronic.move();
            }
            camFeed.setCameraFeed(camFeed.getLastCam());
        };

        window.addEventListener("keydown", handleForceMove);
        return () => window.removeEventListener("keydown", handleForceMove);
    }, [animatronics, display, showExitConfirmation]);

    //game timer
    useEffect(() => {
        const interval = setInterval(() => {
            if (!showExitConfirmation && !isExitingGame.current) {
                setTime(time + 1);
            }
        }, 1000);
        return () => clearInterval(interval);
    },);


    useEffect(() => {
        if(battery === 0 && animatronics[0]!.isActive() == true) {
            outOfPowerSequence();
        }
    }, [battery]);




    async function forceAnimatronicDeath(animatronic: Animatronic): Promise<void> {
        if (isAnimatronicAttacking.current) return;
        isAnimatronicAttacking.current = true;

        if (camFeed.getIsUsingCam()) {
            camFeed.close();
            await pause(350);
        }

        // Open both doors so the showcase always reaches the jumpscare.
        if (leftSwitch.current?.getIsDoorClosed()) leftSwitch.current.toggleDoor();
        if (rightSwitch.current?.getIsDoorClosed()) rightSwitch.current.toggleDoor();

        animatronic.attack();
        const jumpscareDuration = animatronic instanceof Bonnie ? 880 :
            animatronic instanceof Chicka ? 1280 :
            animatronic instanceof Foxy ? 900 : 1400;
        await pause(jumpscareDuration);
        if (isExitingGame.current) return;

        animateStatic();
        await pause(7000);
        if (isExitingGame.current) return;
        onDeathCleanUp();
        setDisplay(Pages.MainMenu);
    }


    async function outOfPowerSequence() {
        isAnimatronicAttacking.current = true;
        if(camFeed.getIsUsingCam()) {
            camFeed.close();
        }
        document.getElementById("topLayer")?.setAttribute("src", "/ASSETS/TEXTURES/OFFICE/office_dark.png");
        document.getElementById("leftSwitch")?.setAttribute("style", "Display: none;");
        document.getElementById("leftDoor")?.setAttribute("style", "Display: none;");
        document.getElementById("rightDoor")?.setAttribute("style", "Display: none;");
        document.getElementById("rightSwitch")?.setAttribute("style", "Display: none;");
        document.getElementById("cameraMonitor")?.setAttribute("style", "Display: none;");
        document.getElementById("batteryBar")?.setAttribute("style", "Display: none;");
        document.getElementById("nightNumbers")?.setAttribute("style", "Display: none;");
        if(leftSwitch.current?.getIsDoorClosed()) {
            leftSwitch.current?.toggleDoor();
        }
        if(rightSwitch.current?.getIsDoorClosed()) {
            rightSwitch.current.toggleDoor();
        }
        await pause(100);
        if (isExitingGame.current) return;
        audioHandler.stopAllSFX();
        audioHandler.stopBackGround();
        audioHandler.playSFX(audioHandler.SFX.power_down);
        await pause(16000);
        if (isExitingGame.current) return;
        audioHandler.playSFX(audioHandler.SFX.freddy_power_down);
        const jumpscare = document.getElementById("topLayer") as HTMLImageElement;
        for (let frame = 0; frame < 82; frame++) {
            jumpscare!.src = frame % 2 === 0 ? "/ASSETS/TEXTURES/OFFICE/office_freddy.png" : "/ASSETS/TEXTURES/OFFICE/office_dark.png";
            await pause(40 + Math.floor(Math.random() * 20));
            if (isExitingGame.current) return;
        }
        await pause(5000);
        if (isExitingGame.current) return;
        audioHandler.stopAllSFX();
        pause(Math.floor(Math.random() * 15));
        animatronics[3]?.attack();
        await pause(1400);
        if (isExitingGame.current) return;
        animateStatic();
        await pause(7000);
        if (isExitingGame.current) return;
        onDeathCleanUp();
        setDisplay(Pages.MainMenu);
    }



    async function foxyAttemptAttack(anim:Foxy, timeWait: number): Promise<void> {
        await pause(1800);
        if (isExitingGame.current) return;
        await pause(timeWait);
        if (isExitingGame.current) return;
        if(!leftSwitch.current?.getIsDoorClosed()) {
            if(camFeed.getIsUsingCam()) {
                camFeed.close();
            }
            anim.attack();
            await pause(900);
            if (isExitingGame.current) return;
            animateStatic();
            await pause(7000);
            if (isExitingGame.current) return;
            onDeathCleanUp();
            setDisplay(Pages.MainMenu);
        } else {
            foxyDmg.current += 5;
            setBattery(Math.max(battery - foxyDmg.current, 0));
            audioHandler.playSFX(audioHandler.SFX.foxy_knocking);
            console.log("foxy attepted an attack");
            anim.setPosition(0);
            camFeed.updateCamEmpty("1C");
            isAnimatronicAttacking.current = false;
        }
    }


    async function freddyAttemptAttack(anim:Freddy, timeWait: number): Promise<void> {
        await pause(timeWait);
        if (isExitingGame.current) return;
        if(!rightSwitch.current?.getIsDoorClosed()) {
            if(camFeed.getIsUsingCam()) {
                camFeed.close();
            }
            anim.attack();
            await pause(1400);
            if (isExitingGame.current) return;
            animateStatic();
            await pause(7000);
            if (isExitingGame.current) return;
            onDeathCleanUp();
            setDisplay(Pages.MainMenu);
        } else {
            anim.toggleAttacking();
            console.log("freddy attepted an attack");
            anim.move();
            isAnimatronicAttacking.current = false;
        }
    }



    async function bonnieOrChicaAttemptAttack(anim:Bonnie | Chicka): Promise<void> {
        const isBonnie = anim instanceof Bonnie;
        const doorSwitch = isBonnie ? leftSwitch.current : rightSwitch.current;

        // Give the player a real staging window to spot the animatronic with
        // the matching office light and close the correct door.
        const stagingDuration = 20000;
        const stagingStartedAt = Date.now();

        while (Date.now() - stagingStartedAt < stagingDuration) {
            if (isExitingGame.current) return;

            if (doorSwitch?.getIsDoorClosed()) {
                anim.toggleAttacking();
                if (isBonnie) {
                    anim.move(); // Leaving the door resets the staged-at-door state.
                    anim.forceMove("2A");
                    anim.forceMove("1B");
                    setAtLeftDoor(false);
                    leftSwitch.current?.refreshLight(false);
                    console.log("Bonnie was blocked at the left door and retreated");
                } else {
                    anim.move(); // Leaving the door resets the staged-at-door state.
                    anim.forceMove("4A");
                    setAtRightDoor(false);
                    rightSwitch.current?.refreshLight(false);
                    console.log("Chica was blocked at the right door and retreated");
                }
                isAnimatronicAttacking.current = false;
                return;
            }

            await pause(100);
        }

        if (isExitingGame.current) return;

        // Recheck the door after the final wait interval before starting the
        // jumpscare, so closing it at the last moment still protects the player.
        if (doorSwitch?.getIsDoorClosed()) {
            anim.toggleAttacking();
            if (isBonnie) {
                anim.move(); // Leaving the door resets the staged-at-door state.
                anim.forceMove("2A");
                anim.forceMove("1B");
                setAtLeftDoor(false);
                leftSwitch.current?.refreshLight(false);
            } else {
                anim.move(); // Leaving the door resets the staged-at-door state.
                anim.forceMove("4A");
                setAtRightDoor(false);
                rightSwitch.current?.refreshLight(false);
            }
            isAnimatronicAttacking.current = false;
            return;
        }

        if (camFeed.getIsUsingCam()) {
            camFeed.close();
            await pause(350);
            if (isExitingGame.current) return;
        }

        anim.attack();
        anim instanceof Bonnie ? await pause(880) : await pause(1280);
        if (isExitingGame.current) return;
        animateStatic();
        await pause(7000);
        if (isExitingGame.current) return;
        onDeathCleanUp();
        setDisplay(Pages.MainMenu);
    }



    function returnToMainMenu() {
        if (isExitingGame.current) return;
        isExitingGame.current = true;
        setShowExitConfirmation(false);

        if (staticAnimation.current !== null) {
            clearInterval(staticAnimation.current);
            staticAnimation.current = null;
        }
        if (camFeed.getIsUsingCam()) {
            camFeed.close();
        }
        camFeed.resetAllCams();
        camFeed.setFoxyRun(false);
        audioHandler.stopAllSFX();
        audioHandler.stopBackGround();
        setDisplay(Pages.MainMenu);
    }

    function onDeathCleanUp() {
        camFeed.resetAllCams();
        audioHandler.stopAllSFX();
        audioHandler.stopBackGround();
    }


   /*          Adds hour after 90 seconds              */
    useEffect(() => {
        //draining battery rate
        if(leftSwitch.current?.getIsDoorClosed() !== undefined) {
            setBattery(Math.max(battery - ((leftSwitch.current?.getIsDoorClosed() ? (night * 0.10) : 0) + (leftSwitch.current?.getIsLightOn() ? (night * 0.15) : 0) + (rightSwitch.current?.getIsDoorClosed() ? (night * 0.10) : 0) + (rightSwitch.current?.getIsLightOn() ? (night * 0.15) : 0) + (camFeed.getIsUsingCam() ? (night * 0.15) : 0)), 0));
        }
        //Animatronic Movement and Attacking
        animatronics.forEach(anim => {
            if(anim.isActive()) {
                if (anim instanceof Foxy && anim.getPosition() >= 4 && !isAnimatronicAttacking.current) {
                // Position 4 is Foxy's run stage. Keep the run flag set so
                // selecting camera 2A can play the hallway animation.
                isAnimatronicAttacking.current = true;
                const runDelay = camFeed.getFoxyRun() ? 15000 : 250;
                foxyAttemptAttack(anim, runDelay);
            }
            if (time % anim.getMoveInt()! === 0 && time != 0) {

                if(((anim instanceof Bonnie && anim.getPos() === "leftDoor") || (anim instanceof Chicka && anim.getPos() === "rightDoor")) && anim.getLastTurnAtDoor() && !isAnimatronicAttacking.current) {
                    anim.toggleAttacking();
                    isAnimatronicAttacking.current = true;
                    bonnieOrChicaAttemptAttack(anim);
                }

                if(anim instanceof Freddy && anim.getPos() === "rightDoor" && anim.getLastTurnAtDoor() && !isAnimatronicAttacking.current) {
                    anim.toggleAttacking();
                    isAnimatronicAttacking.current = true;
                    freddyAttemptAttack(anim, Math.floor(Math.random() * 6));
                }

                if(!anim.isAttacking() && anim.canMove()) {
                    anim.move();
                    camFeed.setCameraFeed(camFeed.getLastCam());
                }
                if (anim instanceof Bonnie) {
                    const atLeftDoor = anim.getPos() === "leftDoor" && anim.getLastTurnAtDoor();
                    setAtLeftDoor(atLeftDoor);
                    leftSwitch.current?.refreshLight(atLeftDoor);
                } else if (anim instanceof Chicka) {
                    const atRightDoor = anim.getPos() === "rightDoor" && anim.getLastTurnAtDoor();
                    setAtRightDoor(atRightDoor);
                    rightSwitch.current?.refreshLight(atRightDoor);
                }
            }
        }
        });


        //hr increment
        if (time % SECONDS === 0 && time !== 0) {
            const nextHr = (hr % 12) + 1;
            setHr(nextHr);
                if (nextHr === 6) {
                    if(leftSwitch.current?.getIsDoorClosed()) {
                        leftSwitch.current?.toggleDoor();
                    }
                    if(leftSwitch.current?.getIsLightOn()) {
                        leftSwitch.current?.toggleLight(isAtLeftDoor);
                    }
                    if(rightSwitch.current?.getIsDoorClosed()) {
                        rightSwitch.current?.toggleDoor();
                    }
                    if(rightSwitch.current?.getIsLightOn()) {
                        rightSwitch.current?.toggleLight(isAtRightDoor);
                    }
                    animatronics.forEach(anim => {
                        anim.deactivate();
                    });
                    victoryCutscene();
                }
            }
        }, [time]);




    useEffect(() => {
        audioHandler.playSFX(audioHandler.SFX.ballast_humming);
        switch(night) {
            case 1: 
            audioHandler.playSFX(audioHandler.SFX.night_1_call);
            break;
            case 2:
            audioHandler.playSFX(audioHandler.SFX.night_2_call);
            break;
            case 3:
            audioHandler.playSFX(audioHandler.SFX.night_3_call);
            break;
            case 4:
            audioHandler.playSFX(audioHandler.SFX.night_4_call);
            break;
            case 5:
            audioHandler.playSFX(audioHandler.SFX.night_5_call);
            break;
        }
        camFeed.resetAllCams();
        setBattery(100);
        setTime(0);
        setHr(12);
    }, [night]);

    const victoryCutscene = async (): Promise<void> => {
        audioHandler.stopAllSFX();
        audioHandler.stopBackGround();
        if(camFeed.getIsUsingCam() == true) {
            camFeed.close();
        }
        document.getElementById("gameView")?.setAttribute("style", "display: none;");
        document.getElementById("cameraView")?.setAttribute("style", "display: none;");
        document.getElementById("HUD")?.setAttribute("style", "display: none;");
        document.getElementById("cutSceneText")?.setAttribute("style", "display: block;");
        document.getElementById("backgroundCutScene")?.setAttribute("style", "display: block;");
        document.getElementById("cutSceneHr")!.textContent = "5 AM"
        audioHandler.playSFX(audioHandler.SFX.victory_bell);
        await pause(10000);
        if (isExitingGame.current) return;
        document.getElementById("cutSceneHr")!.textContent = "6 AM"
        audioHandler.playSFX(audioHandler.SFX.victory_cheer);
        await pause(3000);
        if (isExitingGame.current) return;
        if(night + 1 == 6) {
            document.getElementById("cutSceneText")?.setAttribute("style", "display: none;");
            document.getElementById("backgroundCutScene")?.setAttribute("src", "ASSETS/TEXTURES/CUTSCENE/good_ending.png");
            document.getElementById("backGroundCutscene")?.classList.add("cut-scene-ease-in");
            await pause(10000);
            if (isExitingGame.current) return;
            setDisplay(Pages.MainMenu);
        }
        document.getElementById("cutSceneText")?.classList.remove("cut-scene-ease-out");
        document.getElementById("cutSceneHr")!.textContent = "12:00 AM"
        document.getElementById("cutSceneNightText")!.textContent = `night ${night + 1}`;
        await pause(5000);
        if (isExitingGame.current) return;
        document.getElementById("cutSceneText")?.setAttribute("style", "display: none;");
        document.getElementById("cameraView")?.setAttribute("style", "display: block;");
        document.getElementById("HUD")?.setAttribute("style", "display: block;");
        document.getElementById("gameView")?.setAttribute("style", "display: block;");
        document.getElementById("backgroundCutScene")?.setAttribute("style", "display: none;");
        if(night < 5) {
            setNight(night + 1);
            setMaxNight(Math.max(maxNight, night + 1));
        }
    };

    const animateStatic = () => {
        let frame = 1;
        let repeatFrames = 8; 
        audioHandler.playSFX(audioHandler.SFX.death_static);
        const staticAnim = document.getElementById("staticScene") as HTMLImageElement;
        document.getElementById("gameView")?.setAttribute("style", "display: none;");
        document.getElementById("HUD")?.setAttribute("style", "display:  none;");
        document.getElementById("cameraView")?.setAttribute("style", "display: none;");
        staticAnim.setAttribute("style", "display: block;")
        staticAnimation.current = setInterval(() => {
        staticAnim.src = `/ASSETS/TEXTURES/STATIC/static_${frame}.png`;
        frame++;
        if (frame > 7) {
            repeatFrames--;
            frame = 1;
            if(repeatFrames === 0) {
                staticAnim.src = "/ASSETS/TEXTURES/CUTSCENE/termination_ending.png";
                audioHandler.stopAllSFX();
                clearInterval(staticAnimation.current!);
                staticAnimation.current = null;
            }
        }
        }, 40);
    }
    
    
    return (
    <div id="game">
        {showExitConfirmation && (
            <div className="exit-confirmation-backdrop" role="presentation">
                <div className="exit-confirmation" role="dialog" aria-modal="true" aria-labelledby="exitConfirmationTitle">
                    <h2 id="exitConfirmationTitle">Return to Main Menu?</h2>
                    <p>Your current progress in this night will be lost.</p>
                    <div className="exit-confirmation-buttons">
                        <button className="flat-button" onClick={() => setShowExitConfirmation(false)}>NO, KEEP PLAYING</button>
                        <button className="flat-button" onClick={returnToMainMenu}>YES, RETURN TO MENU</button>
                    </div>
                </div>
            </div>
        )}
        <CutsceneView night={night} />
        <CameraView animatronics={animatronics} />
        <GameHUD />
        <Office>
            <OfficeScene
                leftSwitch={leftSwitch}
                rightSwitch={rightSwitch}
            />
        </Office>
    </div>
    );

    
}


