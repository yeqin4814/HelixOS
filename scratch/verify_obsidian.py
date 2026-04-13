from playwright.sync_api import sync_playwright
import os

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        print("Navigating to http://localhost:3000/obsidian")
        try:
            page.goto('http://localhost:3000/obsidian')
            page.wait_for_load_state('networkidle')
            
            # Take screenshot of the note list
            screenshot_path = os.path.abspath('obsidian_preview.png')
            page.screenshot(path=screenshot_path)
            print(f"Screenshot saved to {screenshot_path}")
            
            # Check for the Welcome note
            content = page.content()
            if "Welcome" in content:
                print("SUCCESS: Found 'Welcome' note in UI")
            else:
                print("WARNING: 'Welcome' note not found in UI content")
                
        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
