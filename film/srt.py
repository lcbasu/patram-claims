"""Writes out/patram-claims-film.en.srt from the burned-in captions (out/timeline.json), plus a music cue."""
import json
tl = json.load(open("out/timeline.json"))
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
out = ["1", f"{ts(0.0)} --> {ts(0.5)}", "[calm piano music]", ""]
for i, (a, b, t) in enumerate(tl["caps"], 2):
    out += [str(i), f"{ts(a)} --> {ts(b - 0.05)}", t, ""]
open("out/patram-claims-film.en.srt", "w").write("\n".join(out))
print(len(tl["caps"]), "captions")
