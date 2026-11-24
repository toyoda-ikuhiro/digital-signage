// デジタルサイネージの飾りとアイコンを Illustrator で描く
// ・図版/svg/*.svg …… サイネージ(HTML)に埋め込む元データ。色は目印の2色（緑=主役の色、赤紫=さし色）で描き、表示のときにテーマの色へ置きかえる
// ・図版/*.ai …… 青テーマの色で保存したもの（InDesign の画面デザインに配置する）
#target illustrator
var ROOT = File($.fileName).parent.fsName;
var OUT = ROOT + "/図版";
var svgDir = Folder(OUT + "/svg"); if (!svgDir.exists) svgDir.create();
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

function rgb(r, g, b){ var c = new RGBColor(); c.red = r; c.green = g; c.blue = b; return c; }
function hex(h){ return rgb(parseInt(h.substr(1,2),16), parseInt(h.substr(3,2),16), parseInt(h.substr(5,2),16)); }
var mkA = rgb(0, 255, 0);      // 目印A：主役の色になる
var mkB = rgb(255, 0, 255);    // 目印B：さし色になる
var mkC = rgb(0, 255, 255);    // 目印C：背景イラストのいちばん淡い色になる
var cWhite = rgb(255, 255, 255);
var cPaleA = hex("#cfdcf6"), cPaleB = hex("#ffe6a6"), cPaleC = hex("#e3eafc");
var cMain = hex("#2b59c3"), cSub = hex("#ffb400");

