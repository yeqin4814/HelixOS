import base64
import os

repo_path = "/Users/nan/Documents/Projects/unified-cdo-os"
files_to_upload = {
    "scripts/nexus/docker-compose.ollama.yml": "docker-compose.yml",
    "scripts/nexus/optimize-ollama-dgx.sh": "optimize-ollama-dgx.sh",
    "scripts/nexus/Modelfile.gemma-4": ".ollama/Modelfile.gemma-4",
    "scripts/nexus/Modelfile.qwen-3.5-opus": ".ollama/Modelfile.qwen-3.5-opus"
}

expect_path = os.path.join(repo_path, "scripts/upload-fleet-b64.exp")

expect_script = f'''#!/usr/bin/expect -f
set host "100.102.193.58"
set user "qin"
set password "ye85512"

spawn ssh $user@$host "mkdir -p ~/nexus"
expect "password:" {{ send "$password\\r" }}
expect eof

'''

for local_rel, remote_name in files_to_upload.items():
    local_path = os.path.join(repo_path, local_rel)
    with open(local_path, 'rb') as f:
        b64_content = base64.b64encode(f.read()).decode('utf-8')
    
    expect_script += f'''
spawn ssh $user@$host "echo '{b64_content}' | base64 -d > ~/{remote_name}"
expect "password:" {{ send "$password\\r" }}
expect eof
'''

with open(expect_path, 'w') as f:
    f.write(expect_script)

print(f"Successfully generated {expect_path} for {len(files_to_upload)} files")
