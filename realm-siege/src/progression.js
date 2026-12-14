export const slots={armor:'Armadura',gloves:'Luvas',weapon:'Arma',boots:'Botas',helmet:'Capacete',magic:'Magia'};
export const hairColors=['#38251d','#e4c175','#171b23','#a84c32','#dddde5'];
export function profile(save,id){save.profiles??={};const p=save.profiles[id]??={xp:0,gear:{},training:0,hair:0,face:0};p.appearance??={};return p;}
export function rank(p){return Math.min(30,1+Math.floor(Math.sqrt(p.xp/100)));}
export function nextXP(p){return rank(p)===30?0:Math.max(0,100*rank(p)**2-p.xp);}
export function stats(c,p){const l=rank(p)-1,g=p.gear;return {...c,appearance:{hair:p.hair,face:p.face,...p.appearance},hp:Math.round(c.hp*(1+l*.012+((g.armor||0)+(g.helmet||0))*.025+p.training*.015)),damage:Math.round(c.damage*(1+l*.012+((g.weapon||0)+(g.magic||0)+(g.gloves||0))*.022+p.training*.015)),speed:c.speed*(1+(g.boots||0)*.04),interval:c.interval/(1+(g.gloves||0)*.025)};}
export function upgrade(save,id,key){const p=profile(save,id);if(key!=='training'&&!(key in slots))return false;const n=key==='training'?p.training:p.gear[key]||0,price=100*(n+1);if(n>=5||save.gold<price)return false;save.gold-=price;if(key==='training')p.training++;else p.gear[key]=n+1;return true;}
export function awardXP(save,ids,win){for(const id of new Set(ids))profile(save,id).xp+=win?100:25;}