var doc = null, docH = 0, logs = [];
function begin(w, h){ doc = app.documents.add(DocumentColorSpace.RGB, w, h); doc.rulerOrigin = [0,0]; doc.artboards[0].artboardRect = [0, h, w, 0]; docH = h; }
function paint(p, c){ p.stroked = false; p.filled = true; p.fillColor = c; return p; }
function rect(x, y, w, h, c, r){
  var p;
  if (r) p = doc.pathItems.roundedRectangle(docH - y, x, w, h, r, r); else p = doc.pathItems.rectangle(docH - y, x, w, h);
  return paint(p, c);
}
function circle(cx, cy, r, c){ return paint(doc.pathItems.ellipse(docH - (cy - r), cx - r, r*2, r*2), c); }
function poly(pts, c){ var a = []; for (var i=0;i<pts.length;i++) a.push([pts[i][0], docH - pts[i][1]]); var p = doc.pathItems.add(); p.setEntirePath(a); p.closed = true; return paint(p, c); }
function line(pts, c, w){
  var a = []; for (var i=0;i<pts.length;i++) a.push([pts[i][0], docH - pts[i][1]]);
  var p = doc.pathItems.add(); p.setEntirePath(a); p.closed = false; p.filled = false; p.stroked = true; p.strokeColor = c; p.strokeWidth = w;
  p.strokeCap = StrokeCap.ROUNDENDCAP; p.strokeJoin = StrokeJoin.ROUNDENDJOIN; return p;
}
function smooth(pts, c){   // なめらかな閉じた形
  var n = pts.length, p = doc.pathItems.add();
  for (var i=0;i<n;i++){
    var a = pts[i], b = pts[(i+n-1)%n], d = pts[(i+1)%n];
    var tx = (d[0]-b[0])/6, ty = (d[1]-b[1])/6;
    var pp = p.pathPoints.add();
    pp.anchor = [a[0], docH - a[1]];
    pp.leftDirection = [a[0]-tx, docH - (a[1]-ty)];
    pp.rightDirection = [a[0]+tx, docH - (a[1]+ty)];
    pp.pointType = PointType.SMOOTH;
  }
  p.closed = true; return paint(p, c);
}
function blob(cx, cy, r, f, c){ var pts = []; for (var i=0;i<f.length;i++){ var t = Math.PI*2*i/f.length; pts.push([cx + Math.cos(t)*r*f[i], cy + Math.sin(t)*r*f[i]]); } return smooth(pts, c); }
function star(cx, cy, ro, ri, n, c, rot){ var pts = []; for (var i=0;i<n*2;i++){ var rr = ri; if (i%2 == 0) rr = ro; var t = Math.PI*i/n - Math.PI/2 + (rot||0); pts.push([cx + Math.cos(t)*rr, cy + Math.sin(t)*rr]); } return poly(pts, c); }
function same(c, m){ return c && c.typename == "RGBColor" && Math.abs(c.red-m.red) < 2 && Math.abs(c.green-m.green) < 2 && Math.abs(c.blue-m.blue) < 2; }
function recolor(toA, toB, toC){
  for (var i=0;i<doc.pathItems.length;i++){
    var p = doc.pathItems[i];
    if (p.filled){ if (same(p.fillColor, mkA)) p.fillColor = toA; else if (same(p.fillColor, mkB)) p.fillColor = toB; else if (toC && same(p.fillColor, mkC)) p.fillColor = toC; }
    if (p.stroked){ if (same(p.strokeColor, mkA)) p.strokeColor = toA; else if (same(p.strokeColor, mkB)) p.strokeColor = toB; else if (toC && same(p.strokeColor, mkC)) p.strokeColor = toC; }
  }
}
function finish(fileName, toA, toB, backing, toC){
  var so = new ExportOptionsSVG();
  so.cssProperties = SVGCSSPropertyLocation.PRESENTATIONATTRIBUTES; so.coordinatePrecision = 2; so.embedRasterImages = false;
  so.fontSubsetting = SVGFontSubsetting.None; so.documentEncoding = SVGDocumentEncoding.UTF8;
  doc.exportFile(File(OUT + "/svg/" + fileName + ".svg"), ExportType.SVG, so);
  recolor(toA, toB, toC);
  if (backing){ var bk = rect(0, 0, doc.width, doc.height, backing, doc.width/2); bk.zOrder(ZOrderMethod.SENDTOBACK); }
  var ao = new IllustratorSaveOptions(); ao.pdfCompatible = true; ao.embedICCProfile = false; ao.compatibility = Compatibility.ILLUSTRATOR24;
  doc.saveAs(File(OUT + "/" + fileName + ".ai"), ao);
  doc.close(SaveOptions.DONOTSAVECHANGES); logs.push(fileName);
}
function icon(fileName, draw){ begin(100, 100); draw(); finish(fileName, cWhite, cMain, cMain); }
function art(fileName, w, h, draw){ begin(w, h); draw(); finish(fileName, cMain, cSub, null); }

/* ---- 背景の飾り ---- */
art("blobA", 800, 800, function(){ blob(400, 400, 360, [1.00,0.93,1.04,0.90,0.98,1.06,0.92,1.02,0.95,1.05,0.90,0.99], mkA); });
art("blobB", 800, 800, function(){ blob(400, 400, 350, [0.92,1.06,0.96,1.08,0.90,1.00,1.07,0.93,1.03,0.89,1.05,0.97], mkB); });
art("dots", 300, 300, function(){ for (var i=0;i<6;i++) for (var j=0;j<6;j++) circle(25 + i*50, 25 + j*50, 7, mkA); });
art("brush", 400, 40, function(){ smooth([[6,22],[60,11],[160,15],[280,9],[394,17],[300,27],[180,29],[70,31]], mkB); });
art("wave", 1920, 200, function(){
  var pts = [[-40,120]]; for (var i=0;i<=8;i++){ var yy = 70; if (i%2 == 1) yy = 130; pts.push([i*240, yy]); }
  pts.push([1960,120]); pts.push([1960,260]); pts.push([-40,260]);
  smooth(pts, mkA);
});
art("confetti", 600, 400, function(){
  circle(60, 70, 22, mkA); circle(520, 90, 14, mkB); circle(300, 40, 10, mkB); circle(180, 330, 16, mkB); circle(450, 320, 24, mkA);
  poly([[120,200],[160,180],[150,225]], mkB); poly([[400,180],[440,205],[395,222]], mkA); poly([[560,250],[585,285],[545,290]], mkB);
  star(250, 220, 26, 10, 4, mkA, 0.3); star(90, 300, 18, 7, 4, mkB, 0); star(500, 200, 20, 8, 4, mkB, 0.5);
  line([[200,100],[225,85],[250,100],[275,85]], mkA, 8); line([[330,330],[352,318],[374,330],[396,318]], mkB, 8); line([[30,160],[52,172]], mkA, 8); line([[470,40],[492,28]], mkA, 8);
});
art("mark", 100, 100, function(){
  var pts = [], n = 4; for (var i=0;i<n*2;i++){ var rr = 13; if (i%2 == 0) rr = 44; var t = Math.PI*i/n - Math.PI/2; pts.push([46 + Math.cos(t)*rr, 54 + Math.sin(t)*rr]); }
  poly(pts, mkA); circle(82, 18, 9, mkB);
});

