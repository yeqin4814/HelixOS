import os
import time
from playwright.sync_api import sync_playwright, expect

PERSONAS = {
    'admin': {
        'start_urls': ['/command-center', '/policies', '/quality', '/marketplace', '/ai-model-registry'],
        'forbidden': ['/evidence-center', '/insights']
    },
    'operations_lead': {
        'start_urls': ['/triage-hub', '/contracts', '/lineage', '/observability', '/telemetry', '/marketplace', '/quality'],
        'forbidden': ['/command-center', '/policies', '/evidence-center', '/insights']
    },
    'business_user': {
        'start_urls': ['/marketplace', '/evidence-center', '/insights', '/ai-model-registry'],
        'forbidden': ['/command-center', '/policies', '/quality', '/triage-hub', '/contracts', '/lineage', '/observability', '/telemetry']
    }
}

BASE_URL = "http://localhost:3000"

def unlock_session(page):
    page.goto(BASE_URL)
    page.evaluate("localStorage.setItem('helix_session_unlocked', 'true')")
    page.reload()
    page.wait_for_load_state('networkidle')

def set_persona(page, role):
    print(f"\n>>> SWITCHING TO PERSONA: {role.upper()}")
    page.evaluate(f"localStorage.setItem('helix_demo_role', '{role}')")
    page.goto(BASE_URL)
    page.wait_for_load_state('networkidle')

def audit_url(page, url, persona, visited):
    current_full_url = BASE_URL + url if url.startswith('/') else url
    if current_full_url in visited:
        return []
    visited.add(current_full_url)

    print(f"  [PAGE] {url} ...", end="", flush=True)
    
    try:
        # 30s timeout for the final hardening sweep
        response = page.goto(current_full_url, wait_until='networkidle', timeout=30000)
        
        # Check for Lock Screen
        if page.locator('text=Helix OS Protection').is_visible():
            print(" [FAIL] Blocked by Lock Screen")
            return []

        body_text = page.evaluate("document.body.innerText")
        if "404" in body_text and "not found" in body_text.lower():
             print(" [FAIL] 404 Not Found")
             return []

        # Check for PersonaGuard blocking
        if "Access Denied" in body_text or "not authorized" in body_text.lower():
             if url in PERSONAS[persona]['forbidden']:
                 print(" [FORBIDDEN] Correctly Blocked")
             else:
                 print(" [FAIL] Unexpectedly Blocked")
             return []

        # Success metrics
        # Some pages might not have H1 if they use a custom header, but our PageHeader should provide one.
        h1s = page.locator('h1').all()
        if not h1s:
            # Fallback check: maybe it's still loading or uses a role-based h1
            page.wait_for_timeout(2000)
            h1s = page.locator('h1').all()
            if not h1s:
                print(" [WARN] No H1", end="")
            else:
                print(" [OK]", end="")
        else:
            print(" [OK]", end="")

        if '...' in body_text:
             # Double check: ignore if it's literally just dots without text around it (less likely to be a typo)
             # but standard triple dot should be caught.
             print(" [TYPO]", end="")

        print("")

        links = page.locator('a[href^="/"]').all()
        to_crawl = []
        for l in links:
            href = l.get_attribute('href')
            if href and href.startswith('/') and not href.startswith('//') and '#' not in href:
                to_crawl.append(href)
        
        return to_crawl

    except Exception as e:
        print(f" [ERROR] {str(e)}")
        return []

def run_sweep():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={'width': 1280, 'height': 800})
        page = context.new_page()

        unlock_session(page)

        for persona, config in PERSONAS.items():
            set_persona(page, persona)
            visited = set()
            queue = list(config['start_urls'])
            
            # Simplified crawl
            discovered = []
            for url in queue:
                next_links = audit_url(page, url, persona, visited)
                discovered.extend(next_links)
            
            for url in discovered:
                if url in visited: continue
                # Limit to current root modules to avoid infinite loops
                if any(url.startswith(root) for root in config['start_urls']):
                    audit_url(page, url, persona, visited)

        browser.close()

if __name__ == "__main__":
    run_sweep()
