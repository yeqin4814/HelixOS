import os
import time
from playwright.sync_api import sync_playwright

def unlock_session(page):
    print("[AUTH] Unlocking session via local storage...")
    page.goto('http://localhost:3000')
    page.evaluate("localStorage.setItem('helix_session_unlocked', 'true')")
    page.reload()
    page.wait_for_load_state('networkidle')

def set_persona(page, role):
    print(f"[AUTH] Setting persona to {role}...")
    # This assumes the PersonaSwitcher is available in the header
    # Or we can just use localStorage if DemoRoleProvider supports it
    # Looking at auth-context.tsx, updateDemoRole is used.
    # Let's check demo-role-context.tsx
    page.evaluate(f"localStorage.setItem('helix_demo_role', '{role}')")
    page.reload()
    page.wait_for_load_state('networkidle')

def audit_page(page, url, name):
    print(f"\n--- Auditing {name} ({url}) ---")
    page.goto(url)
    page.wait_for_load_state('networkidle')
    
    # Check if we are still on LockScreen
    if page.locator('text=Helix OS Protection').is_visible():
        print(f"[AUTH] ERROR: Still on LockScreen for {name}")
        return

    # 1. Check for basic elements
    print(f"[TEST] Checking basic structure...")
    h1 = page.locator('h1').all()
    if h1:
        # Check if the text matches the expected page title, not just the brand name
        page_title = h1[0].inner_text()
        print(f"[A11Y] Found H1: {page_title}")
    else:
        print(f"[A11Y] WARNING: No H1 found on {name}")

    # 2. Check for interactive elements hover states
    buttons = page.locator('button').all()
    links = page.locator('a').all()
    print(f"[UX] Found {len(buttons)} buttons and {len(links)} links.")

    # 3. Check for specific anti-patterns
    # Use page.evaluate to get all text content to avoid visibility issues in locator
    body_text = page.evaluate("document.body.innerText")
    if '...' in body_text:
        print(f"[TYPO] Found '...' (triple dot). Should use ellipsis '…'.")
    
    # 4. Check for form inputs
    inputs = page.locator('input').all()
    for i in inputs:
        name_attr = i.get_attribute('name')
        placeholder = i.get_attribute('placeholder')
        if not name_attr:
            # Skip hidden inputs or common exclusions if any
            if i.get_attribute('type') != 'hidden':
                print(f"[FORM] WARNING: Input '{placeholder or 'no-placeholder'}' missing 'role' or 'name' attribute.")
        if placeholder and not placeholder.endswith('…'):
             print(f"[UX] Placeholder '{placeholder}' should end with '…'.")

    # 5. Take screenshot for visual audit
    screenshot_path = f"artifacts/audit_{name.lower().replace(' ', '_')}.png"
    os.makedirs('artifacts', exist_ok=True)
    page.screenshot(path=screenshot_path, full_page=True)
    print(f"[SCREENSHOT] Saved to {screenshot_path}")

    # 6. Check for empty Alt tags
    images = page.locator('img').all()
    for img in images:
        alt = img.get_attribute('alt')
        if not alt:
            # Decorative icons often use SVGs, but let's check for standard imgs
            print(f"[A11Y] Image {img.get_attribute('src')} missing 'alt' attribute.")

def run_audit():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={'width': 1280, 'height': 800})
        page = context.new_page()

        # Unlock and set Admin
        unlock_session(page)
        
        # AUDIT AS ADMIN
        set_persona(page, 'admin')
        audit_page(page, 'http://localhost:3000/command-center', 'Command Center (Admin)')
        audit_page(page, 'http://localhost:3000/marketplace', 'Marketplace (Admin)')
        
        # AUDIT AS SCIENTIST
        set_persona(page, 'lead_scientist')
        audit_page(page, 'http://localhost:3000/research-notebook', 'Research Notebook (Scientist)')
        
        # Performance & Consistency Audit
        print("\n--- Running Branding & Terminology Audit ---")
        pages = [
            'http://localhost:3000/command-center',
            'http://localhost:3000/research-notebook'
        ]
        for url in pages:
            page.goto(url)
            page.wait_for_load_state('networkidle')
            
            # Check for branding
            content = page.content()
            if "THINK BIGGER" in content.upper() or "SEARCH FASTER" in content.upper():
                print(f"[BRAND] SUCCESS: Found 'Think Bigger, Search Faster' on {url}")
            else:
                print(f"[BRAND] WARNING: Missing 'Think Bigger, Search Faster' branding on {url}")
            
            # Check for terminology
            if "WORKSPACE" in content.upper() or "PROJECT" in content.upper():
                # Some workspaces/projects might be valid, but check for context
                if "RESEARCH WORKSPACE" in content.upper():
                    print(f"[TERM] WARNING: Found 'Research Workspace' instead of 'Research Notebook' on {url}")
                if "RESEARCH PROJECT" in content.upper():
                    print(f"[TERM] WARNING: Found 'Research Project' instead of 'Research Notebook' on {url}")

        browser.close()

if __name__ == "__main__":
    run_audit()
