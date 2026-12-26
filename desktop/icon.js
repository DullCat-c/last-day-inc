import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {pic} from '../src/art.js'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 const page=await b.newPage({viewport:{width:256,height:256}})
 await page.setContent('<style>body{margin:0}</style>'+pic('logo',256))
 const png=await page.screenshot({omitBackground:true})
 const head=Buffer.alloc(22)
 head[2]=1;head[4]=1;head[10]=1;head[12]=32;head.writeUInt32LE(png.length,14);head[18]=22
 writeFileSync('desktop/app.ico',Buffer.concat([head,png]))
}finally{await b.close()}
