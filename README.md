# WECIDE

WECIDE is an original Minecraft Bedrock companion/behavior-pack project with a dark violet interface direction.

## Project goals
- Android/tablet-friendly companion launcher and configuration UI.
- WECIDE ClickGUI with category navigation, module search, settings panels, themes and profiles.
- Bedrock-supported HUD and world/player utilities.
- Honest capability labels: implemented, partial, planned, or unavailable.

## Important platform limits
A normal Bedrock behavior pack cannot read Minecraft process memory or create an arbitrary Android overlay over the game. Features that require unsupported internal hooks (for example unrestricted through-wall ESP, reach/hitbox manipulation, aim/trigger automation, or automatic player attacks) are not promised. The project will use supported Bedrock Script APIs and clearly document limitations.

## Development
See [the implementation plan](docs/IMPLEMENTATION.md) for the UI structure, module catalogue and delivery stages.

## Security
Do not commit API keys, passwords, signing keys, or other secrets.

## Run the interface preview
Open `index.html` in a browser, or enable GitHub Pages for this repository. The interface is a local UI preview: module toggles and settings are stored in browser localStorage. They do not automatically control Minecraft.

## Bedrock pack
The `bedrock-pack/` directory contains the Script API behavior pack source. It currently provides:
- compass-opened WECIDE menu;
- actionbar HUD with coordinates, direction, health, hunger, armor count and active-effect count;
- player equipment durability summary and active effect timers in a form;
- per-player persisted HUD toggles and reset;
- low-health notification.

### Download the MCpack
1. Open [WECIDE Bedrock build workflow](https://github.com/ormorsjorh-code/Wecide/actions/workflows/build-bedrock.yml).
2. Open the latest successful run on the `main` branch.
3. Scroll to **Artifacts** and download **WECIDE-Bedrock-mcpack**.
4. Extract the downloaded ZIP if GitHub gives you an artifact ZIP. Inside it is `WECIDE-Bedrock.mcpack`.
5. Open the `.mcpack` file on Android and choose Minecraft to import it.
6. Enable the behavior pack in your world. If Minecraft prompts for Script API/experiments, follow the prompt for that world.

Every push to `main` automatically validates the source and packages the MCpack artifact. Artifacts are retained by GitHub Actions for 30 days.

**Compatibility note:** the pack declares Script API dependencies `@minecraft/server 2.11.0` and `@minecraft/server-ui 2.3.0`. It has not yet been verified in a live Minecraft 26.70 world. It does not inject into Minecraft or implement auto-attacks, ESP through walls, reach changes, hitbox changes, or other unsupported client modifications. The web ClickGUI is currently a separate local interface preview; its toggles do not control the pack.