/* ---- アイコン（100×100。Aが絵、Bが中の線） ---- */
icon("ic_text", function(){ rect(10, 14, 80, 56, mkA, 14); poly([[28,66],[50,66],[24,90]], mkA); rect(26, 30, 48, 8, mkB, 4); rect(26, 46, 34, 8, mkB, 4); });
icon("ic_list", function(){ poly([[12,40],[34,40],[68,18],[68,82],[34,60],[12,60]], mkA); rect(22, 58, 13, 28, mkA, 5); line([[80,50],[92,50]], mkA, 7); line([[78,32],[88,24]], mkA, 7); line([[78,68],[88,76]], mkA, 7); });
icon("ic_schedule", function(){ circle(50, 50, 40, mkA); line([[50,50],[50,26]], mkB, 8); line([[50,50],[68,60]], mkB, 8); });
icon("ic_image", function(){ rect(8, 16, 84, 68, mkA, 12); circle(32, 38, 9, mkB); poly([[16,76],[42,46],[58,62],[68,52],[86,76]], mkB); });
icon("ic_clock", function(){ circle(24, 24, 12, mkA); circle(76, 24, 12, mkA); line([[30,84],[22,94]], mkA, 8); line([[70,84],[78,94]], mkA, 8); circle(50, 56, 34, mkA); line([[50,56],[50,36]], mkB, 8); line([[50,56],[64,64]], mkB, 8); });
icon("ic_countdown", function(){ rect(12, 20, 76, 70, mkA, 12); rect(28, 8, 10, 24, mkA, 5); rect(62, 8, 10, 24, mkA, 5); rect(12, 38, 76, 6, mkB); star(50, 66, 17, 7.5, 5, mkB, 0); });
icon("ic_check", function(){ line([[22,52],[42,72],[80,28]], mkA, 15); });

/* ---- 背景イラスト（1760×300。スライドの下に淡い色で敷く。A=濃いめ、B=さし色、C=いちばん淡い色） ---- */
// .ai は季節の色で保存する（サイネージ本体の SCENE_COLORS と同じ色を白に寄せたもの）
function pale(h, t){ var c = hex(h); return rgb(Math.round(255 + (c.red - 255)*t), Math.round(255 + (c.green - 255)*t), Math.round(255 + (c.blue - 255)*t)); }
var SCENE_PAL = { scene_spring:["#6fae6f","#f27aae"], scene_summer:["#3f97d1","#ffb21f"], scene_autumn:["#b8742f","#e4502f"], scene_winter:["#5f8fbf","#9fc3e6"],
  scene_sea:["#2f8fc9","#f2a93b"], scene_mountain:["#4f9a72","#7fb3e0"], scene_flower:["#5aa65a","#ef5f8f"], scene_space:["#6c6fd1","#f5c542"] };
