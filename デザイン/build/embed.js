// 図版/svg/*.svg を小さくまとめ、色の目印を {A}{B} に置きかえて build/art.json に書き出す
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'図版','svg');
const out={};
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.svg')).sort()){
  let s=fs.readFileSync(path.join(dir,f),'utf8');
  s=s.replace(/<\?xml[^>]*\?>/,'').replace(/<!--[\s\S]*?-->/g,'').replace(/\s(id|data-name|version)="[^"]*"/g,'')
     .replace(/"(lime|#0f0|#00ff00)"/gi,'"{A}"').replace(/"(fuchsia|magenta|#f0f|#ff00ff)"/gi,'"{B}"').replace(/"(aqua|cyan|#0ff|#00ffff)"/gi,'"{C}"')
     .replace(/>\s+</g,'><').replace(/\s+/g,' ').trim();
  if(/"(#[0-9a-f]{3,6}|[a-z]+)"/i.test(s.replace(/"(none|round|\{A\}|\{B\}|\{C\}|http[^"]*)"/g,'').replace(/(viewBox|d|points|xmlns|cx|cy|r|rx|ry|x|y|x1|x2|y1|y2|width|height|stroke-width|transform)="[^"]*"/g,'')))console.log('要確認の色:',f);
  if(/^(brush|wave|scene_.*)\.svg$/.test(f))s=s.replace('<svg ','<svg preserveAspectRatio="none" ');   // 幅に合わせて伸ばす図
  out[f.replace('.svg','')]=s;
}
fs.writeFileSync(path.join(__dirname,'art.json'),JSON.stringify(out));
console.log(Object.keys(out).map(k=>k+':'+out[k].length).join(' '));
