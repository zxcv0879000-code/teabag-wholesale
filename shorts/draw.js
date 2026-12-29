// 네 컷 그림 만들기: node draw.js ep01-hobakpat
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const {DEFS}=require('./parts');
const ep=path.resolve(__dirname,process.argv[2]||'ep01-hobakpat'),cuts=require(ep+'/scenes.js');
const jua=path.dirname(require.resolve('@fontsource/jua/index.css'));
const css=fs.readFileSync(jua+'/index.css','utf8').replace(/url\(\.\//g,`url(${pathToFileURL(jua)}/`);
const svg=c=>`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" font-family="Jua">${DEFS}${c}</svg>`;
(async()=>{
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
  const tmp=ep+'/_tmp.html';
  fs.mkdirSync(ep+'/cuts',{recursive:true});
  fs.writeFileSync(tmp,`<meta charset=utf-8><style>${css}body{margin:0}svg{display:block}</style>${cuts.map(svg).join('')}`);
  await p.goto(pathToFileURL(tmp).href);await p.evaluate(()=>document.fonts.ready);
  const s=await p.$$('svg');
  for(let i=0;i<s.length;i++)await s[i].screenshot({path:`${ep}/cuts/cut${i+1}.png`});
  await b.close();fs.unlinkSync(tmp);console.log('그림',s.length,'장');
})();
