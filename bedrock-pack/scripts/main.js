import { world, system, EquipmentSlot } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const KEY = "wecide:settings";
const defaults = {
  hud: true, coordinates: true, health: true, hunger: true, armor: true,
  effects: true, direction: true, dimension: true, speed: true, nearby: true
};
const motion = new Map();
const lowHealthNotice = new Map();

function readSettings(player) {
  try { return { ...defaults, ...JSON.parse(player.getDynamicProperty(KEY) || "{}") }; }
  catch { return { ...defaults }; }
}
function writeSettings(player, settings) {
  player.setDynamicProperty(KEY, JSON.stringify(settings));
}
function tell(player, message) { player.sendMessage("§5[WECIDE]§r " + message); }
function health(player) {
  const c = player.getComponent("minecraft:health");
  return c ? { current: Math.ceil(c.currentValue), max: Math.ceil(c.effectiveMax) } : null;
}
function hunger(player) {
  const c = player.getComponent("minecraft:player.hunger");
  return c ? Math.ceil(c.currentValue) : null;
}
function armor(player) {
  const eq = player.getComponent("minecraft:equippable");
  if (!eq) return [];
  return [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet]
    .map(slot => {
      const item = eq.getEquipment(slot);
      if (!item) return null;
      const d = item.getComponent("minecraft:durability");
      return { name: item.typeId.replace("minecraft:", ""), remaining: d ? d.maxDurability - d.damage : null, max: d ? d.maxDurability : null };
    }).filter(Boolean);
}
function effects(player) {
  try { return player.getEffects().map(e => ({ name: e.typeId.replace("minecraft:", ""), seconds: Math.ceil(e.duration / 20), amplifier: e.amplifier + 1 })); }
  catch { return []; }
}
function facing(player) {
  const yaw = ((player.getRotation().y % 360) + 360) % 360;
  return ["South", "West", "North", "East"][Math.round(yaw / 90) % 4];
}
function speed(player) {
  const p = player.location;
  const old = motion.get(player.id);
  motion.set(player.id, { x: p.x, z: p.z });
  if (!old) return 0;
  return Math.hypot(p.x - old.x, p.z - old.z) * 20;
}
function nearby(player) {
  try {
    const others = world.getPlayers().filter(p => p.id !== player.id)
      .map(p => ({ name: p.name, distance: Math.round(Math.sqrt(
        (p.location.x-player.location.x)**2 + (p.location.y-player.location.y)**2 + (p.location.z-player.location.z)**2
      )) })).filter(p => p.distance <= 32).sort((a,b) => a.distance-b.distance);
    return others;
  } catch { return []; }
}
function makeHud(player, s) {
  if (!s.hud) return;
  const p = player.location, out = [];
  if (s.coordinates) out.push("§dXYZ §f" + Math.floor(p.x) + " " + Math.floor(p.y) + " " + Math.floor(p.z));
  if (s.direction) out.push("§d" + facing(player));
  if (s.dimension) out.push("§8" + player.dimension.id.replace("minecraft:", ""));
  if (s.health) { const h = health(player); if (h) out.push("§c❤ " + h.current + "/" + h.max); }
  if (s.hunger) { const h = hunger(player); if (h !== null) out.push("§6Food " + h + "/20"); }
  if (s.armor) out.push("§bArmor " + armor(player).length + "/4");
  if (s.effects) out.push("§5Effects " + effects(player).length);
  if (s.speed) out.push("§aBPS " + speed(player).toFixed(1));
  player.onScreenDisplay.setActionBar(out.join(" §8| "));
}

// WECIDE capability catalogue: unsupported Java-client features are visible but never fake-enabled.
const capabilityCatalogue = {
  Combat: [
    ["KillAura / Attack Aura", "unavailable", "Bedrock Script API cannot safely automate player combat."],
    ["Trigger", "unavailable", "No supported crosshair-target attack hook."],
    ["Aimbot / BowAimbot", "unavailable", "No supported camera-control and target prediction API."],
    ["Criticals / Reach / HitBox / BlockHit", "unavailable", "Requires unsupported combat or hitbox hooks."],
    ["AntiBot", "unavailable", "No access to server anti-cheat internals."],
    ["Regen / Velocity / NoPush", "unavailable", "Cannot override server-authoritative health or knockback."],
    ["Nearby Players", "available", "Lists visible online players and approximate distance."]
  ],
  Movement: [
    ["Fly / Phase / ClickTP / NoFall", "unavailable", "Requires movement or damage overrides not exposed by the pack API."],
    ["Speed / Step / AirJump / WaterJump", "unavailable", "Cannot reliably override server-authoritative movement."],
    ["Sprint Status", "partial", "Status display only; no forced movement."],
    ["Coordinates / Direction / BPS", "available", "Read-only movement HUD."],
    ["Waypoints", "planned", "Saved coordinate markers are planned for a later update."]
  ],
  Visuals: [
    ["ESP through walls / Box ESP / Health ESP", "unavailable", "No arbitrary render or through-wall overlay API."],
    ["Item ESP / NameTags", "partial", "Only information exposed by supported entity APIs; no custom render overlay."],
    ["Fog / FOV / particles / custom skins", "unavailable", "Client renderer settings are not exposed to a behavior pack."],
    ["Armor / Durability / Effects HUD", "available", "Read-only player status HUD."]
  ],
  Player: [
    ["Auto Eat / Auto Potion", "unavailable", "No safe supported inventory-use automation in this pack."],
    ["Health / Hunger / Equipment", "available", "Read-only player information."],
    ["Inventory Manager", "partial", "Inventory summary only; no automatic rearrangement."]
  ],
  World: [
    ["Nuker", "unavailable", "No automated area block destruction."],
    ["Biome / Dimension / Time", "partial", "Availability depends on the world and API version."],
    ["World coordinates", "available", "Read-only coordinates."]
  ],
  Misc: [
    ["Auto Clicker", "unavailable", "No input automation API."],
    ["Display / HUD settings", "available", "Pack menu and actionbar display settings."],
    ["FPS / Ping", "unavailable", "Not exposed by the behavior-pack API."]
  ]
};
function capabilityStatus(status) {
  if (status === "available") return "§aAVAILABLE";
  if (status === "partial") return "§ePARTIAL";
  if (status === "planned") return "§bPLANNED";
  return "§cUNAVAILABLE";
}
function capabilityMenu(player, category) {
  const items = capabilityCatalogue[category] || [];
  const body = items.map(([name, status, detail]) =>
    capabilityStatus(status) + " §f" + name + "\n§7" + detail
  ).join("\n\n");
  new ActionFormData().title("§5WECIDE • " + category).body(body || "Нет модулей")
    .button("§7Назад").show(player).then(r => { if (!r.canceled) mainMenu(player); }).catch(() => {});
}
function mainMenu(player) {
  new ActionFormData().title("§5WECIDE • Modules")
    .body("§7Статус возможностей для Bedrock Script API")
    .button("Combat").button("Movement").button("Visuals")
    .button("Player").button("World").button("Misc").button("Назад к HUD")
    .show(player).then(r => {
      if (r.canceled) return;
      const categories = ["Combat", "Movement", "Visuals", "Player", "World", "Misc"];
      if (r.selection < categories.length) capabilityMenu(player, categories[r.selection]);
      else menu(player);
    }).catch(() => {});
}

