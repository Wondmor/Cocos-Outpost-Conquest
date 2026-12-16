// AI 辅助实现。用 Node 24 执行 node test.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const code=stripTypeScriptTypes(readFileSync('assets/Game.ts','utf8'),{mode:'transform'});
const {Game}=await import('data:text/javascript,'+encodeURIComponent(code));
for(const n of [0,-1,1.5,81,1,18,19,80]){
 const g=new Game(),[a,b,c]=g.posts;
 g.select(b);g.send();assert.ok(!g.unit);
 g.select(a);g.send();assert.ok(!g.unit);
 g.select(b);g.count=n;g.send();g.send();
 if(n<1||n>80||!Number.isInteger(n)){assert.equal(a.troops,80);continue}
 assert.equal(a.troops,80-n);
 g.tick(1);assert.equal(g.unit.phase,'行军');
 g.tick(3);assert.equal(g.unit.phase,'交战');
 assert.equal(new Game().posts[0].troops,80);
 g.tick(20);assert.ok(!g.unit);
 assert.equal(b.troops,Math.abs(18-n));
 assert.equal(b.camp,n>18?'我方':'中立');
 if(n===80){
 g.select(b);g.select(c);g.count=62;g.send();g.tick(4);g.tick(10);
 assert.match(g.message,/全境收复/);
 }
}
console.log('OK')

