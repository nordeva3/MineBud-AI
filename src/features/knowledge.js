/** Offline Minecraft knowledge base (1.21.1) — invent nahi karta. */
export const RECIPES = {
  crafting_table:'4 planks (2x2)', wooden_pickaxe:'3 planks + 2 sticks', stone_pickaxe:'3 cobblestone + 2 sticks',
  iron_pickaxe:'3 iron ingot + 2 sticks', diamond_pickaxe:'3 diamond + 2 sticks', furnace:'8 cobblestone ring',
  chest:'8 planks ring', torch:'1 coal/charcoal + 1 stick = 4 torch', bed:'3 wool + 3 planks',
  shield:'6 planks + 1 iron ingot', bucket:'3 iron ingot V shape', bow:'3 sticks + 3 string',
  arrow:'flint + stick + feather = 4 arrow', enchanting_table:'4 obsidian + 2 diamond + 1 book',
};
export function recipeLine(item) {
  const key = String(item).toLowerCase().replace(/\s+/g, '_');
  return RECIPES[key] ? `${key.replaceAll('_',' ')} recipe dost: ${RECIPES[key]}.` : `Is item ki recipe mere offline knowledge me nahi hai dost, galat nahi bataunga.`;
}
export const PERSONALITIES = {
  dost:'Friendly companion', serious:'Serious survival assistant', quiet:'Quiet helper',
  explorer:'Explorer', builder:'Builder',
};