function scene(fileName, draw){
  begin(1760, 300); draw();
  var p = SCENE_PAL[fileName];
  if (p) finish(fileName, pale(p[0], 0.28), pale(p[1], 0.45), null, pale(p[0], 0.12));
  else finish(fileName, cPaleA, cPaleB, null, cPaleC);
}
function hill(ys, c){ var pts = [[-60, 380]], n = ys.length; for (var i=0;i<n;i++) pts.push([-60 + 1880*i/(n-1), ys[i]]); pts.push([1820, 380]); return smooth(pts, c); }
function tree(x, y, r, cc, tc){ rect(x - r*0.12, y - r*1.2, r*0.24, r*1.4, tc, 3); circle(x, y - r*1.7, r, cc); }
function cloud(x, y, k, c){ circle(x, y, 22*k, c); circle(x + 26*k, y - 12*k, 28*k, c); circle(x + 56*k, y, 22*k, c); rect(x, y, 56*k, 22*k, c); }
function pine(x, y, h, c){ rect(x - h*0.05, y - h*0.2, h*0.1, h*0.25, c); for (var i=0;i<3;i++){ var w = h*(0.34 - i*0.07), top = y - h*(0.55 + i*0.22), bot = y - h*(0.15 + i*0.22); poly([[x - w, bot],[x, top],[x + w, bot]], c); } }
function cherry(x, y, r){ rect(x - r*0.1, y - r*1.3, r*0.2, r*1.5, mkA, 3); circle(x - r*0.5, y - r*1.5, r*0.7, mkB); circle(x + r*0.5, y - r*1.5, r*0.7, mkB); circle(x, y - r*2.0, r*0.8, mkB); }
function sunflower(x, y, h){ line([[x, y],[x, y - h]], mkA, 8); star(x, y - h, 32, 21, 10, mkB, 0); circle(x, y - h, 13, mkA); }
function scatter(list, fn){ for (var i=0;i<list.length;i++) fn(list[i]); }

