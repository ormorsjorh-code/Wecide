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
function menu(player) {
  const s = readSettings(player);
  new ActionFormData().title("§5WECIDE").body("§7Bedrock utility HUD\n§8Открой меню компасом")
    .button((s.hud ? "§a● " : "§7○ ") + "HUD")
    .button("§dНастройки HUD")
    .button("§bЭкипировка и эффекты")
    .button("§eИгроки рядом")
    .button("§cСброс настроек")
    .show(player).then(r => {
      if (r.canceled) return;
      if (r.selection === 0) { s.hud = !s.hud; writeSettings(player, s); tell(player, "HUD " + (s.hud ? "включён" : "выключен")); }
      else if (r.selection === 1) settings(player);
      else if (r.selection === 2) info(player);
      else if (r.selection === 3) playersNearby(player);
      else if (r.selection === 4) { writeSettings(player, { ...defaults }); tell(player, "Настройки сброшены"); }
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
