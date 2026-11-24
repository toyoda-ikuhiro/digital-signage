// デジタルサイネージの画面デザイン（1920×1080px・6画面）を InDesign で組む
// 先頭の C が画面に出す文章。図版は Illustrator で作った 図版/*.ai を配置する。
// できるもの：サイネージ画面デザイン.indd と デザイン見本/*.jpg（そのまま「画像」スライドにも使える）
#target indesign
var ROOT = File($.fileName).parent.fsName;
var C = {
  school: "○○学校", date: "11月23日（月）", time: "11:35", tickerLabel: "お知らせ",
  ticker: "ここに流れる文字（テロップ）を入れられます。「設定」から変えられます。",
  text: { title: "ようこそ", body: "この画面は、編集画面で\n自由に書きかえられます。" },
  schedule: { title: "今日の予定", rows: [["8:30","登校・朝の会"],["9:00","1時間目"],["10:00","2時間目"],["12:00","給食"],["13:30","5時間目"],["15:00","帰りの会"]], now: 2, nowLabel: "いま" },
  list: { title: "お知らせ", items: ["体育館は工事中です", "図書室は 月・水・金 に開いています", "落とし物は職員室の前にあります"] },
  count: { title: "学習発表会 まで", pre: "あと", num: "20", post: "日", date: "12月13日（日）" },
  clock: { time: "11:35", date: "2026年11月23日（月）", msg: "今日も元気にすごしましょう" },
  image: { holder: "写真やポスター", caption: "校外学習のようす" }
};
var log = [];
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
app.scriptPreferences.measurementUnit = MeasurementUnits.PIXELS;
var NAME = "サイネージ画面デザイン";
try { app.documents.itemByName(NAME + ".indd").close(SaveOptions.NO); } catch(e){}
for (var q = app.documents.length - 1; q >= 0; q--){ try { if (!app.documents[q].visible && app.documents[q].pages.length == 6 && app.documents[q].documentPreferences.pageWidth == 1920) app.documents[q].close(SaveOptions.NO); } catch(e){} }   // 途中で止まった作りかけを片づける
var doc = app.documents.add(false);
doc.documentPreferences.intent = DocumentIntentOptions.WEB_INTENT;
with (doc.documentPreferences){ pageWidth = "1920px"; pageHeight = "1080px"; facingPages = false; pagesPerDocument = 6; }
doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.PIXELS;
doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.PIXELS;
doc.marginPreferences.properties = { top:0, left:0, bottom:0, right:0 };
doc.pasteboardPreferences.pasteboardMargins = [900, 600];   // 画面の外にはみ出す飾りを置けるようにする

function col(nm, hx){ var c = doc.colors.add({name:nm}); c.model = ColorModel.PROCESS; c.space = ColorSpace.RGB;
  c.colorValue = [parseInt(hx.substr(1,2),16), parseInt(hx.substr(3,2),16), parseInt(hx.substr(5,2),16)]; return c; }
var K = { 地:col("地","#f2f6ff"), 主:col("主役の青","#2b59c3"), 差:col("さし色の黄","#ffb400"), 字:col("文字","#1a2340"), 白:col("白","#ffffff"), 淡:col("淡い青","#e6edff"), 淡黄:col("淡い黄","#fff3cf"), 灰:col("灰","#c9d3e6") };
var NONE = doc.swatches.itemByName("None");
function F(n){ var f = app.fonts.item(n); if (!f.isValid){ log.push("フォントなし:" + n.replace("\t"," ")); return app.fonts.item("ヒラギノ角ゴシック\tW6"); } return f; }
var fR = F("ヒラギノ角ゴシック\tW4"), fB = F("ヒラギノ角ゴシック\tW6"), fH = F("ヒラギノ角ゴシック\tW7"), fN = F("Avenir Next\tDemi Bold");

