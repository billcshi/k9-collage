const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME});
try{
for(const large of [false,true]) for(const offline of [false,true]){
const ctx=await browser.newContext({acceptDownloads:true,viewport:offline?{width:390,height:844}:{width:1280,height:920}}),page=await ctx.newPage(),url=process.env.SITE_URL||require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href,requests=[],errors=[];
page.setDefaultTimeout(10000);
ctx.on('request',r=>{if(!/^(data|blob):/.test(r.url()))requests.push(r.method()+' '+r.url())});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,175))});
page.on('websocket',()=>errors.push('socket'));
await ctx.route('**/*',r=>r.request().url()===url&&r.request().method()==='GET'&&!requests.slice(1).length?r.continue():r.abort());
const res=await page.goto(url);assert.equal(await res.text(),fs.readFileSync('docs/index.html','utf8'));
if(offline)await ctx.setOffline(true);
const png=Buffer.from(await page.evaluate(()=>{let c=document.createElement('canvas');c.width=c.height=100;c.getContext('2d').fillRect(0,0,99,90);return c.toDataURL().split(',')[1]}),'base64');
await page.setInputFiles('#fileMulti',Array.from({length:9},(_,i)=>({name:'local'+i+'.png',mimeType:'image/png',buffer:png})));
await page.waitForFunction(()=>document.querySelector('#photoCount').textContent==='9'&&!document.querySelector('#exportBtn').disabled);
const width=()=>page.locator('.slot').first().evaluate(b=>parseFloat(b.style.width));
const original=await width();
assert.ok(original>29);
const details=page.locator('#showDetails');
assert.equal(await details.isChecked(),false);
assert.equal(await page.locator('.note-control').isVisible(),false);
await details.check();
assert.ok(await width()<original/1.6);
assert.equal(await page.locator('.note-control').isVisible(),true);
await details.uncheck();
assert.equal(await width(),original);
if(!large)await details.check();
assert.equal(await page.locator('#photoCount').textContent(),'9');
await page.fill('#handleInput','Audit_123');
await page.locator('#rotateRight').click();await page.locator('#zoomRange').press('ArrowRight');
await page.locator('#scaleOpt1').click();
const [dl]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.click('#exportBtn')]);
assert.equal(dl.suggestedFilename().includes('_large_'),large);
const data=fs.readFileSync(await dl.path());assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
page.on('dialog',d=>d.accept());await page.click('#clearBtn');await page.waitForFunction(()=>document.querySelector('#photoCount').textContent==='0');
const storage=await ctx.storageState({indexedDB:true});console.log({large,offline,requests,errors,bytes:data.length,storage});
assert.deepEqual(requests,['GET '+url]);assert.deepEqual(errors,[]);assert.deepEqual(storage,{cookies:[],origins:[]});assert.equal(await page.evaluate(()=>sessionStorage.length),0);
await ctx.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
