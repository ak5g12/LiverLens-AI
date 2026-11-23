"""
Script to download the official Indian Liver Patient Dataset (ILPD) from UCI Machine Learning Repository.
Source: https://archive.ics.uci.edu/dataset/225/ilpd+indian+
"""
import io
import os
import urllib.request
import zipfile

DATASET_DIR = os.path.dirname(os.path.abspath(__file__))
ZIP_URL = "https://archive.ics.uci.edu/static/public/225/ilpd+indian+liver+patient+dataset.zip"
TARGET_CSV = os.path.join(DATASET_DIR, "ilpd.csv")

def download_ilpd():
    if os.path.exists(TARGET_CSV):
        print(f"Dataset already exists at: {TARGET_CSV}")
        return TARGET_CSV

    print(f"Downloading official UCI ILPD dataset from {ZIP_URL}...")
    headers = {"User-Agent": "LiverLens-AI/1.0 (Educational Screening System)"}
    req = urllib.request.Request(ZIP_URL, headers=headers)
    
    with urllib.request.urlopen(req) as response:
        zip_bytes = response.read()

    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as z:
        # Extract the CSV file
        for name in z.namelist():
            if name.endswith(".csv"):
                print(f"Extracting '{name}' to '{TARGET_CSV}'...")
                with z.open(name) as src, open(TARGET_CSV, "wb") as dst:
                    dst.write(src.read())
                break

    print("Download and extraction complete.")
    return TARGET_CSV

if __name__ == "__main__":
    download_ilpd()