var pg = null;
function shadow(o, op, y, size){ var ds = o.transparencySettings.dropShadowSettings; ds.mode = ShadowMode.DROP; ds.effectColor = "Black"; ds.opacity = op; ds.xOffset = 0; ds.yOffset = y; ds.size = size; return o; }
function box(x, y, w, h, fill, r){
  var o = pg.rectangles.add({ geometricBounds:[y, x, y+h, x+w] }); o.fillColor = fill; o.strokeWeight = 0; o.strokeColor = NONE;
  if (r){ o.topLeftCornerOption = o.topRightCornerOption = o.bottomLeftCornerOption = o.bottomRightCornerOption = CornerOptions.ROUNDED_CORNER;
    o.topLeftCornerRadius = o.topRightCornerRadius = o.bottomLeftCornerRadius = o.bottomRightCornerRadius = r; }
  return o;
}
function oval(x, y, w, h, fill){ var o = pg.ovals.add({ geometricBounds:[y, x, y+h, x+w] }); o.fillColor = fill; o.strokeWeight = 0; return o; }
function art(nm, x, y, w, h, op){
  var r = pg.rectangles.add({ geometricBounds:[y, x, y+h, x+w] }); r.strokeWeight = 0; r.fillColor = NONE;
  var f = File(ROOT + "/図版/" + nm + ".ai"); if (!f.exists){ log.push("図版なし:" + nm); return r; }
  app.pdfPlacePreferences.transparentBackground = true; app.pdfPlacePreferences.pdfCrop = PDFCrop.CROP_MEDIA;
  r.place(f); r.fit(FitOptions.PROPORTIONALLY); r.fit(FitOptions.CENTER_CONTENT);
  if (op) r.transparencySettings.blendingSettings.opacity = op;
  return r;
}
function tx(x, y, w, h, s, font, size, color, align, lead){
  var t = pg.textFrames.add({ geometricBounds:[y, x, y+h, x+w] });
  t.contents = s; t.fillColor = NONE; t.strokeWeight = 0;
  var ps = t.parentStory;
  ps.appliedFont = font; ps.pointSize = size; ps.fillColor = color; ps.leading = lead || Math.round(size*1.35);
  try { ps.mojikumiTable = MojikumiTableDefaults.NOTHING; } catch(e){}   // 数字と日本語の間のアキを消す設定（InDesign 2027 では受け付けられず、そのまま進む）
  ps.justification = align || Justification.LEFT_ALIGN; ps.kinsokuSet = KinsokuSet.HARD_KINSOKU; ps.hyphenation = false;
  var tp = t.textFramePreferences; tp.insetSpacing = [0,0,0,0]; tp.verticalJustification = VerticalJustification.CENTER_ALIGN; tp.firstBaselineOffset = FirstBaseline.CAP_HEIGHT;
  if (t.overflows) log.push("あふれ: " + s.substr(0, 10));
  return t;
}
var CEN = Justification.CENTER_ALIGN, RIG = Justification.RIGHT_ALIGN;
var SCENE_OF = ["scene_spring", "scene_school", "scene_hills", "scene_autumn", "scene_winter", ""];   // 画面ごとの背景イラスト（Illustrator 製）
function frame(n){   // どの画面にも共通の部分
  pg = doc.pages.item(n);
  box(0, 0, 1920, 1080, K.地);
  art("blobA", 1330, -330, 820, 820, 13);
  art("blobB", -280, 660, 720, 720, 22);
  art("dots", 20, 170, 190, 190, 30);
  art("dots", 1700, 730, 190, 190, 30);
  shadow(box(40, 28, 1840, 100, K.白, 50), 14, 8, 26);
  art("mark", 62, 42, 72, 72);
  tx(150, 28, 900, 100, C.school, fH, 42, K.字);
  box(1296, 46, 330, 64, K.淡, 32);
  tx(1296, 46, 330, 64, C.date, fB, 32, K.主, CEN);
  tx(1640, 28, 210, 100, C.time, fN, 60, K.主, RIG);
  shadow(box(80, 160, 1760, 770, K.白, 40), 12, 10, 34);
  if (SCENE_OF[n]) art(SCENE_OF[n], 140, 636, 1640, 267, 90);
  box(40, 956, 1840, 96, K.主, 48);
  box(56, 972, 220, 64, K.差, 32);
  tx(56, 972, 220, 64, C.tickerLabel, fH, 32, K.字, CEN);
  tx(310, 956, 1530, 96, C.ticker, fB, 44, K.白);
}
function title(ic, s){
  art(ic, 140, 198, 100, 100);
  var w = Math.min(1400, s.length * 80 + 30);
  art("brush", 262, 282, w, Math.round(w/10), 100);
  tx(262, 190, 1400, 110, s, fH, 76, K.主);
}

