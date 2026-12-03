export const SIZE = 6;

const sectors = [
  ['First Light', 'A single bend can change everything. Find the two mirrors that lift the beam to the receiver.', 3, 1, [[3,3],[1,3]], [0], [[2,1],[4,4],[5,2]]],
  ['Glass Garden', 'Amber relays only count when the beam touches them. A straight shot to the receiver is not enough.', 1, 2, [[1,1],[4,1],[4,4],[2,4]], [1,2], [[0,2],[1,4],[3,2],[5,4]]],
  ['Backscatter', 'The receiver is east, but the signal will need to travel west before it can get there.', 3, 0, [[3,4],[1,4],[1,1],[0,1]], [0,2,3], [[1,0],[2,2],[3,5],[5,3]]],
  ['Night Shift', 'The last sector doubles back across the grid. Keep the beam alive through all four relays.', 5, 5, [[5,1],[2,1],[2,5],[4,5],[4,3],[5,3]], [0,1,3,4], [[0,3],[1,5],[3,4],[4,0],[0,0]]],
];

const directions = [[0,1],[1,0],[0,-1],[-1,0]];
const reflections = { '/': [3,2,1,0], '\\': [1,0,3,2] };
const direction = (from, to) => directions.findIndex(([r,c]) => r === Math.sign(to[0]-from[0]) && c === Math.sign(to[1]-from[1]));
const flip = face => face === '/' ? '\\' : '/';
export const cell = (r,c) => r*SIZE + c;

export const levels = sectors.map(([name, description, start, finish, turns, checkpoints, decoys], index) => {
  const route = [[start,-1], ...turns, [finish,SIZE]];
  const solution = Object.fromEntries(turns.map(([r,c], i) => {
    const incoming = direction(route[i], route[i+1]);
    const outgoing = direction(route[i+1], route[i+2]);
    return [cell(r,c), reflections['/'][incoming] === outgoing ? '/' : '\\'];
  }));
  const initial = Object.fromEntries(Object.entries(solution).map(([key,face], i) => [key, (i+index)%4 === 3 ? face : flip(face)]));
  decoys.forEach(([r,c], i) => { initial[cell(r,c)] = (i+index)%2 ? '/' : '\\'; });
  return { name, description, start, finish, solution, initial, route: turns.map(([r,c])=>cell(r,c)), relays: checkpoints.map(i=>cell(...turns[i])) };
});

export function trace(level, mirrors) {
  let r = level.start, c = -1, d = 0;
  const points = [[r,c]], lit = new Set(), seen = new Set();
  while (true) {
    const [dr,dc] = directions[d]; r += dr; c += dc; points.push([r,c]);
    if (r<0 || r>=SIZE || c<0 || c>=SIZE) {
      const atReceiver = c===SIZE && r===level.finish;
      return { points, lit, state: atReceiver ? (lit.size===level.relays.length ? 'clear' : 'incomplete') : 'lost' };
    }
    const marker = (cell(r,c)*4)+d;
    if (seen.has(marker)) return { points, lit, state: 'loop' };
    seen.add(marker);
    const id = cell(r,c);
    if (level.relays.includes(id)) lit.add(id);
    if (mirrors[id]) d = reflections[mirrors[id]][d];
  }
}

export function rotateMirror(mirrors, id) {
  if (!Object.hasOwn(mirrors,id)) return mirrors;
  return { ...mirrors, [id]: flip(mirrors[id]) };
}

export function nextHint(level, mirrors) {
  return level.route.find(id => mirrors[id] !== level.solution[id]);
}
