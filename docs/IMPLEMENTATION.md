# WECIDE implementation plan

## Design direction
- Original WECIDE branding; do not copy Wexside source, logo, artwork, or proprietary assets.
- Graphite/dark surfaces, violet accent, subtle glow.
- Left category rail, module list, dedicated settings panel.
- Landscape-first tablet layout with portrait adaptation.
- Floating W button, lightweight animations, reduced-motion support.

## Categories and supported module candidates

### Combat (informational/manual)
- Target HUD — only when target data is exposed by supported APIs.
- Hit Estimate — labelled estimate, not guaranteed server damage.
- Combat Stats — reliable session counters only.
- Nearby Entities — informational list; no automated attacks.

### Movement
- Sprint Status
- Movement HUD
- Coordinates
- Direction
- Waypoint Distance

### Visuals
- Coordinates HUD
- Entity Counter
- Effect Timers
- Armor HUD
- Held Item HUD
- Durability HUD
- World / Biome Info

### Player
- Health Monitor
- Hunger Monitor
- Equipment Summary
- Inventory Summary
- Selected Slot
- Active Effects

### World
- Waypoints: HOME / A / B / C
- Waypoint Manager
- Dimension and Day Time
- Biome Information
- Nearby Entity Summary
- World Diagnostics

### Display
- Enabled-module list
- Notifications
- HUD Layout Presets
- Compact / Expanded HUD
- Refresh Interval
- Color, opacity, scale and position

### Settings
- Profiles
- Language
- Theme
- Module Search
- Reset Settings
- Import / Export supported settings

## Status policy
- Implemented: working behavior exists and has automated coverage.
- Partial: limited behavior is implemented and documented.
- Planned: not implemented.
- Unavailable: blocked by platform/API limitations.

A UI toggle alone does not count as an implemented feature.

## Delivery stages
1. Establish buildable project structure and CI.
2. Implement responsive ClickGUI shell and category navigation.
3. Add module search, state management and settings controls.
4. Connect supported modules to real Bedrock data.
5. Add automated manifest/source tests.
6. Build a .mcpack artifact and verify it; test in Minecraft Bedrock 26.70.
7. Add Android companion packaging only after the web/UI and pack interfaces are stable.
