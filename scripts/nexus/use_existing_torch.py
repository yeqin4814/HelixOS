import os
import re
import torch

def patch_requirements():
    torch_version = torch.__version__.split('+')[0]
    print(f"Detected torch version: {torch_version}")
    
    req_files = [
        "requirements/build.txt",
        "requirements/test.txt",
        "pyproject.toml"
    ]
    
    for req_file in req_files:
        if not os.path.exists(req_file):
            continue
            
        with open(req_file, "r") as f:
            content = f.read()
            
        # Replace torch==... with torch=={detected_version}
        # handle both requirements.txt format and pyproject.toml format
        new_content = re.sub(r'torch==[0-9.]+(\+[a-z0-9]+)?', f'torch=={torch_version}', content)
        new_content = re.sub(r'"torch\s*==\s*[0-9.]+"', f'"torch=={torch_version}"', new_content)
        
        if new_content != content:
            print(f"Patched {req_file}")
            with open(req_file, "w") as f:
                f.write(new_content)

if __name__ == "__main__":
    patch_requirements()
