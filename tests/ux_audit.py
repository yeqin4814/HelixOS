import sys
import os
import json
from playwright.sync_api import sync_playwright

def run_audit(url):
    results = {
        "light_mode": {"hardcoded_dark": []},
        "dark_mode": {"hardcoded_light": []}
    }
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()
        
        # 1. Audit Light Mode
        print("Auditing Light Mode...")
        page.emulate_media(color_scheme="light")
        page.goto(url)
        page.wait_for_load_state("networkidle")
        
        # Wait for root
        page.wait_for_selector("[data-testid='evidence-center-root']", timeout=10000)
        
        # Click stakeholder if needed
        stakeholder_btn = page.locator("text=R&D Data Strategy")
        if stakeholder_btn.is_visible():
            print("Selecting stakeholder...")
            stakeholder_btn.click()
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(2000) # Wait for modal to close

        tabs = ["tab-causal", "tab-governance"]
        for tab in tabs:
            print(f"Checking {tab} in light mode...")
            # Ensure sidebar is ready
            sidebar = page.locator("[data-testid='evidence-sidebar']")
            sidebar.wait_for(state="visible", timeout=10000)
            
            sidebar.locator(f"[data-testid='{tab}']").click()
            page.wait_for_timeout(1000) # Wait for animation
            
            # Check for hardcoded dark backgrounds
            # bg-slate-950, bg-[#0D0E15], bg-[#0A0B10], bg-black, bg-slate-900
            dark_selectors = [".bg-slate-950", ".bg-\\[\\#0D0E15\\]", ".bg-\\[\\#0A0B10\\]", ".bg-black"]
            for selector in dark_selectors:
                elements = page.locator(selector)
                count = elements.count()
                for i in range(count):
                    if elements.nth(i).is_visible():
                        print(f"FAIL: Found {selector} in light mode on {tab}")
                        results["light_mode"]["hardcoded_dark"].append(f"{tab}: {selector}")
        
        # 2. Audit Dark Mode
        print("Auditing Dark Mode...")
        page.emulate_media(color_scheme="dark")
        page.reload()
        page.wait_for_load_state("networkidle")

        for tab in tabs:
            print(f"Checking {tab} in dark mode...")
            sidebar = page.locator("[data-testid='evidence-sidebar']")
            sidebar.wait_for(state="visible", timeout=10000)
            
            sidebar.locator(f"[data-testid='{tab}']").click()
            page.wait_for_timeout(1000)
            
            # Check for hardcoded light backgrounds
            light_selectors = [".bg-amber-50", ".bg-emerald-50", ".bg-blue-50", ".bg-white"]
            for selector in light_selectors:
                elements = page.locator(selector)
                count = elements.count()
                for i in range(count):
                    if elements.nth(i).is_visible():
                        print(f"FAIL: Found {selector} in dark mode on {tab}")
                        results["dark_mode"]["hardcoded_light"].append(f"{tab}: {selector}")
                    
        browser.close()
    
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    base_url = "http://localhost:3000/evidence-center"
    run_audit(base_url)