/* 1 文章 */
frame(0); title("ic_text", C.text.title);
// 背景イラストがあるので紙吹雪は置かない
tx(180, 360, 1560, 520, C.text.body, fB, 60, K.字, CEN, 100);

/* 2 予定表 */
frame(1); title("ic_schedule", C.schedule.title);
for (var i = 0; i < C.schedule.rows.length; i++){
  var ry = 334 + i * 96, on = (i == C.schedule.now), fillc = K.地, tc = K.字, timec = K.主;
  if (on){ fillc = K.主; tc = K.白; timec = K.白; }
  var rb = box(140, ry, 1640, 82, fillc, 41);
  if (i < C.schedule.now) rb.transparencySettings.blendingSettings.opacity = 100;
  var t1 = tx(190, ry, 220, 82, C.schedule.rows[i][0], fN, 48, timec);
  var t2 = tx(430, ry, 1000, 82, C.schedule.rows[i][1], fB, 46, tc);
  if (i < C.schedule.now){ t1.transparencySettings.blendingSettings.opacity = 45; t2.transparencySettings.blendingSettings.opacity = 45; }
  if (on){ box(1590, ry + 13, 160, 56, K.差, 28); tx(1590, ry + 13, 160, 56, C.schedule.nowLabel, fH, 32, K.字, CEN); }
}

/* 3 お知らせ */
frame(2); title("ic_list", C.list.title);
for (var i = 0; i < C.list.items.length; i++){
  var ly = 350 + i * 172;
  box(140, ly, 1640, 144, K.地, 36);
  art("ic_check", 172, ly + 32, 80, 80);
  tx(284, ly, 1460, 144, C.list.items[i], fB, 52, K.字);
}

/* 4 カウントダウン */
frame(3); title("ic_countdown", C.count.title);
art("confetti", 110, 440, 390, 260); art("confetti", 1420, 420, 390, 260);
oval(730, 330, 460, 460, K.淡黄);
tx(480, 430, 240, 260, C.count.pre, fH, 100, K.字, RIG);
tx(700, 330, 520, 460, C.count.num, fN, 330, K.主, CEN);
tx(1210, 430, 240, 260, C.count.post, fH, 100, K.字);
box(735, 812, 450, 80, K.淡, 40);
tx(735, 812, 450, 80, C.count.date, fB, 42, K.主, CEN);

/* 5 時計 */
frame(4);
art("confetti", 130, 200, 300, 200);   // 下は背景イラストがあるので左上だけ
tx(180, 190, 1560, 400, C.clock.time, fN, 360, K.主, CEN);
tx(180, 590, 1560, 110, C.clock.date, fB, 76, K.字, CEN);
box(410, 740, 1100, 110, K.淡黄, 55);
tx(410, 740, 1100, 110, C.clock.msg, fB, 52, K.字, CEN);

/* 6 画像 */
frame(5);
var ph = box(110, 190, 1700, 620, K.灰, 30);
ph.fillColor = doc.gradients.add({ name:"写真の代わり" });
tx(110, 190, 1700, 620, C.image.holder, fB, 64, K.白, CEN);
art("ic_image", 870, 340, 180, 180);
tx(110, 820, 1700, 100, C.image.caption, fB, 52, K.字, CEN);

doc.windows.add();
doc.save(File(ROOT + "/" + NAME + ".indd"));
var names = ["1_文章", "2_予定表", "3_お知らせ", "4_カウントダウン", "5_時計", "6_画像"];
for (var i = 0; i < 6; i++){
  with (app.jpegExportPreferences){ jpegExportRange = ExportRangeOrAllPages.EXPORT_RANGE; pageString = String(i + 1); exportingSpread = false; exportResolution = 72; jpegQuality = JPEGOptionsQuality.MAXIMUM; antiAlias = true; }
  doc.exportFile(ExportFormat.JPG, File(ROOT + "/デザイン見本/" + names[i] + ".jpg"), false);
}
"OK ページ=" + doc.pages.length + " ストーリー=" + doc.stories.length + (log.length ? "\n" + log.join("\n") : "");
