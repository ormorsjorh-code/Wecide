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
The repository is being initialized. See [the implementation plan](docs/IMPLEMENTATION.md) for the UI structure, module catalogue and delivery stages.

## Security
Do not commit API keys, passwords, signing keys, or other secrets.


## Run the interface preview

Open `index.html` in a browser, or enable GitHub Pages for this repository. The interface is a local UI preview: module toggles and settings are stored in browser localStorage. They do not automatically control Minecraft.

See [the module catalogue and implementation plan](docs/IMPLEMENTATION.md).
