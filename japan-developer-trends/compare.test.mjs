import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from './compare.mjs';
test('keeps missing counts separate from zero and deduplicates articles and tags',()=>{
 const a={url:'https://qiita.com/demo/items/1',tags:['React','react','Ｒｅａｃｔ'],likesCount:0};
 const s=summarize([a,{...a,url:a.url+'?a=b'},{url:'https://qiita.com/demo/items/2',likesCount:8},{url:'https://qiita.com/demo/items/3'},null],'qiita');
 assert.deepEqual(s,{source:'qiita',articles:3,duplicates:1,invalid:1,withLikes:2,medianLikes:4,withLabels:1,labels:[['react',1]]});
});
test('reads Zenn fields and rejects another host',()=>{
 const s=summarize([{url:'https://zenn.dev/demo/articles/1',likedCount:7,topicNames:['Next.js']},{url:'https://zenn.dev.example.org/demo/articles/1'}],'zenn');
 assert.equal(s.invalid,1);assert.equal(s.medianLikes,7);assert.deepEqual(s.labels,[['next.js',1]]);
 assert.equal(summarize([],'zenn').medianLikes,null);
});
