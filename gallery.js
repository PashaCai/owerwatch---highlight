const heroes = [
  ['dva','D.Va','Self-','Destruct','Activating self destruct sequence!'],
  ['Orisa','Orisa','Terra','Surge','Meet your fate!'],
  ['anran','Anran','Vermillion','Ascent','Flaming feathers scorch the sky!'],
  ['SHION','Shion','Satsuriku','Spree','これがあたしの成れの果てだ!'],
  ['illrai','Illari','Captive','Sun','Face the sunrise!']
];
const el = id => document.getElementById(id);
const nav = document.querySelector('nav');
const preference = matchMedia('(prefers-reduced-motion:reduce)');
let motion = !preference.matches;
let selected = 0;
let galleryPhase = 'browse';
let burstAt = -5000;

heroes.forEach((hero,i)=>{
  const button=document.createElement('button');
  button.innerHTML='<span class="label">'+hero[1]+'</span>'+String(i+1).padStart(2,'0');
  button.setAttribute('aria-label',hero[1]);
  button.onclick=()=>showHero(i);
  nav.append(button);
});
function animate(node,cls){
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}
function showHero(i){
  if(galleryPhase !== 'browse') document.dispatchEvent(new Event('beforeherochange'));
  selected=(i+heroes.length)%heroes.length;
  const [id,name,first,second,quote]=heroes[selected];
  el('stage').dataset.hero = id;
  el('glyph').src=art[id];
  el('core').setAttribute('aria-label','Play '+name+' ultimate');
  el('hero').textContent=name;
  el('first').textContent=first;
  el('second').textContent=second;
  el('quote').textContent=quote;
  el('quote').lang=id==='SHION'?'ja':'en';
  [...nav.children].forEach((b,n)=>{b.classList.toggle('active',selected===n);b.setAttribute('aria-current',selected===n?'true':'false')});
  animate(document.querySelector('.caption'),'entry');
  animate(document.querySelector('aside'),'entry');
  // Preserve the original ring pulse when changing heroes.
  activate();
  document.dispatchEvent(new Event('fieldchange'));
}
function activate(){burstAt=performance.now();animate(el('core'),'burst');el('core').dispatchEvent(new Event('ultimateactivate'))}
function setMotion(on){motion=on;el('motion').textContent=on?'Motion on':'Motion off';el('motion').setAttribute('aria-pressed',String(on));el('stage').classList.toggle('still',!on);document.dispatchEvent(new Event('fieldchange'))}
el('motion').onclick=()=>setMotion(!motion);
preference.onchange=()=>setMotion(!preference.matches);
addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(e.key)){
    e.preventDefault();showHero(selected+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1))
  }
});
// Treat a wheel gesture and its trailing trackpad inertia as one panel change.
let lastWheelAt = -Infinity;
let wheelDistance = 0;
let wheelHandled = false;
addEventListener('wheel', event => {
  if (event.ctrlKey || !event.deltaY) return;
  const now = performance.now();
  if (now - lastWheelAt > 180 || Math.sign(event.deltaY) !== Math.sign(wheelDistance)) {
    wheelDistance = 0;
    wheelHandled = false;
  }
  lastWheelAt = now;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
  wheelDistance += event.deltaY * unit;
  if (!wheelHandled && Math.abs(wheelDistance) >= 8) {
    wheelHandled = true;
    showHero(selected + Math.sign(wheelDistance));
  }
}, {passive:true});
let start=null;
addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
addEventListener('touchend',e=>{if(!start)return;const p=e.changedTouches[0],dx=start[0]-p.clientX,dy=start[1]-p.clientY;start=null;const distance=Math.abs(dx)>Math.abs(dy)?dx:dy;if(Math.abs(distance)>45)showHero(selected+Math.sign(distance))},{passive:true});
setMotion(motion);showHero(0);
