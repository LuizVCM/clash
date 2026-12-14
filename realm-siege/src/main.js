import {inspect} from './inspect.js';
import {profile,stats,awardXP} from './progression.js';
import './style.css';
import {createAudio} from './audio.js';
import { cards, levels, initialDeck } from './data.js';
import { Battle } from './engine.js';
import { createScene } from './scene.js';
import { getCardArt } from './cardArt.js';
import {normalizeStory,storyLevels,storyBonus,ending,storyArena} from './story.js';
import {renderArenas,renderStory,renderShop,cutscene,miniMap} from './storyUI.js';

const app = document.querySelector('#app');
let save = { level: 1, gold: 0, deck: initialDeck, stars: {} };

try {
  const saved = JSON.parse(localStorage.getItem('realm-siege-v1'));
  if (saved && Array.isArray(saved.deck) && saved.deck.length <= 8) save = saved;
} catch {}

normalizeStory(save);
save.audio={music:.8,effects:1,voice:.8,...save.audio};
let mode="classic",stopCut=null,musicTimer=null;
function stopMenuAudio(){clearInterval(musicTimer);musicTimer=null;stopCut?.();stopCut=null;}
const persist = () => localStorage.setItem('realm-siege-v1', JSON.stringify(save));

let battle = null;
let scene = null;
let selected = -1;
let frame = 0;
let prev = 0;
let paused = false;
let notice = '';
let audio=null,muted=false,lastBird=0;

const icons = {
  melee: '⚔',
  ranged: '➶',
  tank: '◆',
  splash: '✦',
  flying: '◇',
  building: '▣',
  spell: '☄',
  heal: '✚',
  swarm: '⁙',
  siege: '♜',
};

function cardMarkup(c, extra = '') {
  return `
    <button class="card ${extra}" data-card="${c.id}" style="--accent:#${c.color.toString(16).padStart(6, '0')}">
      <span class="cost">${c.cost}</span>
      <div class="art-wrap">
        <img class="art" src="${getCardArt(c)}" alt="Arte de ${c.name}" loading="lazy" />
        <span class="symbol">${icons[c.type]}</span>
      </div>
      <div class="card-body">
        <strong>${c.name}</strong>
        <small>${c.type === 'spell' || c.type === 'heal' ? `Área ${c.range}` : `PV ${c.hp}`} · ${c.damage} ATQ</small>
      </div>
    </button>`;
}

