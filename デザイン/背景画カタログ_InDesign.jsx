// 背景画（背景のイラスト）12種のカタログを InDesign で組む（1920×1080px・2ページ）
// 絵は Illustrator で作った 図版/scene_*.ai を配置。名前と説明は下の D に書き、InCopy 原稿（InCopy原稿_背景画/*.icml）として書き出す
// 次に 文言校正_背景画_InCopy.jsx → 背景画カタログ反映_InDesign.jsx の順に実行する
#target indesign
var ROOT = File($.fileName).parent.fsName;
var D = [
  ["hills", "丘と雲", "どの季節にも合う、やさしい丘の景色。色はテーマに合わせて変わります。"],
  ["school", "学校", "校舎と木の絵。学校からのお知らせに合います。"],
  ["spring", "春（桜）", "桜と若葉。「季節で自動」では3〜5月に出ます。"],
  ["summer", "夏（ひまわり・海）", "ひまわりと青い海。「季節で自動」では6〜8月に出ます。"],
  ["autumn", "秋（紅葉）", "紅葉と落ち葉。「季節で自動」では9〜11月に出ます。"],
  ["winter", "冬（雪）", "雪だるまともみの木。「季節で自動」では12〜2月に出ます。"],
  ["town", "町並み", "家とビルが並ぶ町。地域の行事や登下校の案内に。"],
  ["sea", "海とヨット", "波とヨットとかもめ。夏休みや校外学習の案内に。"],
  ["mountain", "山と湖", "雪の山と湖と森。遠足や自然教室の案内に。"],
  ["flower", "花畑とちょうちょ", "チューリップとちょうちょ。入学式や春の行事に。"],
  ["sports", "運動会（万国旗）", "万国旗とトラック。運動会や体育の行事に。"],
  ["space", "星と月", "月と星と土星。夜の行事や理科の話題に。"]
];
var log = [];
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
app.scriptPreferences.measurementUnit = MeasurementUnits.PIXELS;
var NAME = "背景画カタログ";
try { app.documents.itemByName(NAME + ".indd").close(SaveOptions.NO); } catch(e){}
var doc = app.documents.add(false);
doc.documentPreferences.intent = DocumentIntentOptions.WEB_INTENT;
with (doc.documentPreferences){ pageWidth = "1920px"; pageHeight = "1080px"; facingPages = false; pagesPerDocument = 2; }
doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.PIXELS;
doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.PIXELS;
doc.marginPreferences.properties = { top:0, left:0, bottom:0, right:0 };
doc.pasteboardPreferences.pasteboardMargins = [900, 600];

function col(nm, hx){ var c = doc.colors.add({name:nm}); c.model = ColorModel.PROCESS; c.space = ColorSpace.RGB;
  c.colorValue = [parseInt(hx.substr(1,2),16), parseInt(hx.substr(3,2),16), parseInt(hx.substr(5,2),16)]; return c; }
