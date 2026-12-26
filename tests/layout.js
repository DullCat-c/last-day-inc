import {fresh} from './legacy.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const browser=await chromium.launch({executablePath:process.env.BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const ctx=await browser.newContext(),page=await ctx.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const url=pathToFileURL(process.argv[2]||'game.html').href
 await page.addInitScript(s=>{const key='doomed-company-v1:1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({s,stamp:Date.now(),layout:{}}))},fresh())
 await page.goto(url)

 await page.locator('[data-go=speed5]').click();await page.waitForTimeout(2380)
 await page.locator('[data-go=pause]').click()
 for(const [width,height] of [[1920,1080],[1366,768],[1024,640],[960,540],[390,844],[1440,900]]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(250)
  const covered=await page.evaluate(()=>Array.from(document.querySelectorAll('body>section button,nav button,button.patrol,.right button')).filter(b=>{
    const {x,y,width:w,height:h}=b.getBoundingClientRect()
    return w&&h&&document.elementFromPoint(x+w/2,y+h/2)?.closest('button')!==b
  }).map(b=>b.dataset.go))
  console.log(width,covered)
  assert.deepEqual(covered,[])
  await page.screenshot({path:'layout-'+width+'.png'})
 }
 const click=async sel=>page.locator(sel).first().click()
 const q=async s=>page.locator('#inner button').filter({hasText:s}).first().click()
 const go=async k=>click('[data-go="'+k+'"]')
 // Select an occupied workstation even when the morning assignments differ.
 for(const [x,y] of [[607,350],[511,410],[414,376],[700,393],[794,439],[505,325]]){
  await page.mouse.move(x,y)
  if(await page.locator('#hint').isVisible()&&!/^老板|^橘总/.test(await page.textContent('#hint'))){
   await page.mouse.click(x,y)
   break
  }
 }
 assert.match(await page.textContent('#caption'),/员工档案/)
 await go('close')
 await go('staff');await q('档案');await q('辞退');await q('取消');await go('back')
 assert.match(await page.textContent('#caption'),/花名册/)
 await go('close')
 await go('patrol');await go('speed5')
 await page.waitForTimeout(1000)
 assert.ok((await page.evaluate(()=>document.getElementById('time').textContent))!=='09:00')
 const page2=await ctx.newPage()
 await page2.goto(url)
 await page2.locator('nav [data-go=boss]').click()
 await page2.locator('.p-name').fill('两窗测试')
 await page2.locator('#inner button').filter({hasText:'改名'}).first().click()
 await page.bringToFront()
 await page.waitForSelector('dialog[open]')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('doomed-company-v1:1')).s.company),'两窗测试')
 assert.deepEqual(errors,[])
 console.log('Character picking, navigation and two-window save protections passed')
}finally{await browser.close()}