function menu(tab = 'home') {
  stopMenuAudio();
  cancelAnimationFrame(frame);
  audio?.dispose();audio=null;scene?.dispose();
  scene = null;
  battle = null;

  app.innerHTML = `
    <header>
      <div class="brand">REALM <b>SIEGE</b><small>THE OATH OF DAWN</small></div>
      <div class="wallet">◈ ${save.gold} ouro · Nível ${save.level}</div>
    </header>
    <nav>
      <button data-tab="home">Início</button>
      <button data-tab="story">História</button>
      <button data-tab="campaign">Arenas</button>
      <button data-tab="shop">Loja</button>
      <button data-tab="collection">Coleção / deck</button>
      <button data-tab="settings">Áudio</button><button data-tab="help">Como jogar</button>
    </nav>
    <main id="menu"></main>`;

  app.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => menu(b.dataset.tab)));
  const m = document.querySelector('#menu');

  if(tab==='home'){
    m.innerHTML=`<section class="home-hero"><div><small>REALM SIEGE · VOLUME I</small><h1>O juramento<br>da aurora.</h1><p>Uma coroa partida. Cinco reinos. Uma promessa que sobreviverá à guerra.</p><button class="primary" id="resume">Continuar história</button> <button id="classic">Explorar arenas</button></div><div class="home-art"><img src="${getCardArt(0)}" alt="Cael"></div></section><div class="home-tiles"><button data-home="story"><b>História</b><span>16 capítulos · 80 batalhas</span></button><button data-home="campaign"><b>Arenas</b><span>100 níveis clássicos</span></button><button data-home="shop"><b>Mercado</b><span>Cartas e habilidades</span></button><button data-home="collection"><b>Arsenal</b><span>128 cartas</span></button></div>`;
    m.querySelector('#resume').onclick=()=>playStory(save.storyLevel);m.querySelector('#classic').onclick=()=>menu('campaign');m.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>menu(b.dataset.home));
  }else if(tab==='campaign'){renderArenas(m,save,id=>start(id));
  }else if(tab==='story'){renderStory(m,save,playStory);
  }else if(tab==='shop'){renderShop(m,save,persist,()=>menu('shop'));
   } else if(tab==='settings'){
    m.innerHTML=`<h1>Configurações de áudio</h1><div class="audio-settings">${[['music','Música'],['effects','Efeitos sonoros'],['voice','Vozes']].map(([k,n])=>`<label>${n} <output id="vol-${k}">${Math.round(save.audio[k]*100)}%</output><input data-volume="${k}" type="range" min="0" max="100" value="${Math.round(save.audio[k]*100)}"></label>`).join('')}<button id="audio-test">Testar áudio</button></div>`;
    m.querySelectorAll('[data-volume]').forEach(b=>b.oninput=()=>{save.audio[b.dataset.volume]=+b.value/100;m.querySelector('#vol-'+b.dataset.volume).textContent=b.value+'%';audio?.setVolumes(save.audio);persist();});m.querySelector('#audio-test').onclick=()=>{audio?.dispose();audio=createAudio();audio.setVolumes(save.audio);audio.start();audio.music(0,0);audio.event({kind:'spell',card:10});audio.speak('O juramento da aurora.');};
  } else if (tab === 'collection') {
    m.innerHTML = `
      <h1>Seu arsenal</h1>
      <p>Selecione 8 cartas. Clique em uma carta do deck para remover e em uma carta desbloqueada para adicionar.</p>
      <div class="deck">${save.deck.map((id) => cardMarkup(cards[id], 'chosen')).join('')}</div>
      <p id="msg">${save.deck.length}/8 cartas · ${cards.filter((c) => (c.unlock <= Math.max(save.level,save.storyLevel) || save.owned.includes(c.id))).length}/128 desbloqueadas</p>
      <div class="collection">
        ${cards
          .map(
            (c) => `<div class="collection-item ${(c.unlock > Math.max(save.level,save.storyLevel) && !save.owned.includes(c.id)) ? 'locked' : ''}">
              ${cardMarkup(c, save.deck.includes(c.id) ? 'chosen' : '')}<button class="inspect-link" data-inspect="${c.id}">Inspecionar 3D</button>
              <small>${c.desc} · ${(c.unlock > Math.max(save.level,save.storyLevel) && !save.owned.includes(c.id)) ? `Nível ${c.unlock} (arenas ou história)` : 'Disponível'}</small>
            </div>`
          )
          .join('')}
      </div>`;

    m.querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>inspect(app,cards[+b.dataset.inspect],save,persist,()=>menu('collection')));
    m.querySelectorAll('[data-card]').forEach((b) => {
      b.onclick = () => {
        const id = +b.dataset.card;
        const c = cards[id];
        if ((c.unlock > Math.max(save.level,save.storyLevel) && !save.owned.includes(c.id))) return;
        if (save.deck.includes(id)) save.deck = save.deck.filter((x) => x !== id);
        else if (save.deck.length < 8) save.deck.push(id);
        else {
          document.querySelector('#msg').textContent = 'Remova uma carta antes de adicionar outra.';
          return;
        }
        persist();
        menu('collection');
      };
    });
  } else {
    m.innerHTML = `
      <h1>Manual de batalha</h1>
      <p>Escolha uma carta na mão (ou teclas 1–4) e clique no seu lado da arena, na parte inferior. Magias podem atingir qualquer lado. Elixir regenera até 10; cada carta tem um custo. Tropas terrestres atravessam pontes; dragões voam. Destrua a torre central para vencer imediatamente. Ao fim do tempo, ganha quem destruiu mais torres; empate leva à prorrogação e, depois, comparação de vida restante. A campanha desbloqueia cartas e arenas. Progresso salvo neste navegador.</p>
      <p>Esc pausa a batalha. O jogo é solo, sem compras com dinheiro real ou conexão multiplayer.</p>`;
  }
}

