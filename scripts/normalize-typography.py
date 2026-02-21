import os
import re

def fix_file(path):
    with open(path, 'r') as f:
        content = f.read()
    
    # 1. Fix placeholders like placeholder="Search..."
    content = re.sub(r'placeholder="([^"]+)\.\.\."', r'placeholder="\1…"', content)
    
    # 2. Fix text nodes like <div>Loading...</div>
    content = re.sub(r'>([^<]+)\.\.\.<', r'>\1…<', content)
    
    # 3. Fix loading text in strings if it looks like an ellipsis
    # This is trickier, but let's try common patterns
    content = re.sub(r'"Loading\.\.\."', r'"Loading…"', content)
    content = re.sub(r'"Saving\.\.\."', r'"Saving…"', content)
    content = re.sub(r'"Analyzing\.\.\."', r'"Analyzing…"', content)
    content = re.sub(r'"Authenticating\.\.\."', r'"Authenticating…"', content)
    content = re.sub(r'"Processing\.\.\."', r'"Processing…"', content)
    content = re.sub(r'"Searching\.\.\."', r'"Searching…"', content)
    
    with open(path, 'w') as f:
        f.write(content)

def run():
    app_dir = '/Users/qin/Projects/DSDG OS/unified-cdo-os/app'
    components_dir = '/Users/qin/Projects/DSDG OS/unified-cdo-os/components'
    for root, dirs, files in os.walk(app_dir):
        for f in files:
            if f.endswith('.tsx'):
                fix_file(os.path.join(root, f))
    for root, dirs, files in os.walk(components_dir):
        for f in files:
            if f.endswith('.tsx'):
                fix_file(os.path.join(root, f))

if __name__ == "__main__":
    run()
