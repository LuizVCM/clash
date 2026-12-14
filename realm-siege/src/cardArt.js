export function getCardArt(card){return `${import.meta.env.BASE_URL}art/${typeof card==='number'?card:card.id}.webp`;}