var K = { 地:col("地","#f2f6ff"), 主:col("主役の青","#2b59c3"), 差:col("さし色の黄","#ffb400"), 字:col("文字","#1a2340"), 白:col("白","#ffffff"), 淡:col("淡い青","#e6edff"), 灰:col("灰","#5b6478") };
var NONE = doc.swatches.itemByName("None");
function F(n){ var f = app.fonts.item(n); if (!f.isValid){ log.push("フォントなし:" + n.replace("\t"," ")); return app.fonts.item("ヒラギノ角ゴシック\tW6"); } return f; }
var fR = F("ヒラギノ角ゴシック\tW4"), fB = F("ヒラギノ角ゴシック\tW6"), fH = F("ヒラギノ角ゴシック\tW7");
var pg = null;
function shadow(o, op, y, size){ var ds = o.transparencySettings.dropShadowSettings; ds.mode = ShadowMode.DROP; ds.effectColor = "Black"; ds.opacity = op; ds.xOffset = 0; ds.yOffset = y; ds.size = size; return o; }
function box(x, y, w, h, fill, r){
  var o = pg.rectangles.add({ geometricBounds:[y, x, y+h, x+w] }); o.fillColor = fill; o.strokeWeight = 0; o.strokeColor = NONE;
  if (r){ o.topLeftCornerOption = o.topRightCornerOption = o.bottomLeftCornerOption = o.bottomRightCornerOption = CornerOptions.ROUNDED_CORNER;
    o.topLeftCornerRadius = o.topRightCornerRadius = o.bottomLeftCornerRadius = o.bottomRightCornerRadius = r; }
  return o;
}
function art(nm, x, y, w, h, op){
  var r = pg.rectangles.add({ geometricBounds:[y, x, y+h, x+w] }); r.strokeWeight = 0; r.fillColor = NONE;
  var f = File(ROOT + "/図版/" + nm + ".ai"); if (!f.exists){ log.push("図版なし:" + nm); return r; }
  app.pdfPlacePreferences.transparentBackground = true; app.pdfPlacePreferences.pdfCrop = PDFCrop.CROP_MEDIA;
  r.place(f); r.fit(FitOptions.PROPORTIONALLY); r.fit(FitOptions.CENTER_CONTENT);
  if (op) r.transparencySettings.blendingSettings.opacity = op;
  return r;
}
function tx(x, y, w, h, s, font, size, color, label, align){
  var t = pg.textFrames.add({ geometricBounds:[y, x, y+h, x+w] });
  t.contents = s; t.fillColor = NONE; t.strokeWeight = 0; if (label) t.label = label;
  var ps = t.parentStory;
  ps.appliedFont = font; ps.pointSize = size; ps.fillColor = color; ps.leading = Math.round(size*1.4);
  ps.justification = align || Justification.LEFT_ALIGN; ps.kinsokuSet = KinsokuSet.HARD_KINSOKU; ps.hyphenation = false;
  var tp = t.textFramePreferences; tp.insetSpacing = [0,0,0,0]; tp.verticalJustification = VerticalJustification.TOP_ALIGN; tp.firstBaselineOffset = FirstBaseline.CAP_HEIGHT;
  if (t.overflows) log.push("あふれ: " + s.substr(0, 10));
  return t;
}
for (var p = 0; p < 2; p++){
  pg = doc.pages.item(p);
  box(0, 0, 1920, 1080, K.地);
  art("blobA", 1450, -380, 760, 760, 10);
  art("dots", 30, 880, 170, 170, 25);
  art("mark", 80, 46, 70, 70);
  tx(170, 52, 1200, 80, "背景画カタログ", fH, 56, K.字);
  box(1620, 56, 220, 60, K.淡, 30);
  tx(1620, 72, 220, 50, (p + 1) + " / 2", fB, 30, K.主, null, Justification.CENTER_ALIGN);
  for (var i = 0; i < 6; i++){
    var e = D[p*6 + i], x = 80 + (i % 2) * 900, y = 165 + Math.floor(i / 2) * 300, w = 860;
    shadow(box(x, y, w, 276, K.白, 26), 10, 6, 20);
    box(x + 16, y + 16, w - 32, 142, K.地, 16);
    art("scene_" + e[0], x + 16, y + 16, w - 32, 142);
    box(x + 28, y + 176, 10, 42, K.差, 5);
    tx(x + 52, y + 178, w - 80, 46, e[1], fH, 34, K.字, "name:" + e[0]);
    tx(x + 28, y + 230, w - 56, 36, e[2], fR, 24, K.灰, "desc:" + e[0]);
  }
}
doc.save(File(ROOT + "/" + NAME + ".indd"));

// 名前と説明を InCopy 原稿として書き出して、.indd にリンクする
var dir = Folder(ROOT + "/InCopy原稿_背景画"); if (!dir.exists) dir.create();
var old = dir.getFiles("*.icml"); for (var i=0;i<old.length;i++) old[i].remove();
var n = 0;
for (var s = 0; s < doc.stories.length; s++){
  var st = doc.stories[s]; if (!st.textContainers.length) continue;
  var lb = st.textContainers[0].label; if (!/^(name|desc):/.test(lb)) continue;
  var f = File(dir.fsName + "/" + lb.replace(":", "_") + ".icml");
  try { st.exportFile(ExportFormat.INCOPY_MARKUP, f); n++; } catch(e){ log.push("書き出し失敗 " + lb + ": " + e.message); }
}
doc.save();
"OK ページ=2 原稿=" + n + (log.length ? "\n" + log.join("\n") : "");