scene("scene_hills", function(){
  circle(1380, 70, 46, mkB); cloud(300, 70, 1.2, mkC); cloud(900, 50, 1.0, mkC); cloud(1150, 100, 0.8, mkC);
  hill([150,120,160,190,150,110,140,180,150], mkC);
  tree(180, 245, 30, mkB, mkA); tree(262, 250, 22, mkB, mkA); tree(1450, 235, 26, mkB, mkA); tree(1540, 230, 24, mkB, mkA); tree(1622, 232, 33, mkB, mkA);
  hill([230,250,220,200,230,260,240,210,230], mkA);
});
scene("scene_school", function(){
  cloud(200, 70, 1.2, mkC); cloud(1450, 60, 1.1, mkC);
  tree(480, 266, 40, mkB, mkA); tree(566, 266, 28, mkB, mkA); tree(1220, 266, 30, mkB, mkA); tree(1304, 266, 42, mkB, mkA);
  rect(640, 120, 480, 150, mkC); rect(820, 62, 120, 210, mkC); poly([[806,64],[880,22],[954,64]], mkA); circle(880, 104, 24, mkB);
  var wx = [665,715,765,965,1015,1065];
  for (var i=0;i<wx.length;i++){ rect(wx[i], 148, 30, 34, mkA, 4); rect(wx[i], 204, 30, 34, mkA, 4); }
  rect(858, 206, 44, 64, mkA, 6);
  hill([262,258,262,258,262,258,262,258,262], mkA);
});
scene("scene_spring", function(){
  hill([200,170,190,220,190,160,190,220,200], mkC);
  cherry(220, 258, 46); cherry(334, 262, 34); cherry(1400, 250, 38); cherry(1524, 258, 50);
  hill([250,262,245,235,250,265,255,240,250], mkA);
  scatter([[600,80],[700,140],[820,60],[950,120],[1080,70],[1180,150],[520,150],[1260,90]], function(p){ circle(p[0], p[1], 7, mkB); });
  scatter([[650,110],[760,70],[890,150],[1020,60],[1130,110],[460,90]], function(p){ circle(p[0], p[1], 5, mkA); });
});
scene("scene_summer", function(){
  circle(1500, 72, 50, mkB);
  for (var i=0;i<8;i++){ var t = Math.PI*2*i/8; line([[1500 + Math.cos(t)*66, 72 + Math.sin(t)*66],[1500 + Math.cos(t)*86, 72 + Math.sin(t)*86]], mkB, 8); }
  cloud(250, 100, 1.8, mkC); cloud(1000, 70, 1.2, mkC);
  hill([215,235,215,235,215,235,215,235,215], mkA);
  poly([[760,110],[760,200],[834,200]], mkB); poly([[718,206],[852,206],[832,230],[738,230]], mkC);
  hill([258,242,258,242,258,242,258,242,258], mkC);
  sunflower(120, 300, 120); sunflower(204, 300, 84); sunflower(1680, 300, 104);
});
scene("scene_autumn", function(){
  hill([190,165,200,225,195,160,185,215,190], mkC);
  tree(200, 262, 44, mkB, mkA); tree(304, 264, 30, mkB, mkA); tree(1430, 256, 34, mkB, mkA); tree(1544, 262, 46, mkB, mkA);
  hill([245,260,240,230,250,265,250,235,245], mkA);
  scatter([[560,90,20,0.2],[760,150,16,0.9],[980,70,22,0.5],[1200,130,18,1.3]], function(p){ star(p[0], p[1], p[2], p[2]*0.45, 5, mkB, p[3]); });
  scatter([[660,60,14,0.7],[880,120,14,0.1],[1100,60,16,1.0],[480,170,14,0.4]], function(p){ star(p[0], p[1], p[2], p[2]*0.45, 5, mkA, p[3]); });
});
scene("scene_winter", function(){
  hill([200,175,205,230,200,170,195,225,200], mkC);
  pine(180, 262, 130, mkA); pine(272, 264, 96, mkA); pine(1460, 258, 106, mkA); pine(1562, 262, 136, mkA);
  circle(880, 232, 36, mkB); circle(880, 182, 25, mkB); rect(865, 142, 30, 20, mkA, 3); rect(856, 160, 48, 7, mkA, 3);
  hill([250,262,246,236,252,266,254,240,250], mkA);
  scatter([[420,80],[640,140],[1040,90],[1260,150]], function(p){ star(p[0], p[1], 15, 5, 6, mkA, 0); });
  scatter([[540,50],[760,80],[1150,50],[1340,90],[980,140]], function(p){ star(p[0], p[1], 12, 4, 6, mkB, 0); });
});

