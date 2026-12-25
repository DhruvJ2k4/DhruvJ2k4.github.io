"""Local checks. Install playwright with pip, then run playwright install chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def verify(page, origin):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda res: errors.append(res.url) if res.status >= 400 else None)

    def visit(route):
        page.goto(origin + route)
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), route
        assert page.evaluate("""Array.from(document.links)
            .filter(a => a.pathname === location.pathname && a.hash)
            .every(a => document.getElementById(a.hash.slice(1)))"""), route

    visit("/")
    for i, note in enumerate(["E2", "A2", "D3", "G3", "B3", "E4"]):
        page.locator(f'[data-string="{i}"]').click()
        assert page.locator("#note").inner_text().startswith(note)

    visit("/work/market-data/")
    page.locator("#date").press("End")
    assert page.locator("#price").inner_text() == "₹255"
    page.locator("#date").press("Home")
    assert page.locator("#split").inner_text() == "Unknown"

    visit("/work/squadwriter/")
    page.locator('[data-rev="0"]').click()
    assert page.locator("ins").is_hidden()
    page.locator('[data-rev="2"]').click()
    assert page.locator("del").is_hidden()

    visit("/work/ai-systems/")
    page.locator('[data-query="1"]').click()
    assert "3.5" in page.locator("#trail").inner_text()
    page.locator('[data-judge="1"]').click()
    assert "callback" in page.locator("#verdict").inner_text()

    visit("/work/guitar/")
    page.locator('[data-hz="110"]').click()
    page.locator(".find").click()
    page.wait_for_function("document.querySelector('#slide .say').textContent.includes('A2')")

    visit("/lab/")
    page.locator('[data-model="decision_tree"]').click()
    assert "88 men and 1 woman" in page.locator("#loans .say").inner_text()
    page.locator(".hand button").first.click()
    page.wait_for_function("document.getElementById('letter').textContent === 'D'")
    page.locator('[data-clip="ball"]').click()
    assert "book" in page.locator("#hat .say").inner_text()
    for old, new in [("graph", "work/ai-systems/"), ("slide", "work/guitar/#slide"), ("loans", "lab/#loans")]:
        page.goto(origin + "/#" + old, wait_until="commit")
        page.wait_for_url(origin + "/" + new)
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            for width in (1440, 390, 320, 768, 810):
                tab = browser.new_page(
                    viewport={"width": width, "height": 870},
                    is_mobile=width < 500,
                    has_touch=width < 500,
                    reduced_motion="reduce" if width in (390, 768) else "no-preference",
                )
                verify(tab, f"http://127.0.0.1:{server.server_port}")
                tab.close()
                print(f"Verified at {width}px")
            browser.close()
        server.shutdown()
