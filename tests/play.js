import {fresh} from './legacy.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const browser=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
let page
try{
 page=await browser.newPage({viewport:{width:1440,height:900}})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',c=>{if(c.type()==='error')errors.push(c.text())})
 const url=pathToFileURL(process.argv[2]||'game.html').href
 const go=async k=>page.locator('[data-go="'+k+'"]:visible').first().click()
 const click=async s=>page.locator('#inner button').filter({hasText:s}).first().click()
 const close=()=>go('close')
 const snap=async name=>{await page.waitForTimeout(290);await page.screenshot({path:name+'.png'})}
 const saved=async()=>page.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')))
 await page.addInitScript(s=>{const key='doomed-company-v1:1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({s,stamp:Date.now(),layout:{}}))},fresh())
 await page.goto(url)
 await page.waitForSelector('canvas')
 await snap('start')
 await go('pause')
 assert.equal((await saved()).paused,true)
 await go('events')
 await snap('events')
 await click('正式聘为');await close();assert.equal((await saved()).s.adopted,true)
 await go('hire');await snap('hire')
 await click('照给');await click('高薪');await close()
 assert.equal((await saved()).s.team.length,8)
 await go('staff');await click('档案');await snap('staff')
 await click('培训 ¥');await click('调至');await click('看工位')
 await go('reset')
 assert.equal((await saved()).s.stats.training,1)
 await go('office');await click('搬入 ¥18,000');await click('添置家具')
 await click('¥1,200')
 assert.ok(await page.isVisible('#placing'))
 for(let [x,y] of [[705,651],[657,588],[494,589]]){
  await page.mouse.move(x,y);await page.mouse.click(x,y)
  if(!await page.isVisible('#placing'))break
 }
 if(await page.isVisible('#placing'))await go('autoPlace')
 assert.ok(!await page.isVisible('#placing'))
 assert.equal(Object.keys((await saved()).layout).length,1)
 assert.equal((await saved()).s.theme,1)
 await go('hire');await click('照给');await close()
 assert.equal((await saved()).s.team.length,9)
 if(!(await page.innerText('#floor')).includes('2F'))await go('next');await snap('floor')
 assert.match(await page.innerText('#floor'),/2F/)
 await go('prev')
 await go('projects');await click('自研产品');await click('研发 ¥');await close()
 await go('invest');await click('投资 ¥');await close()
 await go('rules');await click('开启');await click('员工福利');await click('开启');await snap('perks');await close()
 await go('boss');await page.fill('.p-name','下班万岁');await click('改名');await page.locator('.p-grid button').first().click()
 await click('兑现 ¥');await close()
 await go('finance');await click('自动托管');await click('开启');await close()
 await go('logs');await click('没拉老板');assert.ok(await page.locator('.p-chat').count()>3);await snap('chat');await close();await go('awards');await close()
 await go('patrol');await go('speed5')
 await page.waitForTimeout(2100)
 await go('pause');assert.ok((await saved()).s.elapsed>6)
 const a=(await saved()).s
 assert.equal(a.company,'下班万岁')
 assert.equal(a.stats.kept,1)
 assert.equal(a.rules.length,1);assert.equal(a.funds.length,1);assert.equal(a.perks.length,1)
 await go('settings');await go('switch2');await page.fill('#bossInput','阿宝');await page.fill('#companyInput','测试二号');await page.click('#signUp');await go('settings');await go('switch1')
 assert.equal((await saved()).s.company,'下班万岁')
 await page.reload();assert.equal((await saved()).s.elapsed,a.elapsed)
 // Simulate closing the game with a 12-minute break, then verify a real reload.
 await page.addInitScript(()=>{const k='doomed-company-v1:1',s=JSON.parse(localStorage.getItem(k));s.stamp-=720000;s.paused=false;localStorage.setItem(k,JSON.stringify(s))})
 await page.reload()
 await page.waitForSelector('#caption:visible',{timeout:2500});await snap('report')
 assert.ok((await saved()).s.day>=7)
 await close();await snap('after')
 assert.deepEqual(errors,[])
 console.log('Browser workflow passed',JSON.stringify({day:(await saved()).s.day,points:(await saved()).s.stats}))
} catch(e){
 console.error(e);await page.screenshot({path:'failed.png'});console.log((await page.locator('body').innerText()).slice(0,650));process.exitCode=1
} finally {await browser.close()}
