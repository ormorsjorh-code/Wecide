import { world, system, EquipmentSlot } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const KEY = "wecide:settings";
const defaults = { hud: true, coordinates: true, health: true, hunger: true, armor: true, effects: true, direction: true, prefix: "§5WECIDE§r" };
function readSettings(player) {
  try { return { ...defaults, ...JSON.parse(player.getDynamicProperty(KEY) || "{}") }; }
  catch { return { ...defaults }; }
}
function writeSettings(player, settings) {
  player.setDynamicProperty(KEY, JSON.stringify(settings));
}
function tell(player, message) { player.sendMessage("§5[WECIDE]§r " + message); }
function getHealth(player) {
  const c = player.getComponent("minecraft:health");
  return c ? { current: Math.ceil(c.currentValue), max: Math.ceil(c.effectiveMax) } : null;
}
function getHunger(player) {
  const c = player.getComponent("minecraft:player.hunger");
  return c ? Math.ceil(c.currentValue) : null;
}
function getArmor(player) {
  const eq = player.getComponent("minecraft:equippable");
  if (!eq) return [];
  return [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet].map(slot => {
    const item = eq.getEquipment(slot);
    if (!item) return null;
    const durability = item.getComponent("minecraft:durability");
    return { name: item.typeId.replace("minecraft:", ""), damage: durability ? durability.damage : null, max: durability ? durability.maxDurability : null };
  }).filter(Boolean);
}
function getEffects(player) {
  try { return player.getEffects().map(e => ({ name: e.typeId.replace("minecraft:", ""), seconds: Math.ceil(e.duration / 20) })); }
  catch { return []; }
}
function direction(player) {
  const r = player.getRotation().y;
  const dirs = ["South", "West", "North", "East"];
  return dirs[(Math.round(((r % 360) + 360) % 360 / 90)) % 4];
}
function hud(player, s) {
  if (!s.hud) return;
  const p = player.location;
  const parts = [];
  if (s.coordinates) parts.push("§dXYZ §f" + Math.floor(p.x) + " " + Math.floor(p.y) + " " + Math.floor(p.z));
  if (s.direction) parts.push("§d" + direction(player));
  if (s.health) { const h = getHealth(player); if (h) parts.push("§c❤ " + h.current + "/" + h.max); }
  if (s.hunger) { const h = getHunger(player); if (h !== null) parts.push("§6Food " + h + "/20"); }
  if (s.armor) { const a = getArmor(player); if (a.length) parts.push("§bArmor " + a.length + "/4"); }
  if (s.effects) { const e = getEffects(player); if (e.length) parts.push("§5Effects " + e.length); }
  player.onScreenDisplay.setActionBar(parts.join(" §8| "));
}
function mainMenu(player) {
  const s = readSettings(player);
  new ActionFormData().title("§5WECIDE").body("§7Bedrock utility client\n§8Compass menu • local player settings")
    .button((s.hud ? "§a● " : "§7○ ") + "HUD")
    .button("§dНастройки HUD")
    .button("§bЭкипировка и эффекты")
    .button("§cСброс настроек")
    .show(player).then(r => {
      if (r.canceled) return;
      if (r.selection === 0) { s.hud = !s.hud; writeSettings(player, s); tell(player, "HUD " + (s.hud ? "включён" : "выключен")); }
      if (r.selection === 1) settingsMenu(player);
      if (r.selection === 2) infoMenu(player);
      if (r.selection === 3) { writeSettings(player, { ...defaults }); tell(player, "Настройки сброшены"); }
    }).catch(() => {});
}
function settingsMenu(player) {
  const s = readSettings(player);
  new ModalFormData().title("WECIDE • HUD settings")
    .toggle("HUD", s.hud).toggle("Координаты", s.coordinates).toggle("Здоровье", s.health)
    .toggle("Голод", s.hunger).toggle("Броня", s.armor).toggle("Эффекты", s.effects).toggle("Направление", s.direction)
    .show(player).then(r => {
      if (r.canceled || !r.formValues) return;
      const [hudOn, coordinates, health, hunger, armor, effects, dir] = r.formValues;
      writeSettings(player, { ...s, hud: hudOn, coordinates, health, hunger, armor, effects, direction: dir });
      tell(player, "Параметры HUD сохранены");
    }).catch(() => {});
}
function infoMenu(player) {
  const h = getHealth(player), armor = getArmor(player), effects = getEffects(player);
  const lines = ["§dЭкипировка: §f" + armor.length + "/4"];
  armor.forEach(a => lines.push("§7• " + a.name + (a.max ? " — " + (a.max - a.damage) + "/" + a.max : "")));
  lines.push("§dЭффекты: §f" + (effects.length ? effects.map(e => e.name + " " + e.seconds + "s").join(", ") : "нет"));
  if (h) lines.push("§dЗдоровье: §f" + h.current + "/" + h.max);
  new ActionFormData().title("WECIDE • Player info").body(lines.join("\n")).button("Назад").show(player).then(r => { if (!r.canceled) mainMenu(player); }).catch(() => {});
}
world.afterEvents.itemUse.subscribe(ev => {
  if (ev.itemStack.typeId === "minecraft:compass") system.run(() => mainMenu(ev.source));
});
world.afterEvents.playerSpawn.subscribe(ev => {
  if (!ev.initialSpawn) return;
  system.runTimeout(() => tell(ev.player, "Загружен. Компас — меню WECIDE."), 30);
});
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    const s = readSettings(player);
    hud(player, s);
    const h = getHealth(player);
    if (h && h.current <= 5 && h.current > 0) tell(player, "Низкое здоровье: " + h.current + " HP");
    const food = getHunger(player);
    if (food !== null && food <= 5) { /* HUD reports hunger; avoid repeated chat spam. */ }
  }
}, 20);
