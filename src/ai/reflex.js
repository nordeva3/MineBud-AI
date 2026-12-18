/** Survival reflex: LLM ka wait kiye bina turant react. */
export function reflexDecision({health,food,hostileDistance,falling}={}){
  if(falling) return {action:'mlg',reason:'gir raha hai'};
  if(hostileDistance!=null && hostileDistance<4) return {action:'defend',reason:'dushman bahut paas'};
  if(hostileDistance!=null && hostileDistance<8) return {action:'flee',reason:'creeper/dushman paas'};
  if(health!=null && health<=6) return {action:'eat',reason:'health kam'};
  if(food!=null && food<=6) return {action:'eat',reason:'bhookh'};
  return null;
}
