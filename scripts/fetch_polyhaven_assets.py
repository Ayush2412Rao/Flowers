import json
import os
import urllib.request

OUT_DIR = os.path.join("public", "assets", "textures")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {"User-Agent": "OurLittleForever/1.0 (PolyHaven CC0 Asset Fetcher)"}


def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url, dest_path):
    if os.path.exists(dest_path) and os.path.getsize(dest_path) > 1000:
        print(f"Cached: {dest_path}")
        return True
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest_path, "wb") as f:
        f.write(data)
    print(f"Downloaded: {dest_path} ({len(data)//1024} KB)")
    return True


def fetch_pbr_texture(asset_id, prefix):
    files = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
    for map_key, out_name in [
        ("Diffuse", f"{prefix}_diff.jpg"),
        ("nor_gl", f"{prefix}_nor.jpg"),
        ("Rough", f"{prefix}_rough.jpg"),
    ]:
        if map_key in files and "1k" in files[map_key]:
            fmt = "jpg" if "jpg" in files[map_key]["1k"] else "png"
            url = files[map_key]["1k"][fmt]["url"]
            download_file(url, os.path.join(OUT_DIR, out_name))


def fetch_hdri(asset_id, out_name):
    files = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
    if "hdri" in files and "1k" in files["hdri"] and "hdr" in files["hdri"]["1k"]:
        url = files["hdri"]["1k"]["hdr"]["url"]
        download_file(url, os.path.join(OUT_DIR, out_name))


if __name__ == "__main__":
    print("Fetching CC0 PBR textures & HDRI from Poly Haven...")
    fetch_pbr_texture("leafy_grass", "grass")
    fetch_pbr_texture("rock_face_03", "rock")
    fetch_pbr_texture("wood_planks", "wood")
    fetch_pbr_texture("bark_brown_02", "bark")
    fetch_hdri("venice_sunset", "sunset_1k.hdr")
    print("Done!")
