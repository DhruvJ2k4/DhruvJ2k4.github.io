"""Local checks. Install playwright with pip, then run playwright install chromium."""

import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def verify(page, origin):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    width, height = page.viewport_size.values()

    def visit(route):
        page.goto(origin + route)
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), route
        missing = page.evaluate("""Array.from(document.links)
            .filter(a => a.host === location.host && a.pathname === location.pathname && a.hash)
            .filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)""")
        assert not missing, (route, missing)
        wrong_tabs = page.evaluate("""() => Array.from(document.links).filter(a => {
            const pageLink = /^https?:$/.test(a.protocol) && !a.hasAttribute('download') &&
                a.href.split('#')[0] !== location.href.split('#')[0];
            const newTab = pageLink && matchMedia('(pointer: fine)').matches;
            return newTab ? a.target !== '_blank' || !a.relList.contains('noopener')
                          : a.target === '_blank';
        }).map(a => a.href)""")
        assert not wrong_tabs, (route, wrong_tabs)
        assert "\u2014" not in page.content(), route
        assert page.locator('link[rel="icon"]').get_attribute("href") == "/img/afterglow.svg"
        assert page.locator(".signature").inner_text() == "Dhruv Jadav"
        assert page.locator('.profiles a[href*="github.com"] svg').count() >= 1
        assert page.locator('.profiles a[href*="linkedin.com"] svg').count() >= 1
        assert not errors, errors

    def panels(n):
        heights = page.locator(".panelPage").evaluate_all(
            "els=>els.map(el=>el.clientHeight)"
        )
        assert heights == [height] * n, (width, heights)
        assert page.evaluate("""() => {
            const snap = getComputedStyle(document.documentElement).scrollSnapType;
            return snap === (matchMedia("(pointer: fine)").matches ? "none" : "y mandatory");
        }""")

    def show(selector):
        page.locator(selector).first.evaluate(
            "el=>el.scrollIntoView({behavior:'instant',block:'start'})"
        )

    def activate(selector, i=0):
        page.locator(selector).nth(i).evaluate("el=>el.click()")

    def slide(selector, val):
        page.locator(selector).evaluate(
            "(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}", val
        )

    def landed(index):
        target = index * height
        page.wait_for_function(
            "y => Math.abs(scrollY - y) < 2", arg=target, timeout=2400
        )
        page.wait_for_timeout(250)
        assert abs(page.evaluate("scrollY") - target) < 2, (index, page.evaluate("scrollY"))
        assert page.locator(".panelPage").nth(index).evaluate(
            "el => Math.abs(el.getBoundingClientRect().top) < 2"
        )

    visit("/")
    panels(8)
    assert page.locator("#hello nav a").all_text_contents() == ["About me", "Work", "Lab"]
    assert page.locator("#contact").count() == 1
    if width == 1440:
        # A notch, a trackpad with trailing momentum and an upward reversal.
        for deltas, target in [
            ((8,), 0),
            ((100, -90), 0),
            ((95,), 1),
            ((110, 85, 44, 22, 12, 6, 2), 2),
            ((-110,), 1),
            ((-1200,), 0),
        ]:
            for delta in deltas:
                page.mouse.wheel(0, delta)
                page.wait_for_timeout(30)
            landed(target)
        # Keep the pointer still over the demos. Continuous two-finger input
        # must travel through multiple panels without waiting for a gap.
        page.mouse.move(760, 420)
        page.evaluate("""() => {
            window.wheels = [];
            window.addEventListener("wheel", e => wheels.push(e.defaultPrevented), {passive:true});
        }""")
        # A trace of sideways movement over the guitar must not trap a swipe.
        show("#open")
        page.mouse.wheel(1, 94)
        landed(3)
        page.mouse.wheel(-1, -94)
        landed(2)
        page.mouse.wheel(1, -94)
        landed(1)
        show("#hello")
        for direction, target in [(1, 2), (1, 4), (-1, 2), (-1, 0)]:
            for _ in range(12):
                page.mouse.wheel(0, direction * 150)
                page.wait_for_timeout(18)
            landed(target)
        assert page.evaluate("wheels.length > 0 && !wheels.some(Boolean)")

        # A fresh gesture can reverse a landing before the animation ends.
        page.mouse.wheel(0, 100)
        page.wait_for_function("scrollY > 410")
        page.mouse.wheel(0, -240)
        landed(0)
        page.keyboard.press("PageDown")
        landed(1)
        page.keyboard.press("PageUp")
        landed(0)
        show("#hello")
        page.locator(".handset").hover()
        page.wait_for_selector(".art.scan")
        assert (
            page.locator(".print").evaluate("e=>getComputedStyle(e).transitionDuration")
            == "0s"
        )
    if width == 390:
        client = page.context.new_cdp_session(page)
        # The page follows the finger while held. After release even a short
        # drag should ease to the adjacent panel, without a second page jump.
        for index, selector in [(0, "#hello"), (2, "#open"), (5, "#pages")]:
            show(selector)
            for direction in (1, -1):
                before = page.evaluate("scrollY")
                for k in range(9):
                    client.send(
                        "Input.dispatchTouchEvent",
                        {
                            "type": "touchStart" if k == 0 else "touchMove",
                            "touchPoints": [
                                {"x": 160, "y": 425 + direction * (96 - 24 * k)}
                            ],
                        },
                    )
                    page.wait_for_timeout(18)
                if index == 5 and direction == -1:
                    # Release with momentum, then check for a late second jump.
                    client.send(
                        "Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}
                    )
                    landed(index)
                    continue
                page.wait_for_timeout(160)
                stopped = page.evaluate("scrollY")
                assert 120 < direction * (stopped - before) < 210, (selector, before, stopped)
                client.send(
                    "Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}
                )
                landed(index + (direction == 1))
        show("#hello")
        page.locator('#hello nav a[href="#open"]').tap()
        landed(2)
    for panel, slug in [
        ("open", "guitar"),
        ("market", "market-data"),
        ("calls", "conversation-lab"),
        ("pages", "ai-systems"),
    ]:
        target = "/work/" + slug + "/"
        assert page.locator(f"#{panel} h2 a").get_attribute("href") == target
        if panel != "open":
            assert (
                page.locator(f"#{panel} .edge a").first.get_attribute("href") == target
            )
            assert page.locator(f"#{panel} .low a").get_attribute("href") == target
    assert (
        page.locator('#hello a[href*="/work/"], #notes a[href*="/work/"]').count() == 0
    )
    assert page.locator('a[href="/Dhruv-Jadav.pdf"]').count() == 2
    assert page.locator("#hello .profiles a").count() == 3
    assert (
        page.locator('#hello a[href^="mailto:"], #hello a[href^="tel:"]').count() == 0
    )
    assert page.locator(".handset").evaluate(
        "e=>e.getBoundingClientRect().bottom >= e.closest('section').getBoundingClientRect().bottom"
    )
    for i in range(3):
        activate(".topics button", i)
        assert page.inner_text("#sheetNo").startswith("0" + str(i + 1))
        panels(8)
    if width in (1440, 320):
        for panel, slug in [
            ("open", "guitar"),
            ("market", "market-data"),
            ("calls", "conversation-lab"),
            ("pages", "ai-systems"),
        ]:
            show(f"#{panel}")
            title = page.locator(f"#{panel} h2 a")
            if width == 1440:
                with page.expect_popup() as opened:
                    title.click()
                article = opened.value
                assert page.url == origin + "/"
                assert article.evaluate("window.opener === null")
            else:
                title.tap()
                article = page
            article.wait_for_url(f"**/work/{slug}/")
            assert article.locator(".byline a").get_attribute("href") == "/#" + panel
            if article == page:
                visit("/")
            else:
                article.close()
    show("#open")
    if width in (390, 1440):
        page.wait_for_timeout(1700)
        assert page.inner_text("#open .say") == "Touch a string"
        assert page.evaluate("Demos.list[0].demo.big()") == ""
    page.locator(".controls button").nth(1).focus()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    assert "Fret 1" in page.inner_text("#who")
    page.locator(".controls button").nth(1).blur()
    for i, n in enumerate([1, 5, 5, 10, 30]):
        activate("#actions button", i)
        assert int(page.inner_text("#units")) == n
        assert page.inner_text("#price").endswith("= ₹100")
        panels(8)
    for i, label in enumerate(
        ["Callback agreed", "Awaiting consent", "Time requested", "Do not call"]
    ):
        activate(".choices button", i)
        assert page.inner_text("#outcome") == label
        panels(8)
    show("#pages")
    assert page.locator(".node").count() == 10
    if page.evaluate("CSS.supports('animation-timeline: view()')"):
        reduce = page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        assert page.locator(".network").evaluate(
            "el => getComputedStyle(el).animationName"
        ) == ("none" if reduce else "rise")
    answers = set()
    for i in range(10):
        node = page.locator(".node").nth(i)
        node.locator("span").click()
        assert node.get_attribute("aria-pressed") == "true"
        assert page.locator(".node.linked").count() == 3
        assert page.inner_text("#relation").startswith(node.inner_text() + " → ")
        assert (
            page.locator("#paperSection")
            .get_attribute("href")
            .startswith("https://arxiv.org/pdf/1706.03762#page=")
        )
        answers.add(page.inner_text("#answer"))
        panels(8)
    assert len(answers) == 10
    activate("#nextPath")
    assert page.inner_text("#relation") == "Order → Position → Embedding"
    page.locator(".node").first.focus()
    page.keyboard.press("ArrowLeft")
    assert page.inner_text("#relation").startswith("Translation")
    assert page.locator("#objects>a").count() == 6
    assert page.locator("#objects>a").last.get_attribute("href") == "/lab/#loans"
    assert (
        page.locator("#print-squadwriter").get_attribute("href") == "/work/squadwriter/"
    )
    assert page.locator("#print-queries").get_attribute("href") == "/sketches/queries/"
    visit("/lab/")
    panels(3)
    if width == 1440:
        page.mouse.wheel(0, 95)
        landed(1)
        page.mouse.wheel(0, -95)
        landed(0)
    activate("#frames button")
    assert "Happy 4" in page.inner_text("#tally")
    activate("#fingers button", 3)
    page.wait_for_function("document.getElementById('letter').textContent==='Letter W'")
    activate("#signs .switch button", 1)
    panels(3)
    show("#signs")
    page.wait_for_function("document.querySelector('#signed').width>0")
    for i, word in enumerate(["BOOK", "HELLO", "HAT", "PLAY"]):
        activate(".wordKeys button", i)
        slide("#frame", 1)
        before = page.locator("#signed").evaluate("c=>c.toDataURL()")
        slide("#frame", 5)
        assert before != page.locator("#signed").evaluate("c=>c.toDataURL()")
        assert word in page.inner_text("#instruction")
        panels(3)
    assert page.inner_text("#frameNo") == "05"
    assert page.inner_text("#women") == page.inner_text("#men")
    activate("#loans .switch button", 1)
    assert page.inner_text("#women") != page.inner_text("#men")
    slide("#votes", 4)
    assert page.inner_text("#count") == "4 / 5"
    panels(3)
    for slug in [
        "guitar",
        "market-data",
        "conversation-lab",
        "ai-systems",
        "squadwriter",
    ]:
        visit("/work/" + slug + "/")
        assert (
            page.evaluate("getComputedStyle(document.documentElement).scrollSnapType")
            == "none"
        )
        assert page.locator(".byline a").inner_text() == "← Back"
        if slug == "guitar":
            slide("#cents", 0)
            assert "In tune" in page.inner_text("#direction")
            activate("[data-hz]", 2)
            activate(".find")
            assert page.locator("table tbody tr").count() == 3
        if slug == "market-data":
            slide("#date", 4)
            assert page.inner_text("#daily") == "+0.39%"
            assert page.inner_text("#holding") == "₹510"
        if slug == "conversation-lab":
            activate(".choices button", 3)
            assert "record" in page.inner_text("#reason")
            assert page.inner_text("#numRuns") == "48"
            slide("#reps", 5)
            assert page.inner_text("#numRuns") == "80"
        if slug == "ai-systems":
            assert page.locator(".flowbox").count() == 7
            for i in range(7):
                activate(".flowbox", i)
                assert page.inner_text("#stepNo") == str(i + 1) + " / 7"
            activate("#nextStep")
            assert page.inner_text("#stepNo") == "1 / 7"
            activate("#prevStep")
            assert page.inner_text("#stepNo") == "7 / 7"
            for index, count, claim in [
                (1, 1, "Only passage A"),
                (0, 2, "No passages"),
                (1, 1, "Only passage B"),
                (0, 0, "Both passages"),
            ]:
                activate("#bridge button", index)
                assert page.inner_text("#claim strong") == claim
                assert page.locator("#bridge .hop.missing").count() == count
        if slug == "squadwriter":
            activate("[data-rev]", 2)
            assert page.locator("#revision del").is_hidden()
    for slug in ["queries", "logistic", "pixels", "research"]:
        visit("/sketches/" + slug + "/")
        assert page.locator(".minitest output").inner_text()
    page.goto(origin + "/lab/#hat")
    page.wait_for_selector("#words", state="visible")
    page.wait_for_function(
        "Math.abs(document.getElementById('signs').getBoundingClientRect().top)<2"
    )
    page.goto(origin + "/#work")
    page.wait_for_url("**/#open")
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=ROOT)
    ) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            for width, height in [
                (390, 844),
                (1440, 900),
                (320, 568),
                (768, 1024),
                (1280, 720),
                (844, 390),
                (375, 667),
            ]:
                tab = browser.new_page(
                    viewport={"width": width, "height": height},
                    is_mobile=width < 500,
                    has_touch=width < 500,
                    reduced_motion="reduce" if width in (320, 768) else "no-preference",
                )
                tab.set_default_timeout(8000)
                verify(tab, f"http://127.0.0.1:{server.server_port}")
                tab.close()
                print(f"Verified at {width}px")
            browser.close()
        server.shutdown()
