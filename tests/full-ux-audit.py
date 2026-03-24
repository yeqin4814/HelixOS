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

    # 5. Horizontal Overflow Check (Layout Regression)
    has_full_page_overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
    if has_full_page_overflow:
        print(f"[UX] CRITICAL: Horizontal overflow detected on {name} (Window: {page.viewport_size['width']}, Content: {page.evaluate('document.documentElement.scrollWidth')})")
    
    # 6. Specific Toolkit Check (if on Evidence Center)
    if '/evidence-center' in url:
        print(f"[UX] Checking Toolkit Slideout...")
        toolkit_trigger = page.locator('button:has-text("Toolkit")')
        if toolkit_trigger.is_visible():
            toolkit_trigger.click()
            time.sleep(1) # wait for animation
            toolkit = page.locator('div[role="dialog"]') # Assuming Shadcn drawer uses this
            is_toolkit_overflow = page.evaluate("""
                (selector) => {
                    const el = document.querySelector(selector);
                    if (!el) return false;
                    return el.scrollWidth > el.clientWidth;
                }
            """, 'div[role="dialog"]')
            if is_toolkit_overflow:
                print(f"[UX] WARNING: Potential horizontal overflow in Toolkit drawer.")
            
            # Check Activity Tab (The previous failure point)
            activity_tab = page.locator('button:has-text("Activity")')
            if activity_tab.is_visible():
                activity_tab.click()
                time.sleep(0.5)
                # Check if clear button is visible and not clipped
                clear_btn = page.locator('button:has-text("CLEAR LOG")')
                if not clear_btn.is_visible():
                    print(f"[UX] CRITICAL: 'CLEAR LOG' button is hidden in Toolkit.")
                else:
                    # Check if it's potentially clipped by the drawer edge
                    is_clipped = page.evaluate("""
                        (selector) => {
                            const el = [...document.querySelectorAll('button')].find(b => b.innerText.includes('CLEAR LOG'));
                            if (!el) return false;
                            const rect = el.getBoundingClientRect();
                            return rect.right > window.innerWidth;
                        }
                    """)
                    if is_clipped:
                        print(f"[UX] CRITICAL: 'CLEAR LOG' button is clipped by the horizontal viewport edge.")
    
    # 7. KPI Agent Check (Command Center)
    if '/command-center' in url:
        print(f"[UX] Checking KPI Agent Trigger...")
        kpi_trigger = page.locator('[data-testid="kpi-concierge-trigger"]')
        if kpi_trigger.is_visible():
            kpi_trigger.click()
            time.sleep(1) # wait for modal animation
            modal = page.locator('div[role="dialog"]')
            if modal.is_visible():
                print(f"[UX] Found KPI Agent modal.")
                # Basic content check
                if page.locator('text=Concierge').is_visible() or page.locator('text=KPI').is_visible():
                    print(f"[UX] Found valid modal content.")
                else:
                    print(f"[UX] WARNING: Potential modal content loading failure.")
                # Close modal
                page.keyboard.press('Escape')
                time.sleep(0.5)
            else:
                print(f"[UX] CRITICAL: KPI Agent modal did not open on click.")

    # 8. Visual Evidence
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
