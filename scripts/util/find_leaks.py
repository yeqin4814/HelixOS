import os
import re

def analyze_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()
    
    # Regex to find useEffect blocks
    # This is a basic heuristic looking for useEffect(() => { ... })
    # In a real production environment, we'd use an AST parser (like tree-sitter)
    useEffect_pattern = re.compile(r'useEffect\s*\(\s*\(\s*\)\s*=>\s*\{([\s\S]*?)\}\s*,\s*\[(.*?)\]\s*\)', re.MULTILINE)
    
    issues = []
    
    for match in useEffect_pattern.finditer(content):
        body = match.group(1)
        deps = match.group(2)
        
        has_timeout = "setTimeout" in body or "setInterval" in body
        has_cleanup = "return" in body and ("clearTimeout" in body or "clearInterval" in body)
        
        if has_timeout and not has_cleanup:
            issues.append((filepath, match.start()))
            
    return issues

for root, dirs, files in os.walk('/Users/nan/Documents/Projects/unified-cdo-os/components'):
    for file in files:
        if file.endswith(('.tsx', '.jsx')):
            full_path = os.path.join(root, file)
            file_issues = analyze_file(full_path)
            for issue in file_issues:
                print(f"POTENTIAL LEAK: {issue[0]} near char {issue[1]}")

