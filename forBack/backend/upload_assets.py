import os
import cloudinary
import cloudinary.uploader

cloudinary.config(
    cloud_name="dtrxfs1zd",
    api_key="513556268794843",
    api_secret="VWtiuHpUa6vyi1NNtcG-evTL_D4",
    secure=True
)

asset_dir = "/home/mrdino/Desktop/DTC/Pawin/pawin-frontend/public/img"
mapping = {}

for filename in os.listdir(asset_dir):
    if filename.endswith(('.png', '.jpg', '.webp')):
        filepath = os.path.join(asset_dir, filename)
        print(f"Uploading {filename}...")
        try:
            # use filename as public_id (without extension)
            public_id = "pawin_assets/" + os.path.splitext(filename)[0] + "_" + os.path.splitext(filename)[1][1:]
            res = cloudinary.uploader.upload(filepath, public_id=public_id)
            secure_url = res.get('secure_url')
            mapping[filename] = secure_url
            print(f"Uploaded: {secure_url}")
        except Exception as e:
            print(f"Failed to upload {filename}: {e}")

print("\n--- MAPPING ---")
for k, v in mapping.items():
    print(f'"{k}": "{v}",')
