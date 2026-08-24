# uset - Unskippable Equipment Tutorials

**uset** (Unskippable Equipment Tutorials) is a Minecraft Bedrock Edition addon that shows a non-skippable 5-second popup whenever a player equips any tool in their mainhand, explaining how to use a shovel or pickaxe.

## 🛠️ Features

- **Non-Skippable 5-Second Popup**: Equipping any tool automatically locks player movement and camera controls (`inputPermissions`) for 5 seconds (100 ticks) while displaying on-screen title, subtitle, countdown timer, and actionbar tutorials.
- **Shovel Tutorial**: Explains digging dirt, sand, gravel, snow, and creating grass paths.
- **Pickaxe Tutorial**: Explains mining stone, ores, obsidian, and matching tool tiers to ore hardness.
- **Generic Equipment Tutorial**: Explains tool matching for all other tools (axes, hoes, swords, shears, etc.).
- **Pixel Art PNG Textures**: Custom pixel art PNG assets (`pack_icon.png`, item textures, and UI banner textures).

## 📁 Repository Structure

```
├── manifest.json              # Bedrock Behavior Pack manifest
├── pack_icon.png              # 64x64 Pixel art PNG icon for the addon
├── generate_textures.py       # Script to generate PNG pixel textures
├── scripts/
│   └── main.js                # Core Bedrock Script API module (@minecraft/server)
├── textures/
│   ├── items/
│   │   ├── pickaxe.png        # 16x16 Pickaxe pixel texture
│   │   ├── shovel.png         # 16x16 Shovel pixel texture
│   │   ├── pickaxe_tutorial.png # 32x32 Pickaxe tutorial icon
│   │   └── shovel_tutorial.png  # 32x32 Shovel tutorial icon
│   └── ui/
│       └── popup_banner.png   # 128x32 Popup UI banner
├── tests/
│   └── addon.test.js          # Node.js automated test suite
├── package.json               # Node.js package setup
└── LICENSE                    # License
```

## 🚀 Installation & Usage

1. Copy the repository files into your Minecraft Bedrock development behavior packs folder (`development_behavior_packs/uset`).
2. Enable **Beta APIs / Scripting** in your Minecraft World settings.
3. Apply the **uset** behavior pack to your world.
4. In-game, equip any shovel, pickaxe, or tool in your main hand to trigger the 5-second unskippable tutorial popup!

## 🧪 Testing & Verification

Run tests with Node.js:
```bash
npm test
```

Regenerate PNG pixel art textures:
```bash
npm run build:textures
```
