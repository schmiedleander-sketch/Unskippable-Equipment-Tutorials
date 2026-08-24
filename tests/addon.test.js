import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getToolTutorialInfo, setPlayerInputLocked, startEquipmentTutorial } from '../scripts/main.js';

test('Manifest Validation', () => {
    const manifestPath = path.resolve('manifest.json');
    assert.ok(fs.existsSync(manifestPath), 'manifest.json must exist');

    const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(manifestRaw);

    assert.equal(manifest.format_version, 2, 'Format version should be 2');
    assert.ok(manifest.header, 'Header must be present');
    assert.equal(manifest.header.name, 'uset - Unskippable Equipment Tutorials');
    assert.ok(manifest.header.uuid, 'Header UUID must exist');
    assert.ok(Array.isArray(manifest.header.version), 'Header version should be array');

    assert.ok(Array.isArray(manifest.modules), 'Modules must be array');
    const scriptModule = manifest.modules.find(m => m.type === 'script');
    assert.ok(scriptModule, 'Script module must exist');
    assert.equal(scriptModule.entry, 'scripts/main.js');

    assert.ok(Array.isArray(manifest.dependencies), 'Dependencies must be array');
    const mcServerDep = manifest.dependencies.find(d => d.module_name === '@minecraft/server');
    assert.ok(mcServerDep, '@minecraft/server dependency must exist');
});

test('Tool Tutorial Info Detection', () => {
    // Shovel testing
    const shovelInfo = getToolTutorialInfo('minecraft:diamond_shovel');
    assert.ok(shovelInfo, 'Shovel info should exist');
    assert.equal(shovelInfo.type, 'shovel');
    assert.match(shovelInfo.title, /SHOVEL TUTORIAL/);
    assert.match(shovelInfo.details, /dirt, sand & snow/);

    // Pickaxe testing
    const pickaxeInfo = getToolTutorialInfo('minecraft:netherite_pickaxe');
    assert.ok(pickaxeInfo, 'Pickaxe info should exist');
    assert.equal(pickaxeInfo.type, 'pickaxe');
    assert.match(pickaxeInfo.title, /PICKAXE TUTORIAL/);
    assert.match(pickaxeInfo.details, /stone and ores/);

    // Other tools testing
    const axeInfo = getToolTutorialInfo('minecraft:iron_axe');
    assert.ok(axeInfo, 'Axe info should exist');
    assert.equal(axeInfo.type, 'generic_tool');

    const hoeInfo = getToolTutorialInfo('minecraft:golden_hoe');
    assert.ok(hoeInfo, 'Hoe info should exist');
    assert.equal(hoeInfo.type, 'generic_tool');

    // Non-tool items testing
    assert.equal(getToolTutorialInfo('minecraft:apple'), null);
    assert.equal(getToolTutorialInfo('minecraft:dirt'), null);
    assert.equal(getToolTutorialInfo(null), null);
    assert.equal(getToolTutorialInfo(''), null);
});

test('PNG Image Files Verification', () => {
    const requiredImages = [
        'pack_icon.png',
        'textures/items/pickaxe.png',
        'textures/items/shovel.png',
        'textures/items/pickaxe_tutorial.png',
        'textures/items/shovel_tutorial.png',
        'textures/ui/popup_banner.png'
    ];

    const PNG_HEADER = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

    for (const imgPath of requiredImages) {
        assert.ok(fs.existsSync(imgPath), `File ${imgPath} should exist`);
        const buffer = fs.readFileSync(imgPath);
        assert.ok(buffer.length > 8, `File ${imgPath} must not be empty`);
        const header = buffer.subarray(0, 8);
        assert.deepEqual(header, PNG_HEADER, `File ${imgPath} must have valid PNG header magic bytes`);
    }
});

test('Mock Player Input Locking and Tutorial Trigger', () => {
    let movementEnabled = true;
    let cameraEnabled = true;

    const mockPlayer = {
        id: 'player-uuid-1234',
        inputPermissions: {
            get movementEnabled() { return movementEnabled; },
            set movementEnabled(val) { movementEnabled = val; },
            get cameraEnabled() { return cameraEnabled; },
            set cameraEnabled(val) { cameraEnabled = val; }
        },
        onScreenDisplay: {
            setTitle: () => {},
            setActionBar: () => {}
        },
        sendMessage: () => {}
    };

    // Test lock
    setPlayerInputLocked(mockPlayer, true);
    assert.equal(movementEnabled, false, 'Movement should be disabled when locked');
    assert.equal(cameraEnabled, false, 'Camera should be disabled when locked');

    // Test unlock
    setPlayerInputLocked(mockPlayer, false);
    assert.equal(movementEnabled, true, 'Movement should be enabled when unlocked');
    assert.equal(cameraEnabled, true, 'Camera should be enabled when unlocked');
});
