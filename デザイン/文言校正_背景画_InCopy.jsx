// 背景画カタログの名前と説明（InCopy原稿_背景画/*.icml）を InCopy で校正する。ルールは 文言校正_InCopy.jsx と同じ
// 結果は InCopy原稿_背景画/校正レポート.txt
#target incopy
var DIR_NAME = "InCopy原稿_背景画", LINE_LIMIT = 34, REPORT_TITLE = "背景画カタログの名前と説明";
$.evalFile(File(File($.fileName).parent.fsName + "/文言校正_InCopy.jsx"));
