// InCopy で InCopy原稿/*.icml を1つずつ開き、表記をそろえ、サイネージ向けの読みやすさを点検する
// 直す：全角の英数字→半角、和文と英数字の間の余分な半角スペース、「出来る」「下さい」「全て」
// 点検だけ：1行が長すぎる文（遠くから読みにくい）、「！」「？」の半角
// 結果は InCopy原稿/校正レポート.txt
#target incopy
var ROOT = File($.fileName).parent.fsName;
var DIR = Folder(ROOT + "/" + (typeof DIR_NAME != "undefined" ? DIR_NAME : "InCopy原稿"));   // 背景画カタログ用は 文言校正_背景画_InCopy.jsx が DIR_NAME を決めてから読み込む
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
try { app.userName = "サイネージ 校正"; } catch(e){}
var JA = "\\x{3040}-\\x{30FF}\\x{3400}-\\x{9FFF}";
var RULES = [
  ["全角数字→半角", "[０-９]", null],
  ["全角英字→半角", "[Ａ-Ｚａ-ｚ]", null],
  ["和文と英数字の間のスペース", "(?<=[" + JA + "])\\x20+(?=[A-Za-z0-9])", ""],
  ["英数字と和文の間のスペース", "(?<=[A-Za-z0-9])\\x20+(?=[" + JA + "])", ""],
  ["出来る→できる", "出来(?=[るないますた])", "でき"],
  ["下さい→ください", "下さい", "ください"],
  ["全て→すべて", "全て", "すべて"],
  ["半角の！？→全角", "(?<=[" + JA + "])!", "！"]
];
function zen2han(s){ return s.replace(/[０-９Ａ-Ｚａ-ｚ]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }); }
var LIMIT = (typeof LINE_LIMIT != "undefined") ? LINE_LIMIT : 22;   // 1行の目安（これより長いと遠くから読みにくい）
var files = DIR.getFiles("*.icml"); files.sort();
var rep = [], total = {}, chars = 0, changed = 0, warn = [], err = [], fixed = [];
for (var r=0;r<RULES.length;r++) total[RULES[r][0]] = 0;
for (var i=0;i<files.length;i++){
  var doc; var fname = decodeURI(files[i].name);
  try { doc = app.open(files[i], false); } catch(e){ err.push("開けない " + fname + ": " + e.message); continue; }
  try {
    var st = doc.stories[0], before = st.contents;
    try { if (st.lockState == LockStateValues.CHECKED_IN_STORY) st.checkOut(); } catch(e){ err.push("チェックアウト不可 " + fname + ": " + e.message); }
    var hits = [];
    for (var r=0;r<RULES.length;r++){
      app.findGrepPreferences = NothingEnum.NOTHING; app.changeGrepPreferences = NothingEnum.NOTHING;
      app.findGrepPreferences.findWhat = RULES[r][1];
      var found = st.findGrep(); if (!found.length) continue;
      if (RULES[r][2] === null){ for (var k=found.length-1;k>=0;k--) found[k].contents = zen2han(found[k].contents); }
      else { app.changeGrepPreferences.changeTo = RULES[r][2]; st.changeGrep(); }
      total[RULES[r][0]] += found.length; hits.push(RULES[r][0] + " " + found.length);
    }
    app.findGrepPreferences = NothingEnum.NOTHING; app.changeGrepPreferences = NothingEnum.NOTHING;
    var after = st.contents, lines = after.split(/[\r\n]/);
    for (var k=0;k<lines.length;k++){ if (lines[k].length > LIMIT) warn.push("長い行（" + lines[k].length + "字）: " + lines[k]); }
    chars += after.length;
    try { if (st.lockState == LockStateValues.CHECKED_OUT_STORY) st.checkIn(); } catch(e){}
    doc.save();
    if (hits.length){ changed++; fixed.push(before.replace(/[\r\n]/g, "／") + " → " + after.replace(/[\r\n]/g, "／")); }
    var res = "直しなし"; if (hits.length) res = hits.join("、");
    rep.push(fname + "\t" + after.length + "字\t" + res);
  } catch(e){ err.push("処理エラー " + fname + ": " + e.message + " (line " + e.line + ")"); }
  try { doc.close(SaveOptions.NO); } catch(e){}
}
var sum = []; for (var k in total) sum.push(k + "：" + total[k] + " か所");
var out = File(DIR.fsName + "/校正レポート.txt"); out.encoding = "UTF-8"; out.lineFeed = "Unix"; out.open("w");
out.writeln((typeof REPORT_TITLE != "undefined" ? REPORT_TITLE : "デジタルサイネージ 画面の文言") + "　InCopy 校正レポート（" + new Date().toLocaleString() + "）");
out.writeln("原稿 " + files.length + " 本・合計 " + chars + " 字・直した原稿 " + changed + " 本");
out.writeln(""); out.writeln("【ルール別】"); out.writeln(sum.join("\n"));
out.writeln(""); out.writeln("【直した文】"); if (fixed.length) out.writeln(fixed.join("\n")); else out.writeln("なし");
out.writeln(""); out.writeln("【点検：1行が " + LIMIT + " 字より長い文】"); if (warn.length) out.writeln(warn.join("\n")); else out.writeln("なし");
out.writeln(""); out.writeln("【原稿別】"); out.writeln(rep.join("\n"));
if (err.length){ out.writeln(""); out.writeln("【エラー】"); out.writeln(err.join("\n")); }
out.close();
"OK 原稿=" + files.length + " 直した=" + changed + " 長い行=" + warn.length + (err.length ? "\nERR:\n" + err.slice(0,5).join("\n") : "");
