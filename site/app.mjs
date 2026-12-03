import { SIZE, levels, trace, rotateMirror, nextHint } from './engine.mjs';

const $ = id => document.getElementById(id);
const ns = 'http://www.w3.org/2000/svg';
const make = (tag, attrs) => {
  const node = document.createElementNS(ns, tag);
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
};
const pad = n => String(n).padStart(2,'0');
let index = 0, board, history, turns, hint, complete = false;
const grid = $('grid'), svg = $('optics');
const actions = { lost:'Signal scattered', loop:'Signal looping', incomplete:'Receiver found. Relays missing.', clear:'Signal locked' };
const buttons = Array.from({length: SIZE*SIZE}, (_,i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.addEventListener('click', () => {
    if (complete || trace(levels[index],board).state === 'clear') return;
    const result = rotateMirror(board,i);
    if (result === board) return;
    history.push(board);
    board = result; turns++; hint = undefined;
    render();
  });
  grid.append(button);
  return button;
});

function reset(next = index, focus = false) {
  index = next; board = {...levels[index].initial}; history = []; turns = 0; hint = undefined; complete = false;
  render();
  if (focus) buttons.find(b => !b.disabled)?.focus();
}

function render() {
  const level = levels[index], result = trace(level,board), clear = result.state === 'clear';
  $('sector-number').textContent = 'SECTOR '+pad(index+1)+' / '+pad(levels.length);
  $('sector-title').textContent = level.name;
  $('moves').textContent = pad(turns);
  $('brief-title').textContent = complete ? 'Station online.' : clear ? 'Relay restored.' : 'Bring the station online.';
  $('brief-text').textContent = complete ? 'All four sectors are live. You can make another run and look for cleaner routes.' : level.description;
  $('signal').dataset.state = result.state;
  $('signal').textContent = (complete ? 'Campaign complete' : actions[result.state]) + ' · ' + result.lit.size + '/' + level.relays.length + ' relays' + (hint === undefined ? '' : ' · Hint: row '+(Math.floor(hint/SIZE)+1)+', column '+(hint%SIZE+1));
  $('progress').replaceChildren(...levels.map((_,i) => {
    const mark = document.createElement('span');
    mark.textContent = pad(i+1);
    mark.dataset.status = (i < index || (i === index && clear)) ? 'done' : i === index ? 'active' : 'queued';
    if (i === index) mark.setAttribute('aria-current','step');
    return mark;
  }));
  $('hint').disabled = clear; $('undo').disabled = !history.length || complete;
  $('advance').hidden = !clear;
  $('advance').firstChild.textContent = complete ? 'Play again ' : index===levels.length-1 ? 'Finish run ' : 'Next sector ';
  buttons.forEach((button,id) => {
    const face = board[id], relay = level.relays.includes(id);
    button.disabled = !face;
    button.className = 'tile'+(face ? ' adjustable' : '')+(relay ? ' checkpoint' : '')+(result.lit.has(id) ? ' charged' : '')+(id===hint ? ' hinted' : '');
    button.replaceChildren();
    if (face) {
      const stroke = document.createElement('span'); stroke.className = 'glass '+(face==='/'?'slash':'back'); button.append(stroke);
    }
    button.setAttribute('aria-label','Row '+(Math.floor(id/SIZE)+1)+', column '+(id%SIZE+1)+(face ? (relay?', relay mirror':', mirror')+(face==='/'?', slash':', backslash') : ', empty'));
  });
  svg.setAttribute('viewBox', '-.6 0 7.2 6');
  const line = make('polyline',{points:result.points.map(([r,c]) => [Math.max(-.36,Math.min(6.36,c+.5)),Math.max(.08,Math.min(5.92,r+.5))].join(',')).join(' '), class:'beam'});
  const emitter = make('circle',{cx:-.32,cy:level.start+.5,r:.145,class:'emitter'});
  const receiver = make('rect',{x:6.17,y:level.finish+.33,width:.31,height:.34,rx:.07,class:'receiver'+(clear?' live':'')});
  svg.replaceChildren(line,emitter,receiver);
}

$('undo').onclick = () => { if (history.length) { board = history.pop(); turns--; hint=undefined; render(); } };
$('restart').onclick = () => reset();
$('hint').onclick = () => { hint=nextHint(levels[index],board); render(); if(hint!==undefined) buttons[hint].focus(); };
$('advance').onclick = () => {
  if (complete) reset(0,true);
  else if (index < levels.length-1) reset(index+1,true);
  else { complete=true; render(); }
};
document.addEventListener('keydown', event => {
  const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-SIZE,ArrowDown:SIZE}[event.key];
  if (!delta || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const current = buttons.indexOf(document.activeElement);
  if (current < 0) { buttons.find(b=>!b.disabled)?.focus(); return; }
  for (let n=1;n<=buttons.length;n++) {
    const id = (current+delta*n+SIZE*SIZE*SIZE)%(SIZE*SIZE);
    if (!buttons[id].disabled && id!==current) { buttons[id].focus(); return; }
  }
  const list = buttons.filter(b=>!b.disabled);
  list[(list.indexOf(buttons[current])+(delta>0?1:list.length-1))%list.length]?.focus();
});
reset();
