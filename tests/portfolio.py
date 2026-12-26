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
    page.on(
        "response", lambda res: errors.append(res.url) if res.status >= 400 else None
    )

    def visit(route):
        page.goto(origin + route)
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), route
        assert page.evaluate("""Array.from(document.links)
            .filter(a => a.pathname === location.pathname && a.hash)
            .every(a => document.getElementById(a.hash.slice(1)))"""), route

    visit("/")
    page.add_style_tag(content="html{scroll-behavior:auto!important}")
    page.locator("#inspect").click()
    assert page.get_attribute("#inspect", "aria-pressed") == "true"
    page.locator(".topics button").nth(1).click()
    assert "112" in page.inner_text("#after")
    page.locator("#sound").click()
    for i, note in enumerate(["E2", "A2", "D3", "G3", "B3", "E4"]):
        page.locator(".controls button").nth(i).click()
        page.wait_for_function(
            "note => document.querySelector('.say').textContent.includes(note)",
            arg=note,
        )
    if page.viewport_size["width"] > 700:
        page.keyboard.press("End")
        page.keyboard.press("Enter")
        page.wait_for_function(
            "document.querySelector('.say').textContent.includes('E5')"
        )
    for i, (price, count) in enumerate(
        [("100.00", 1), ("20.00", 5), ("20.00", 5), ("10.00", 10), ("3.33", 30)]
    ):
        page.locator("#actions button").nth(i).click()
        assert page.inner_text("#price") == "₹" + price
        assert int(page.inner_text("#units")) == count
        assert page.locator(".slips i").count() == count - 1
    page.locator("#advance").click()
    assert page.inner_text("#price") == "₹100.00"
    page.locator("#day").click()
    assert "MON" in page.inner_text("#book")
    page.locator("#retry").click()
    assert "THU" in page.inner_text("#book")
    page.locator("#thread").click()
    assert "foreign key" in page.inner_text("#claim")
    page.locator("#thread").click()
    assert "foreign key" not in page.inner_text("#claim")
    assert page.locator(".printpiece").count() == 9
    for button in page.locator(".printpiece").all():
        button.click()
        assert page.locator("dialog").is_visible()
        assert (
            page.locator("#detail a")
            .first.get_attribute("href")
            .startswith("https://github.com/DhruvJ2k4/")
        )
        if page.locator(".minitest").count():
            text = page.inner_text(".minitest output")
            if page.locator(".minitest input").count():
                page.locator(".minitest input").first.press("Home")
            else:
                page.locator(".minitest button").last.click()
            assert text != page.inner_text(".minitest output")
        page.keyboard.press("Escape")
    page.locator("#refs").click()
    assert page.locator('dialog a[href*="open-ui"]').count() == 2
    page.locator(".close").click()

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
    visit("/work/conversation-lab/")
    page.locator("#retry").click()
    assert "THU" in page.inner_text("#book")
    page.locator('[data-judge="1"]').click()
    assert "callback" in page.locator("#verdict").inner_text()

    visit("/work/guitar/")
    page.locator('[data-hz="110"]').click()
    page.locator(".find").click()
    page.wait_for_function(
        "document.querySelector('#slide .say').textContent.includes('A2')"
    )

    visit("/lab/")
    page.locator('[data-model="decision_tree"]').click()
    assert "88 men and 1 woman" in page.locator("#loans .say").inner_text()
    page.locator(".hand button").first.click()
    page.wait_for_function("document.getElementById('letter').textContent === 'D'")
    page.locator('[data-clip="ball"]').click()
    assert "book" in page.locator("#hat .say").inner_text()
    for old, new in [
        ("graph", "work/ai-systems/"),
        ("slide", "work/guitar/#slide"),
        ("loans", "lab/#loans"),
    ]:
        page.goto(origin + "/#" + old, wait_until="commit")
        page.wait_for_url(origin + "/" + new)
    page.goto(origin + "/work/ai-systems/#conversation", wait_until="commit")
    page.wait_for_url(origin + "/work/conversation-lab/#conversation")
    page.goto(origin + "/#print-logistic")
    page.locator(".minitest output").wait_for()
    assert "threshold" in page.inner_text(".minitest output")
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=ROOT)
    ) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            for width in (1440, 390, 320, 768, 810, 1280):
                tab = browser.new_page(
                    viewport={"width": width, "height": 870},
                    is_mobile=width < 500,
                    has_touch=width < 500,
                    reduced_motion="reduce" if width in (390, 768) else "no-preference",
                )
                tab.set_default_timeout(8000)
                verify(tab, f"http://127.0.0.1:{server.server_port}")
                tab.close()
                print(f"Verified at {width}px")
            browser.close()
        server.shutdown()
