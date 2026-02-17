from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            page.goto('http://localhost:3000/marketplace')
            page.wait_for_load_state('networkidle')
            page.screenshot(path='/Users/qin/Projects/DSDG OS/unified-cdo-os/test-results/marketplace_debug.png', full_page=True)
            print("Screenshot saved to test-results/marketplace_debug.png")
            
            # Print placeholders to console for inspection
            placeholders = [input.get_attribute('placeholder') for input in page.locator('input').all()]
            print(f"Found input placeholders: {placeholders}")
            
        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
