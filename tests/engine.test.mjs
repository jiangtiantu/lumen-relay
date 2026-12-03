import test from 'node:test';
import assert from 'node:assert/strict';
import { levels, trace, rotateMirror, nextHint } from '../site/engine.mjs';

for (const level of levels) {
  test(level.name+' starts unsolved and finishes through observable hints', () => {
    let board = {...level.initial};
    assert.notEqual(trace(level,board).state,'clear');
    for (let i=0;i<level.route.length && trace(level,board).state!=='clear';i++) {
      const hint=nextHint(level,board);
      assert.notEqual(hint,undefined);
      const previous=board;
      board=rotateMirror(board,hint);
      assert.notEqual(board[hint],previous[hint]);
    }
    const result = trace(level,board);
    assert.equal(result.state,'clear');
    assert.equal(result.lit.size,level.relays.length);
    assert.deepEqual(result.points.at(-1),[level.finish,6]);
  });
}
test('receiver without all relays does not clear the sector',()=>{
  assert.equal(trace({start:2,finish:2,relays:[0]},{}).state,'incomplete');
});
test('an empty tile cannot create a mirror or mutate the board',()=>{
  const board = Object.freeze({9:'/'});
  assert.equal(rotateMirror(board,1),board);
  assert.equal(rotateMirror(board,9)[9],'\\');
  assert.equal(board[9],'/');
});