/* ---- 背景画の追加（2026-11-25）：町・海・山・花畑・運動会・星と月 ---- */
function house(x, w, h, body, roof, win){
  rect(x, 272 - h, w, h, body); poly([[x - 10, 272 - h],[x + w/2, 272 - h - w*0.42],[x + w + 10, 272 - h]], roof);
  rect(x + w*0.2, 272 - h*0.72, w*0.22, h*0.28, win, 3); rect(x + w*0.58, 272 - h*0.72, w*0.22, h*0.28, win, 3);
}
function wave(y, amp, c){ var pts = [[-60, 380]]; for (var i=0;i<=12;i++) pts.push([-60 + 1880*i/12, y + ((i%2==0) ? -amp : amp)]); pts.push([1820, 380]); return smooth(pts, c); }
function tulip(x, y, h){ line([[x, y],[x, y - h]], mkA, 6); poly([[x - 2, y - h*0.35],[x - 26, y - h*0.62],[x - 4, y - h*0.5]], mkA); poly([[x - 16, y - h],[x - 16, y - h - 26],[x - 6, y - h - 14],[x, y - h - 30],[x + 6, y - h - 14],[x + 16, y - h - 26],[x + 16, y - h],[x, y - h + 10]], mkB); }
function butterfly(x, y, k){ circle(x - 11*k, y - 6*k, 11*k, mkB); circle(x + 11*k, y - 6*k, 11*k, mkB); circle(x - 8*k, y + 9*k, 7*k, mkB); circle(x + 8*k, y + 9*k, 7*k, mkB); line([[x, y - 12*k],[x, y + 14*k]], mkA, 4*k); }
function gull(x, y, k){ line([[x - 18*k, y - 6*k],[x - 8*k, y],[x, y - 4*k],[x + 8*k, y],[x + 18*k, y - 6*k]], mkA, 4); }
scene("scene_town", function(){
  cloud(240, 60, 1.0, mkC); cloud(1380, 50, 1.2, mkC);
  scatter([[60,120,90],[170,90,80],[1500,110,70],[1590,80,90],[1700,130,70]], function(p){ rect(p[0], 272 - p[1] - 60, p[2], p[1] + 60, mkC, 6); });
  house(110, 120, 90, mkA, mkB, mkC); house(290, 100, 70, mkA, mkB, mkC); tree(440, 266, 28, mkB, mkA);
  house(1240, 110, 80, mkA, mkB, mkC); tree(1400, 266, 30, mkB, mkA); house(1460, 130, 96, mkA, mkB, mkC);
  rect(-20, 272, 1800, 40, mkA);
  scatter([[620,286],[780,286],[940,286],[1100,286]], function(p){ rect(p[0], p[1], 70, 6, mkC, 3); });
});
scene("scene_sea", function(){
  circle(1480, 78, 48, mkB); cloud(220, 64, 1.0, mkC); cloud(1000, 44, 0.8, mkC);
  gull(600, 70, 1.2); gull(680, 100, 0.9); gull(1240, 60, 1.0);
  wave(196, 10, mkC);
  poly([[410,190],[410,80],[480,190]], mkB); poly([[400,92],[400,190],[350,190]], mkC); poly([[340,196],[500,196],[476,224],[364,224]], mkA);
  poly([[1300,200],[1300,140],[1340,200]], mkB); poly([[1280,204],[1360,204],[1348,220],[1292,220]], mkA);
  wave(244, 12, mkA);
});
scene("scene_mountain", function(){
  circle(1180, 80, 40, mkB); cloud(380, 60, 0.9, mkC);
  poly([[-40,300],[260,70],[560,300]], mkC); poly([[360,300],[620,120],[880,300]], mkC); poly([[1100,300],[1420,60],[1760,300]], mkC);
  poly([[260,70],[214,105],[240,100],[262,116],[284,98],[306,105]], mkB); poly([[1420,60],[1372,97],[1398,92],[1422,108],[1446,90],[1470,97]], mkB);
  hill([240,230,250,256,236,226,240,252,240], mkA);
  smooth([[760,300],[800,262],[860,250],[960,246],[1000,262],[940,300]], mkC);
  pine(150, 272, 110, mkA); pine(250, 276, 80, mkA); pine(1560, 272, 120, mkA); pine(1650, 278, 86, mkA);
});
scene("scene_flower", function(){
  cloud(300, 60, 1.0, mkC); cloud(1300, 54, 1.1, mkC);
  hill([220,200,226,236,214,200,220,236,222], mkC);
  scatter([[120,270,90],[190,272,70],[260,268,100],[1460,270,96],[1540,272,74],[1620,268,104],[1690,272,80]], function(p){ tulip(p[0], p[1], p[2]); });
  butterfly(420, 120, 1.2); butterfly(1340, 140, 1.0); butterfly(860, 80, 0.8);
  hill([262,258,264,258,262,258,264,258,262], mkA);
  scatter([[520,262],[640,268],[760,262],[1000,266],[1120,262],[1240,268]], function(p){ star(p[0], p[1], 14, 6, 6, mkB, 0); circle(p[0], p[1], 5, mkA); });
});
scene("scene_sports", function(){
  var fl = []; for (var i=0;i<=16;i++){ var x = 80 + i*100, y = 40 + Math.sin(i/16*Math.PI)*36; fl.push([x, y]); }
  line(fl, mkA, 3);
  for (var i=0;i<16;i++){ var a = fl[i], b = fl[i+1], c = mkB; if (i%2) c = mkA; poly([[a[0] + 18, a[1] + 2],[b[0] - 18, b[1] + 2],[(a[0] + b[0])/2, (a[1] + b[1])/2 + 38]], c); }
  rect(-20, 210, 1800, 120, mkC);
  line([[-20,236],[1780,236]], mkB, 5); line([[-20,262],[1780,262]], mkB, 5);
  tree(120, 210, 34, mkB, mkA); tree(1650, 210, 36, mkB, mkA);
  circle(360, 190, 22, mkB); circle(1420, 186, 26, mkA);
  rect(860, 150, 8, 70, mkA); poly([[868,150],[930,166],[868,182]], mkB);
});
scene("scene_space", function(){
  circle(1420, 92, 56, mkB); circle(1400, 76, 10, mkC); circle(1440, 110, 13, mkC); circle(1446, 70, 6, mkC);
  circle(330, 110, 30, mkA); line([[270,124],[390,96]], mkC, 8);
  scatter([[120,60,16],[520,50,12],[700,120,18],[900,60,14],[1080,130,12],[1220,50,16],[1620,140,14],[1700,50,12],[620,190,10],[1000,190,10]], function(p){ star(p[0], p[1], p[2], p[2]*0.45, 5, mkB, 0); });
  scatter([[200,180],[440,40],[800,170],[1160,100],[1560,30],[1320,200]], function(p){ circle(p[0], p[1], 4, mkA); });
  hill([250,236,252,262,244,234,250,262,250], mkC);
  house(140, 70, 50, mkA, mkA, mkB); house(1560, 80, 56, mkA, mkA, mkB);
  rect(-20, 272, 1800, 40, mkA);
});