function menu(player) {
  const s = readSettings(player);
  new ActionFormData().title("§5WECIDE").body("§7Bedrock utility HUD\n§8Открой меню компасом")
    .button((s.hud ? "§a● " : "§7○ ") + "HUD")
    .button("§dНастройки HUD")
    .button("§bЭкипировка и эффекты")
    .button("§eИгроки рядом")
    .button("§5Все модули и статусы")
    .button("§cСброс настроек")
    .show(player).then(r => {
      if (r.canceled) return;
      if (r.selection === 0) { s.hud = !s.hud; writeSettings(player, s); tell(player, "HUD " + (s.hud ? "включён" : "выключен")); }
      else if (r.selection === 1) settings(player);
      else if (r.selection === 2) info(player);
      else if (r.selection === 3) playersNearby(player);
      else if (r.selection === 4) mainMenu(player);
      else if (r.selection === 5) { writeSettings(player, { ...defaults }); tell(player, "Настройки сброшены"); }
    }).catch(() => {});
}
function settings(player) {
  const s = readSettings(player);
  new ModalFormData().title("WECIDE • HUD")
    .toggle("HUD", s.hud).toggle("Координаты", s.coordinates).toggle("Здоровье", s.health)
    .toggle("Голод", s.hunger).toggle("Броня", s.armor).toggle("Эффекты", s.effects)
    .toggle("Направление", s.direction).toggle("Измерение", s.dimension)
    .toggle("Скорость (BPS)", s.speed).toggle("Игроки рядом в меню", s.nearby)
    .show(player).then(r => {
      if (r.canceled || !r.formValues) return;
      const [hudOn, coordinates, hp, food, arm, eff, dir, dim, spd, near] = r.formValues;
      writeSettings(player, { hud: hudOn, coordinates, health: hp, hunger: food, armor: arm, effects: eff, direction: dir, dimension: dim, speed: spd, nearby: near });
      tell(player, "Настройки сохранены");
    }).catch(() => {});
}
function info(player) {
  const h = health(player), a = armor(player), e = effects(player);
  const lines = ["§dЭкипировка §f" + a.length + "/4"];
  a.forEach(x => lines.push("§7• " + x.name + (x.max ? " — " + x.remaining + "/" + x.max : "")));
  lines.push("§dЭффекты §f" + (e.length ? e.map(x => x.name + " " + x.amplifier + " (" + x.seconds + "с)").join(", ") : "нет"));
  if (h) lines.push("§dЗдоровье §f" + h.current + "/" + h.max);
  const food = hunger(player); if (food !== null) lines.push("§6Голод §f" + food + "/20");
  new ActionFormData().title("WECIDE • Player info").body(lines.join("\n")).button("Назад")
    .show(player).then(r => { if (!r.canceled) menu(player); }).catch(() => {});
}
function playersNearby(player) {
  const s = readSettings(player);
  if (!s.nearby) { tell(player, "Список игроков рядом отключён в настройках"); return; }
  const list = nearby(player);
  const body = list.length ? list.map(p => "§f" + p.name + " §7— " + p.distance + " блоков").join("\n") : "§7Игроков в радиусе 32 блоков не найдено";
  new ActionFormData().title("WECIDE • Nearby players").body(body).button("Назад")
    .show(player).then(r => { if (!r.canceled) menu(player); }).catch(() => {});
}
world.afterEvents.itemUse.subscribe(ev => {
  if (ev.itemStack?.typeId === "minecraft:compass" && ev.source?.typeId === "minecraft:player")
    system.run(() => menu(ev.source));
});
world.afterEvents.playerSpawn.subscribe(ev => {
  if (!ev.initialSpawn) return;
  system.runTimeout(() => tell(ev.player, "Загружен. Используй компас для меню WECIDE."), 30);
});
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    const s = readSettings(player);
    makeHud(player, s);
    const h = health(player);
    const wasLow = lowHealthNotice.get(player.id) || false;
    const isLow = !!h && h.current <= 5 && h.current > 0;
    if (isLow && !wasLow) tell(player, "Низкое здоровье: " + h.current + " HP");
    lowHealthNotice.set(player.id, isLow);
  }
}, 20);
