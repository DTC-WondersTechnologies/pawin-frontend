import os
import json
import re
import cloudinary
import cloudinary.api

cloudinary.config(
    cloud_name="dtrxfs1zd",
    api_key="513556268794843",
    api_secret="VWtiuHpUa6vyi1NNtcG-evTL_D4",
    secure=True
)

mapping = {}
res = cloudinary.api.resources(type="upload", prefix="pawin_assets/", max_results=100)
resources = res['resources']
while 'next_cursor' in res:
    res = cloudinary.api.resources(type="upload", prefix="pawin_assets/", max_results=100, next_cursor=res['next_cursor'])
    resources.extend(res['resources'])

for r in resources:
    public_id = r['public_id']
    secure_url = r['secure_url']
    basename = public_id.split('/')[-1]
    parts = basename.rsplit('_', 1)
    if len(parts) == 2:
        original_filename = parts[0] + "." + parts[1]
        mapping[original_filename] = secure_url

frontend_dir = "/home/mrdino/Desktop/DTC/Pawin/pawin-frontend"
dirs_to_check = [os.path.join(frontend_dir, "src"), frontend_dir]

for d in dirs_to_check:
    for root, dirs, files in os.walk(d):
        if 'node_modules' in root or 'dist' in root or '.git' in root:
            continue
        for file in files:
            if file.endswith(('.tsx', '.ts', '.jsx', '.js', '.css', '.html')):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'r') as f:
                        content = f.read()
                    
                    new_content = content
                    for orig, url in mapping.items():
                        new_content = new_content.replace(f'"img/{orig}"', f'"{url}"')
                        new_content = new_content.replace(f'"/img/{orig}"', f'"{url}"')
                        new_content = new_content.replace(f"'img/{orig}'", f"'{url}'")
                        new_content = new_content.replace(f"'/img/{orig}'", f"'{url}'")
                        new_content = new_content.replace(f"url('img/{orig}')", f"url('{url}')")
                        new_content = new_content.replace(f"url('/img/{orig}')", f"url('{url}')")
                        new_content = new_content.replace(f"url(img/{orig})", f"url({url})")
                        new_content = new_content.replace(f"url(/img/{orig})", f"url({url})")
                    
                    if new_content != content:
                        print(f"Updated {filepath}")
                        with open(filepath, 'w') as f:
                            f.write(new_content)
                except Exception as e:
                    pass