function playStory(id){if(id>save.storyLevel||!storyLevels[id-1])return;if(save.deck.length!==8){menu('collection');document.querySelector('#msg').textContent='Complete o deck com 8 cartas para jogar.';return;}stopMenuAudio();cancelAnimationFrame(frame);scene?.dispose();scene=null;battle=null;audio?.dispose();audio=createAudio();audio.setVolumes(save.audio);audio.setMuted(muted);audio.start();let t=0;musicTimer=setInterval(()=>audio?.music(storyLevels[id-1].biome,t+=4,true),4000);stopCut=cutscene(app,storyArena(storyLevels[id-1],save),save,persist,()=>start(id,'story'),()=>menu('story'),audio);}
function start(level,kind='classic') {
  stopMenuAudio();mode=kind;
  cancelAnimationFrame(frame);
  audio?.dispose();audio=null;scene?.dispose();
  scene = null;

  if (save.deck.length !== 8) {
    menu('collection');
    document.querySelector('#msg').textContent = 'Complete o deck com 8 cartas para jogar.';
    return;
  }

  const info=kind==='story'?storyArena(storyLevels[level-1],save):levels[level-1];const bonus=kind==='story'?storyBonus(save,info.chapter):{elixir:0,damage:1};battle = new Battle(level, save.deck,Math.random,{level:info,cardStats:Object.fromEntries(save.deck.map(id=>[id,stats(cards[id],profile(save,id))])),elixir:bonus.elixir+(save.abilities.includes('vigor')?1:0),ward:save.abilities.includes('ward'),damage:bonus.damage*(save.abilities.includes('fury')?1.1:1)});audio=createAudio();audio.setVolumes(save.audio);audio.setMuted(muted);audio.start();lastBird=0;
  selected = -1;
  paused = false;
  notice = 'Selecione uma carta e clique na arena.';

  app.innerHTML = `
    <div class="battle">
      <div class="hud">
        <button id="back">← Sair</button>
        <div><b>${battle.level.name}</b><span id="timer"></span></div>
        <div class="controls"><button id="sound">Som</button><button id="pause">Pausar</button></div>
      </div>
      <div id="arena"></div>${battle.level.boss?`<div class="boss-hud"><strong>${battle.level.boss.name}</strong><progress id="boss-hp" max="${battle.level.boss.hp}" value="${battle.level.boss.hp}"></progress></div>`:""}<div id="hazard" aria-live="polite"></div>
      <div class="overlay" id="overlay" hidden></div>
      <div class="bottom">
        <div id="notice"></div>
        <div class="energy"><span id="energy"></span><div class="track segments">${Array.from({length:10},(_,i)=>`<i data-segment="${i}"></i>`).join('')}</div></div>
        <div id="hand"></div>
      </div>
    </div>`;

  try { scene = createScene(document.querySelector('#arena'), (x, z) => {
    if (paused || battle.result || selected < 0) return;
    if (battle.deploy(0, battle.hand[selected], x, z, selected,true)) {
      selected = -1;
      notice = 'Tropa enviada!';
    } else {
      notice = 'Posição inválida ou elixir insuficiente.';
    }
    updateHand();
  });

  scene.setup(battle.level); } catch (err) { console.error(err); document.querySelector('#arena').innerHTML = `<div style="padding:24px;text-align:center">Não foi possível iniciar o WebGL. Habilite a aceleração gráfica do navegador e tente novamente.</div>`; document.querySelector('#back').onclick = () => menu(mode==='story'?'story':'campaign'); return; }
  document.querySelector('#back').onclick = () => menu(mode==='story'?'story':'campaign');
  document.querySelector('#pause').onclick = togglePause;
  document.querySelector('#sound').textContent=muted?'Sem som':'Som';
  document.querySelector('#sound').onclick=()=>{muted=!muted;audio?.setMuted(muted);document.querySelector('#sound').textContent=muted?'Sem som':'Som';};
  updateHand();
  prev = performance.now();
  frame = requestAnimationFrame(loop);
}

function togglePause() {
  if (!battle || battle.result) return;
  paused = !paused;
  document.querySelector('#pause').textContent = paused ? 'Continuar' : 'Pausar';
  notice = paused ? 'Batalha pausada.' : 'Batalha retomada.';
}

