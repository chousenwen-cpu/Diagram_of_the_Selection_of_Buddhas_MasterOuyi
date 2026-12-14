"""從網頁轉出 data.json。用法: python build_data.py  (只需 Python 3)
也可先把網頁另存為 page.html，再執行: python build_data.py page.html"""
import sys, re, json, urllib.request
from html.parser import HTMLParser

URL = "https://learn-buddhamap.net/bp_orderlist.htm"
ORDER = "那謨阿彌陀佛"

class P(HTMLParser):
    def __init__(s):
        super().__init__()
        s.buf = ""; s.href = None; s.text = ""; s.cur = "0"
        s.data = {"0": {"name": "發始因地", "moves": {}}}
    def handle_starttag(s, tag, attrs):
        d = dict(attrs)
        href = d.get("href") or ""
        chap = re.search(r"chap(\d+)\.htm", href)
        if tag == "a" and chap:
            s.cur = chap[1]
            name = " ".join(s.buf.split("〇")[-1].replace("|", "").split())
            s.data[s.cur] = {"name": name.split("[")[0].strip(), "moves": {}}
            return
        # 網頁連結寫成 <a ... />文字</a>，所以讀 data-value 屬性，不讀連結文字
        value = d.get("data-value") if tag == "a" else d.get("value") if tag == "input" else None
        m = re.match(r"\s*[(（]?\s*([那謨阿彌陀佛]{2})\s*[)）]?\s*(.+)", value or "")
        if not m: return
        key = "".join(sorted(m[1], key=ORDER.index))
        to = re.search(r"#bp(\d+)$", href)
        move = {"to": to[1] if to else None, "label": m[2].strip()}
        if to and 400 <= int(to[1]) <= 412:  # 原網頁定學門連結編號少 1
            move["to"] = str(int(to[1]) + 1)
        moves = s.data[s.cur]["moves"]
        if key in moves and moves[key] != move:
            print("請校對(重複):", s.data[s.cur]["name"], key, moves[key]["label"], "/", move["label"])
        moves.setdefault(key, move)
    def handle_data(s, d):
        s.buf = (s.buf + d)[-80:]

if len(sys.argv) > 1:
    html = open(sys.argv[1], encoding="utf-8").read()
else:
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req).read().decode("utf-8")
p = P(); p.feed(html)
for i, v in p.data.items():
    for k, mv in v["moves"].items():
        if mv["to"] and mv["to"] not in p.data:
            print("請校對(找不到位次):", v["name"], k, mv["label"])
if len(p.data) < 100: sys.exit("解析到的位次太少，網頁格式可能不同，未寫入。")
n = sum(len(v["moves"]) for v in p.data.values())
print("行位規則:", n, "條")
if n < 2000: sys.exit("規則不完整，未寫入 data.json。請把存下的 page.html 交給開發者檢查。")
json.dump(p.data, open("data.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("完成，共", len(p.data) - 1, "個位次")
