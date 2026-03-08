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
    page.evaluate(f"localStorage.setItem('helix_demo_role', '{role}')")
    page.reload()
    page.wait_for_load_state('networkidle')

def audit_page(page, url, name):
    print(f"\n--- Auditing {name} ({url}) ---")
    page.goto(url)
    page.wait_for_load_state('networkidle')
    
    if page.locator('text=Helix OS Protection').is_visible():
        print(f"[AUTH] ERROR: Still on LockScreen for {name}")
        return

    # 1. H1 Check
    h1 = page.locator('h1').all()
    if h1:
        print(f"[A11Y] Found H1: {h1[0].inner_text()}")
    else:
        print(f"[A11Y] WARNING: No H1 found on {name}")

    # 2. Key Elements
    buttons = page.locator('button').all()
    links = page.locator('a').all()
    print(f"[UX] Found {len(buttons)} buttons and {len(links)} links.")

    # 3. Anti-patterns (Ellipsis)
    body_text = page.evaluate("document.body.innerText")
    if '...' in body_text:
        print(f"[TYPO] Found '...' (triple dot). Recommend: '…'")
    
    # 4. Form inputs (Names/Placeholders)
    inputs = page.locator('input').all()
    for i in inputs:
        plt = i.get_attribute('placeholder')
        if plt and not plt.endswith('…'):
             print(f"[UX] Placeholder '{plt}' missing ellipsis '…'")

    # 5. Visual Evidence
    os.makedirs('artifacts/audit', exist_ok=True)
    screenshot_path = f"artifacts/audit/{name.lower().replace(' ', '_')}.png"
    page.screenshot(path=screenshot_path, full_page=True)
    print(f"[SCREENSHOT] Saved to {screenshot_path}")

def run_full_audit():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={'width': 1280, 'height': 800})
        page = context.new_page()

        unlock_session(page)
        
        # ADMIN ROUTES
        set_persona(page, 'admin')
        for route in ['/command-center', '/policies', '/easl-center', '/management/partnerships']:
            audit_page(page, f'http://localhost:3000{route}', f'Admin_{route[1:]}')
            
        # OPS ROUTES
        set_persona(page, 'operations_lead')
        for route in ['/quality', '/triage-hub', '/contracts', '/lineage', '/observability', '/ai-observability']:
             audit_page(page, f'http://localhost:3000{route}', f'Ops_{route[1:]}')
             
        # BUSINESS ROUTES
        set_persona(page, 'business_user')
        for route in ['/marketplace', '/ai-model-registry', '/evidence-center', '/insights']:
             audit_page(page, f'http://localhost:3000{route}', f'Biz_{route[1:]}')

        browser.close()

if __name__ == "__main__":
    run_full_audit()