/* ---- おそうじスライド（アイコン・バケツとほうきの絵・きらきら） ---- */
icon("ic_clean", function(){ line([[72,8],[50,50]], mkA, 9); poly([[34,46],[64,58],[56,92],[12,76]], mkA); line([[37,62],[27,80]], mkB, 5); line([[49,67],[41,86]], mkB, 5); star(82, 72, 15, 4, 4, mkA, 0); });
art("clean", 600, 560, function(){
  circle(200, 262, 28, mkB); circle(252, 238, 38, mkB); circle(304, 264, 26, mkB); circle(160, 230, 12, mkB); circle(330, 214, 10, mkB);
  line([[150,300],[168,222],[240,196],[312,222],[330,300]], mkA, 12);
  poly([[150,300],[330,300],[306,520],[174,520]], mkA); rect(132, 284, 216, 32, mkA, 16); rect(160, 392, 160, 18, mkB, 9);
  line([[470,40],[470,360]], mkA, 16); rect(438, 348, 64, 32, mkB, 8);
  poly([[436,378],[504,378],[548,530],[392,530]], mkA);
  line([[452,404],[430,516]], mkB, 6); line([[470,404],[470,516]], mkB, 6); line([[488,404],[510,516]], mkB, 6);
  star(80, 120, 44, 10, 4, mkB, 0); star(390, 150, 30, 7, 4, mkA, 0); star(570, 290, 22, 6, 4, mkB, 0); star(56, 420, 26, 6, 4, mkA, 0);
});
art("sparkle", 100, 100, function(){ star(50, 50, 48, 11, 4, mkA, 0); });

app.userInteractionLevel = UserInteractionLevel.DISPLAYALERTS;
"OK " + logs.length + "点: " + logs.join(", ");
