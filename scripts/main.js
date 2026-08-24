let world, system, EquipmentSlot;

try {
    const mc = await import("@minecraft/server");
    world = mc.world;
    system = mc.system;
    EquipmentSlot = mc.EquipmentSlot;
} catch (e) {
    // Mock for unit testing environment outside Minecraft Bedrock runtime
    world = {
        getAllPlayers: () => [],
        afterEvents: { playerLeave: { subscribe: () => {} } }
    };
    system = {
        runInterval: () => 1,
        clearRun: () => {}
    };
    EquipmentSlot = { Mainhand: "Mainhand" };
}

// Helper to determine tool type and tutorial message
export function getToolTutorialInfo(typeId) {
    if (!typeId) return null;
    const lower = typeId.toLowerCase();

    if (lower.includes("shovel")) {
        return {
            type: "shovel",
            title: "§e§lSHOVEL TUTORIAL§r",
            subtitle: "§fDig dirt, sand, gravel & create grass paths",
            details: "§6[UNSKIPPABLE TUTORIAL]§r Use Left-Click/Tap to dig dirt, sand & snow. Right-Click grass to make paths!",
            header: "§e--- SHOVEL TUTORIAL ---§r"
        };
    } else if (lower.includes("pickaxe")) {
        return {
            type: "pickaxe",
            title: "§b§lPICKAXE TUTORIAL§r",
            subtitle: "§fMine stone, ores & obsidian",
            details: "§6[UNSKIPPABLE TUTORIAL]§r Use Left-Click/Tap to mine stone and ores. Match pickaxe tier to ore hardness!",
            header: "§b--- PICKAXE TUTORIAL ---§r"
        };
    } else if (
        lower.includes("axe") ||
        lower.includes("hoe") ||
        lower.includes("sword") ||
        lower.includes("shears") ||
        lower.includes("fishing_rod") ||
        lower.includes("flint_and_steel") ||
        lower.includes("mace") ||
        lower.includes("brush")
    ) {
        return {
            type: "generic_tool",
            title: "§a§lEQUIPMENT TUTORIAL§r",
            subtitle: "§fHow to use Shovels & Pickaxes",
            details: "§6[UNSKIPPABLE TUTORIAL]§r Pickaxes mine stone/ores. Shovels dig dirt/sand. Always match tool to block!",
            header: "§a--- TOOL TUTORIAL ---§r"
        };
    }
    return null;
}

// Track active tutorials and previous mainhand items per player
const activeTutorials = new Map(); // player.id -> { timer, toolTypeId, ticksRemaining }
const previousEquipped = new Map(); // player.id -> toolTypeId

// Helper to disable / enable player input permissions safely
export function setPlayerInputLocked(player, locked) {
    try {
        if (player.inputPermissions) {
            player.inputPermissions.movementEnabled = !locked;
            player.inputPermissions.cameraEnabled = !locked;
        }
    } catch (e) {
        // Fallback for command execution if needed
        try {
            const state = locked ? "disabled" : "enabled";
            player.runCommandAsync?.(`inputpermission set @s movement ${state}`);
            player.runCommandAsync?.(`inputpermission set @s camera ${state}`);
        } catch (err) {
            // Ignore error
        }
    }
}

// Start a 5-second non-skippable tutorial for a player
export function startEquipmentTutorial(player, tutorialInfo, toolTypeId) {
    const playerId = player.id;

    // Lock player input permissions for non-skippable tutorial
    setPlayerInputLocked(player, true);

    const TOTAL_TICKS = 100; // 5 seconds (20 ticks per second)
    let ticksLeft = TOTAL_TICKS;

    // Clear existing tutorial interval if present
    if (activeTutorials.has(playerId)) {
        system.clearRun(activeTutorials.get(playerId).systemRunId);
    }

    const runId = system.runInterval(() => {
        try {
            const secondsLeft = Math.ceil(ticksLeft / 20);

            // Display title and subtitle popup
            player.onScreenDisplay?.setTitle(tutorialInfo.title, {
                subtitle: `${tutorialInfo.subtitle}\n§cLocked for ${secondsLeft}s §7[${"|".repeat(secondsLeft)}${".".repeat(5 - secondsLeft)}]`,
                fadeInDuration: 0,
                stayDuration: 25,
                fadeOutDuration: 5
            });

            // Display actionbar message popup
            player.onScreenDisplay?.setActionBar(tutorialInfo.details);

            ticksLeft -= 5;

            if (ticksLeft <= 0) {
                // Tutorial complete - unlock player input permissions
                setPlayerInputLocked(player, false);
                player.onScreenDisplay?.setTitle("§a§lTUTORIAL COMPLETE!§r", {
                    subtitle: "§fYou may now use your equipment.",
                    fadeInDuration: 0,
                    stayDuration: 20,
                    fadeOutDuration: 10
                });
                player.sendMessage?.(`${tutorialInfo.header}\n${tutorialInfo.details}\n§aYou are now free to move!§r`);

                system.clearRun(runId);
                activeTutorials.delete(playerId);
            }
        } catch (e) {
            // Clean up on error (e.g. player disconnects)
            setPlayerInputLocked(player, false);
            system.clearRun(runId);
            activeTutorials.delete(playerId);
        }
    }, 5); // Run every 5 ticks (0.25 seconds)

    activeTutorials.set(playerId, {
        systemRunId: runId,
        toolTypeId,
        ticksRemaining: TOTAL_TICKS
    });
}

// Check player equipment and trigger tutorial on mainhand tool change
export function checkPlayerEquipment(player) {
    try {
        const equippable = player.getComponent?.("minecraft:equippable");
        if (!equippable) return;

        const mainhandItem = equippable.getEquipment(EquipmentSlot.Mainhand);
        const currentTypeId = mainhandItem ? mainhandItem.typeId : null;
        const prevTypeId = previousEquipped.get(player.id) || null;

        if (currentTypeId !== prevTypeId) {
            previousEquipped.set(player.id, currentTypeId);

            if (currentTypeId) {
                const tutorialInfo = getToolTutorialInfo(currentTypeId);
                if (tutorialInfo) {
                    startEquipmentTutorial(player, tutorialInfo, currentTypeId);
                }
            }
        }
    } catch (e) {
        // Handle error safely
    }
}

// Tick loop running every 5 ticks to check equipment for all online players
system.runInterval(() => {
    try {
        const players = world.getAllPlayers();
        for (const player of players) {
            checkPlayerEquipment(player);
        }
    } catch (e) {
        // System tick error handling
    }
}, 5);

// Clean up when player leaves
world.afterEvents.playerLeave?.subscribe((event) => {
    activeTutorials.delete(event.playerId);
    previousEquipped.delete(event.playerId);
});
