/** Normal player jaisa idle behaviour: khade-khade statue nahi banega. */
export function humanIdleAction(random=Math.random){
  const r=random();
  if(r<0.25)return'look_owner'; if(r<0.4)return'look_around'; if(r<0.55)return'wander';
  if(r<0.65)return'jump'; if(r<0.75)return'sneak'; if(r<0.85)return'swing'; return'stay';
}
export const IDLE_CHAT=['Dost, aaj mining chalein ya ghar banayein?','Waah, jagah mast hai yaha.','Main ready hoon, bas bolo kya karna hai.','Khana hai to de do dost, bhookh lagi hai.'];
