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
        if tag == "a":
            s.href = dict(attrs).get("href", ""); s.text = ""
            m = re.search(r"chap(\d+)\.htm", s.href)
            if m:
                s.cur = m[1]
                name = " ".join(s.buf.split("〇")[-1].replace("|", "").split())
                s.data[s.cur] = {"name": name.split("[")[0].strip(), "moves": {}}
    def handle_data(s, d):
        if s.href is None: s.buf = (s.buf + d)[-80:]
        else: s.text += d
    def handle_endtag(s, tag):
        if tag != "a" or s.href is None: return
        m = re.match(r"\s*[(（]([那謨阿彌陀佛]{2})[)）]\s*(.+)", s.text)
        to = re.search(r"#bp(\d+)$", s.href)
        if m:
            key = "".join(sorted(m[1], key=ORDER.index))
            move = {"to": to[1] if to else None, "label": m[2].strip()}
            if to and 400 <= int(to[1]) <= 412:  # 原網頁定學門連結編號少 1
                move["to"] = str(int(to[1]) + 1)
            moves = s.data[s.cur]["moves"]
            if key in moves: print("請校對(重複):", s.data[s.cur]["name"], key)
            else: moves[key] = move
        s.href = None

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
json.dump(p.data, open("data.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("完成，共", len(p.data) - 1, "個位次")
