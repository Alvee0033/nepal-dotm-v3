"""Capture both local pages and check the core form flow.

Run after `npm run dev` or `npm run start`.
"""

import os
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as conditions
from selenium.webdriver.support.ui import WebDriverWait


ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "screenshots"
SCREENSHOTS.mkdir(exist_ok=True)

options = Options()
options.add_argument("--headless=new")
options.add_argument("--no-sandbox")
options.add_argument("--window-size=1440,900")

with webdriver.Chrome(options=options) as browser:
    wait = WebDriverWait(browser, 10)
    for route, name in (("/", "landing-local"), ("/licensecheck", "verification-local")):
        browser.get(f"http://localhost:3007{route}")
        wait.until(conditions.visibility_of_element_located((By.ID, "search-heading")))
        browser.save_screenshot(str(SCREENSHOTS / f"{name}.png"))
        assert browser.find_element(By.ID, "search-heading").text == "Smart-Card License Search"

    browser.find_element(By.CSS_SELECTOR, "button[type=submit]").click()
    assert wait.until(conditions.visibility_of_element_located((By.ID, "dob-error")))
    assert browser.find_element(By.ID, "license-error").is_displayed()
    if os.environ.get("DEMO_LICENSE") and os.environ.get("DEMO_DOB"):
        browser.find_element(By.ID, "dob").send_keys(os.environ["DEMO_DOB"])
        browser.find_element(By.ID, "license").send_keys(os.environ["DEMO_LICENSE"])
        browser.find_element(By.ID, "captcha").send_keys("5br4a")
        browser.find_element(By.CSS_SELECTOR, "button[type=submit]").click()
        wait.until(conditions.url_contains("/verify/"))
        assert os.environ["DEMO_LICENSE"] in browser.find_element(By.TAG_NAME, "body").text
        browser.set_window_size(1440, 1300)
        browser.save_screenshot(str(SCREENSHOTS / "demo-verification.png"))

    browser.set_window_size(390, 844)
    browser.get("http://localhost:3007/licensecheck")
    wait.until(conditions.visibility_of_element_located((By.ID, "search-heading")))
    browser.save_screenshot(str(SCREENSHOTS / "verification-mobile-local.png"))
    assert browser.execute_script("return document.documentElement.scrollWidth <= window.innerWidth")

print("Selenium smoke checks passed.")