function updateHand() {
  scene?.selection(selected<0?null:battle.hand[selected],battle);
  const h = document.querySelector('#hand');
  h.innerHTML = battle.hand.map((id, i) => cardMarkup(cards[id], selected === i ? 'selected' : '')).join('');
  [...h.children].forEach((b, i) => {
    b.onclick = () => {
      selected = i;
      notice = `${cards[battle.hand[i]].name} selecionada`;
      updateHand();
    };
  });
}

function loop(now) {
  if (!battle) return;
  let dt = Math.min(0.15, (now - prev) / 1000);
  prev = now;

  if (!paused) {
    while (dt > 0) {
      const step = Math.min(0.025, dt);
      battle.tick(step);
      dt -= step;
    }
  }

  for(const e of battle.events.splice(0)){scene.event(e);audio?.event(e);}
  if(!paused&&battle.elapsed-lastBird>4){audio?.bird();audio?.music(battle.level.biome,battle.elapsed,false);lastBird=battle.elapsed;}
  const hazard=battle.hazard;const names={meteor:"Chuva de meteoros",mud:"Lama profunda",lightning:"Descarga elétrica",gust:"Rajada de vento"};document.querySelector("#hazard").textContent=hazard?`${names[hazard.kind]} · ${hazard.active?"ATIVO":Math.ceil(hazard.warning)+"s"}`:"";
  scene.selection(selected<0?null:battle.hand[selected],battle);scene.render(battle);const bossHp=document.querySelector("#boss-hp");if(bossHp)bossHp.value=Math.max(0,battle.towers.find(t=>t.boss).hp);

  const t = Math.max(0, Math.ceil(battle.time));
  document.querySelector('#timer').textContent = `${battle.overtime ? 'PRORROGAÇÃO · ' : ''}${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  document.querySelector('#notice').textContent = notice;
  document.querySelector('#energy').textContent = `Elixir ${battle.elixir[0].toFixed(1)} / 10`;
  document.querySelectorAll('[data-segment]').forEach((e,i)=>e.style.setProperty('--charge',Math.max(0,Math.min(1,battle.elixir[0]-i))*100+'%'));
  [...document.querySelector('#hand').children].forEach((b, i) => b.classList.toggle('unaffordable', cards[battle.hand[i]].cost > battle.elixir[0]));

  if (battle.result) {
    finish();
    return;
  }

  frame = requestAnimationFrame(loop);
}

function finish() {
  audio?.dispose();audio=null;
  const win = battle.result === 'win';
  const level = battle.level.id;
  const stars = win ? Math.max(1, battle.towers.filter((t) => t.team === 1 && t.hp <= 0).length) : 0;

  awardXP(save,save.deck,win);persist();
  if (win) {
    save.gold += battle.level.reward;
    if(mode==='story'){save.storyStars[level]=Math.max(save.storyStars[level]||0,stars);save.storyLevel=Math.min(80,Math.max(save.storyLevel,level+1));}else{save.stars[level] = Math.max(save.stars[level] || 0, stars);save.level = Math.min(100, Math.max(save.level, level + 1));}
    persist();
  }

  const o = document.querySelector('#overlay');
  o.hidden = false;
  o.innerHTML = `
    <div>
      <h1>${win ? 'Vitória!' : battle.result === 'draw' ? 'Empate' : 'Derrota'}</h1>
      <p>${win ? `${'★'.repeat(stars)} · +${battle.level.reward} ouro` : 'Reorganize seu deck e tente novamente.'}</p>
      <button class="primary" id="again">${win && level < (mode==='story'?80:100) ? 'Próximo nível' : 'Jogar novamente'}</button>
      ${win&&mode==='story'&&level===80?`<p>${ending(save)}</p>`:''}<button id="home">Voltar</button>
    </div>`;
  o.querySelector('#again').onclick = () => {const next=win?Math.min(mode==='story'?80:100,level+1):level;if(mode==='story')playStory(next);else start(next);};
  o.querySelector('#home').onclick = () => menu(mode==='story'?'story':'campaign');
}

window.addEventListener('keydown', (e) => {
  if (!battle) return;
  if (e.key === 'Escape') togglePause();
  if (['1', '2', '3', '4'].includes(e.key)) {
    selected = +e.key - 1;
    updateHand();
  }
});

menu();
