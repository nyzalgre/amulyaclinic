"""
End-to-end tests against a running local stack (see scripts/test-local.sh).
Covers public pages, links, redirects, images, forms + persistence, admin auth/roles,
CRUD across content types, CSV export and responsive screenshots.
"""
import asyncio, os, re, subprocess, sys, time, struct, zlib
from pathlib import Path
from playwright.async_api import async_playwright, expect

APP = os.environ.get("APP_URL", "http://localhost:3200")
DB = os.environ.get("LOCAL_DB_NAME", "amulya_test")
SHOTS = Path(os.environ.get("SHOTS_DIR", "/tmp/amulya-shots")); SHOTS.mkdir(parents=True, exist_ok=True)
ADMIN = ("admin@amulya.test", "correct-horse-battery-staple")
results: list[tuple[str, bool, str]] = []

def sql(q: str) -> str:
    return subprocess.run(["psql", "-d", DB, "-X", "-At", "-c", q], capture_output=True, text=True, check=True).stdout.strip()

def record(name, ok, detail=""):
    results.append((name, ok, detail)); print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""), flush=True)

# Playwright discourages "networkidle": Next.js keeps low-priority prefetch and cache
# revalidation requests in the background, so pages wait for "load" plus hydration instead.
async def check(name, coro):
    try:
        detail = await coro
        record(name, True, detail or "")
    except Exception as e:  # noqa: BLE001
        record(name, False, f"{type(e).__name__}: {str(e)[:300]}")

PUBLIC = ["/guides", "/guides/preparing-for-your-consultation", "/image-credits", "/", "/treatments", "/treatments/rhinoplasty", "/treatments/gynecomastia-surgery", "/about", "/dr-charanjeev-sobti",
          "/articles", "/book-appointment", "/contact", "/faqs", "/privacy-policy", "/terms-and-conditions", "/medical-disclaimer"]

def tiny_png() -> bytes:
    w, h = 64, 48
    raw = b"".join(b"\x00" + bytes([16, 48, 42]) * w for _ in range(h))
    def chunk(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        console_errors: list[str] = []
        page.on("console", lambda m: console_errors.append(f"{page.url}: {m.text}") if m.type == "error" else None)
        req = ctx.request

        print("Public pages")
        async def public_pages():
            for path in PUBLIC:
                r = await page.goto(APP + path, wait_until="load")
                assert r and r.status == 200, f"{path} → {r.status if r else 'no response'}"
                assert await page.locator("h1").count() == 1, f"{path} should have exactly one h1"
                assert (await page.title()).strip(), f"{path} missing <title>"
                canon = await page.locator('link[rel="canonical"]').get_attribute("href")
                assert canon and canon.endswith(path.rstrip("/")) or path == "/", f"{path} canonical {canon}"
                desc = await page.locator('meta[name="description"]').get_attribute("content")
                assert desc and len(desc) > 50, f"{path} meta description"
            return f"{len(PUBLIC)} pages, one h1 each, titles/canonicals/descriptions present"
        await check("Every public page renders with correct metadata", public_pages())

        async def all_treatment_pages():
            slugs = sql("select slug from public.treatments where status='published'").split("\n")
            for s in slugs:
                r = await req.get(f"{APP}/treatments/{s}")
                assert r.status == 200, f"{s} → {r.status}"
            draft = await req.get(f"{APP}/treatments/midface-thread-lift")
            assert draft.status == 404, "draft treatment must not be public"
            return f"{len(slugs)} treatment pages OK; draft hidden (404)"
        await check("All treatment pages load; drafts are hidden", all_treatment_pages())

        async def links():
            seen, bad = set(), []
            for path in PUBLIC:
                await page.goto(APP + path, wait_until="domcontentloaded")
                hrefs = await page.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))")
                for h in hrefs:
                    if h and h.startswith("/") and not h.startswith("//"):
                        seen.add(h.split("#")[0] or "/")
            for h in sorted(seen):
                r = await req.get(APP + h, max_redirects=0)
                if r.status != 200: bad.append(f"{h}={r.status}")
            assert not bad, ", ".join(bad)
            return f"{len(seen)} unique internal links all return 200"
        await check("Navigation and internal links", links())

        async def redirects():
            pairs = [("/gynecomastia-surgery-in-delhi-ncr/", "/treatments/gynecomastia-surgery"),
                     ("/cleft-lip-and-palate-surgery-in-pate-nagar-delhi/", "/treatments/cleft-lip-and-palate-surgery"),
                     ("/about-us", "/about"), ("/contact-us/", "/contact"), ("/blogs", "/articles"), ("/result-gallery/", "/treatments"),
                     ("/facial-liposculpture-sculpting/", "/articles/facial-liposculpture-sculpting-your-best-profile")]
            for old, new in pairs:
                r = await req.get(APP + old, max_redirects=0)
                loc = r.headers.get("location", "")
                if r.status in (307, 308) and loc.rstrip("/").endswith(old.rstrip("/")):  # trailing-slash normalisation hop
                    r = await req.get(APP + old.rstrip("/"), max_redirects=0); loc = r.headers.get("location", "")
                assert r.status in (301, 308) and loc.endswith(new), f"{old} → {r.status} {loc}"
            return f"{len(pairs)} legacy URLs permanently redirect"
        await check("Legacy WordPress URLs redirect permanently", redirects())

        async def not_found():
            r = await page.goto(APP + "/this-does-not-exist", wait_until="domcontentloaded")
            assert r.status == 404
            await expect(page.get_by_role("heading", level=1)).to_contain_text("moved")
            return "custom 404 with status 404"
        await check("Custom 404 page", not_found())

        async def seo_files():
            sm = await (await req.get(APP + "/sitemap.xml")).text()
            assert "/treatments/rhinoplasty" in sm and "midface-thread-lift" not in sm
            rb = await (await req.get(APP + "/robots.txt")).text()
            assert "Disallow: /admin" in rb
            home = await (await req.get(APP + "/")).text()
            assert '"@type":"MedicalClinic"' in home and "openingHours" not in home
            hdr = (await req.get(APP + "/")).headers
            assert "content-security-policy" in hdr and hdr.get("x-frame-options") == "DENY"
            return "sitemap, robots, JSON-LD and security headers"
        await check("Sitemap, robots.txt, structured data, security headers", seo_files())

        async def marketing_extras():
            r = await req.get(APP + "/og?title=Rhinoplasty&img=profile")
            assert r.status == 200 and r.headers["content-type"].startswith("image/png"), r.status
            r = await req.get(APP + "/og?title=x&img=../../etc/passwd")
            assert r.status == 200, "unknown pictures must fall back, not error"
            r = await req.get(APP + "/llms.txt")
            body = await r.text()
            assert r.status == 200 and "Amulya Clinic" in body and "/treatments/rhinoplasty" in body
            sm = await (await req.get(APP + "/sitemap.xml")).text()
            assert "/guides/how-to-check-a-plastic-surgeons-qualifications" in sm, "guides missing from sitemap"
            await page.goto(APP + "/treatments/rhinoplasty", wait_until="load")
            og = await page.locator('meta[property="og:image"]').first.get_attribute("content")
            assert "/og?" in og, og
            ld = await page.eval_on_selector_all('script[type="application/ld+json"]', "els => els.map(e => e.textContent).join(' ')")
            assert "MedicalWebPage" in ld and "MedicalProcedure" in ld
            await page.goto(APP + "/faqs", wait_until="load")
            ld = await page.eval_on_selector_all('script[type="application/ld+json"]', "els => els.map(e => e.textContent).join(' ')")
            assert "FAQPage" in ld
            return "share images, llms.txt, guides in sitemap, procedure and FAQ schema"
        await check("Marketing extras (share images, llms.txt, schema)", marketing_extras())

        async def images():
            broken = []
            for path in ["/", "/dr-charanjeev-sobti", "/about", "/treatments/rhinoplasty"]:
                await page.goto(APP + path, wait_until="load")
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await page.wait_for_timeout(800)
                bad = await page.eval_on_selector_all("img", "els => els.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)")
                missing_alt = await page.eval_on_selector_all("img:not([alt])", "els => els.length")
                broken += bad
                assert missing_alt == 0, f"{path} has images without alt"
            assert not broken, broken
            return "all images load and have alt attributes"
        await check("Image loading and alt text", images())

        print("Forms")
        async def appointment_validation():
            await page.goto(APP + "/book-appointment?treatment=rhinoplasty", wait_until="load")
            assert await page.locator("select[name=treatment]").input_value() == "rhinoplasty"
            await page.wait_for_timeout(1300)
            await page.get_by_role("button", name="Send enquiry").click()
            await expect(page.locator("text=Please check the highlighted fields.")).to_be_visible()
            await expect(page.locator("text=Please enter your full name.")).to_be_visible()
            await expect(page.locator("text=Please confirm you have read the privacy notice.")).to_be_visible()
            return "server-side validation messages shown"
        await check("Appointment form validation", appointment_validation())

        async def appointment_submit():
            # Arrive through a tracked campaign link first, so the enquiry should carry its source
            await page.goto(APP + "/?utm_source=e2e_test&utm_medium=social&utm_campaign=launch", wait_until="load")
            await page.wait_for_timeout(500)
            await page.goto(APP + "/book-appointment?treatment=rhinoplasty", wait_until="load")
            await page.fill("input[name=fullName]", "E2E Test Patient")
            await page.fill("input[name=phone]", "+91 98765 43210")
            await page.fill("input[name=email]", "e2e@example.com")
            await page.fill("input[name=preferredDate]", time.strftime("%Y-%m-%d", time.localtime(time.time() + 86400 * 5)))
            await page.locator("label:has-text('Morning')").click()
            await page.fill("textarea[name=message]", "Please call after 5pm.")
            await page.check("input[name=privacyAck]")
            await page.wait_for_timeout(1300)
            await page.get_by_role("button", name="Send enquiry").click()
            await expect(page.locator("text=This is not yet a confirmed appointment.")).to_be_visible(timeout=10000)
            ref = (await page.locator("strong:has-text('APT-')").inner_text()).strip()
            row = sql(f"select full_name||'|'||phone||'|'||treatment_slug||'|'||time_preference||'|'||status from public.appointment_enquiries where reference='{ref}'")
            assert row == "E2E Test Patient|+919876543210|rhinoplasty|morning|new", row
            attr = sql(f"select concat_ws('|', attribution->>'utm_source', attribution->>'utm_campaign', public.enquiry_channel(attribution)) from public.appointment_enquiries where reference='{ref}'")
            assert attr == "e2e_test|launch|Social", attr
            return f"saved {ref} to the database"
        await check("Appointment enquiry submits and persists", appointment_submit())

        async def contact_submit():
            await page.goto(APP + "/contact", wait_until="load")
            await page.fill("input[name=fullName]", "E2E Contact")
            await page.fill("input[name=email]", "contact@example.com")
            await page.fill("textarea[name=message]", "Do you have parking nearby?")
            await page.check("input[name=privacyAck]")
            await page.wait_for_timeout(1300)
            await page.get_by_role("button", name="Send message").click()
            await expect(page.locator("text=your message has been sent")).to_be_visible(timeout=10000)
            n = sql("select count(*) from public.contact_enquiries where full_name='E2E Contact'")
            assert n == "1", n
            return "saved to the database"
        await check("Contact form submits and persists", contact_submit())

        async def bot_trap():
            before = sql("select count(*) from public.appointment_enquiries")
            await page.goto(APP + "/book-appointment", wait_until="load")
            await page.fill("input[name=fullName]", "Fast Bot"); await page.fill("input[name=phone]", "9876543210")
            await page.fill("input[name=email]", "bot@example.com"); await page.check("input[name=privacyAck]")
            await page.evaluate("document.querySelector('input[name=startedAt]').value = String(Date.now())")
            await page.get_by_role("button", name="Send enquiry").click()  # submitted "instantly" → time-trap
            await page.wait_for_timeout(1500)
            assert sql("select count(*) from public.appointment_enquiries") == before, "bot submission was stored"
            return "instant submissions are discarded"
        await check("Anti-spam time trap", bot_trap())

        print("Admin")
        async def admin_guard():
            r = await req.get(APP + "/admin/appointments", max_redirects=0)
            assert r.status in (302, 307) and "/admin/login" in r.headers["location"]
            r2 = await req.get(APP + "/admin/appointments/export", max_redirects=0)
            assert r2.status in (302, 307, 403)
            await page.goto(APP + "/admin/login")
            await page.fill("#email", ADMIN[0]); await page.fill("#password", "wrong-password")
            await page.get_by_role("button", name="Sign in").click()
            await expect(page.locator("text=Incorrect email or password.")).to_be_visible()
            return "unauthenticated access redirected; wrong password rejected"
        await check("Admin is private", admin_guard())

        async def admin_login():
            await page.fill("#email", ADMIN[0]); await page.fill("#password", ADMIN[1])
            await page.get_by_role("button", name="Sign in").click()
            await page.wait_for_url(APP + "/admin")
            await expect(page.locator("text=New appointment enquiries")).to_be_visible()
            cookies = await ctx.cookies()
            auth = [c for c in cookies if c["name"].startswith("sb-")]
            assert auth and all(c["httpOnly"] for c in auth), "session cookies must be httpOnly"
            return "dashboard with statistics; httpOnly session cookies"
        await check("Admin login", admin_login())

        async def enquiry_management():
            await page.goto(APP + "/admin/appointments?q=E2E")
            await page.get_by_role("link", name="E2E Test Patient").click()
            await page.select_option("#status", "contacted")
            await page.fill("#staffNotes", "Called, will confirm Thursday.")
            await page.get_by_role("button", name="Save").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            assert sql("select status||'|'||staff_notes from public.appointment_enquiries where full_name='E2E Test Patient'") == "contacted|Called, will confirm Thursday."
            await page.goto(APP + "/admin/appointments?status=contacted")
            await expect(page.get_by_role("link", name="E2E Test Patient")).to_be_visible()
            csv = await (await req.get(APP + "/admin/appointments/export?status=contacted")).text()
            assert "Reference" in csv and "E2E Test Patient" in csv
            return "search, status update, notes, filter and CSV export"
        await check("Enquiry status management, search and CSV", enquiry_management())

        async def treatment_crud():
            tid = sql("select id from public.treatments where slug='blepharoplasty'")
            await page.goto(f"{APP}/admin/treatments/{tid}")
            await page.fill("textarea[name=summary]", "Eyelid surgery for excess skin or puffiness of the eyelids.")
            await page.select_option("select[name=reviewStatus]", "approved")
            await page.get_by_role("button", name="Save treatment").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            await page.goto(APP + "/treatments/blepharoplasty", wait_until="load")
            await expect(page.get_by_role("heading", name="What the treatment involves")).to_be_visible()
            await expect(page.locator("text=Eyelid surgery for excess skin or puffiness of the eyelids.").first).to_be_visible()
            # create + delete
            await page.goto(APP + "/admin/treatments/new")
            await page.fill("input[name=title]", "E2E Temporary Treatment"); await page.fill("input[name=slug]", "e2e-temporary-treatment")
            await page.fill("textarea[name=summary]", "Temporary test entry."); await page.select_option("select[name=status]", "published")
            await page.get_by_role("button", name="Save treatment").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            assert (await req.get(APP + "/treatments/e2e-temporary-treatment")).status == 200
            page.once("dialog", lambda d: asyncio.ensure_future(d.accept()))
            await page.get_by_role("button", name="Delete treatment").click()
            await page.wait_for_url(re.compile(r".*/admin/treatments\?saved=.*"))
            assert sql("select count(*) from public.treatments where slug='e2e-temporary-treatment'") == "0"
            return "edit + clinical approval visible publicly; create and delete"
        await check("Treatment CRUD and clinical approval", treatment_crud())

        async def article_publish():
            aid = sql("select id from public.articles where slug='female-hair-transplants-in-delhi-why-its-more-complex-than-mens-surgery'")
            await page.goto(f"{APP}/admin/articles/{aid}")
            await page.select_option("select[name=reviewStatus]", "approved")
            await page.get_by_role("button", name="Save article").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            await page.goto(APP + "/articles", wait_until="load")
            await expect(page.locator("text=Female Hair Transplants").first).to_be_visible()
            r = await page.goto(APP + "/articles/female-hair-transplants-in-delhi-why-its-more-complex-than-mens-surgery")
            assert r.status == 200
            await expect(page.locator("text=Diffuse Thinning").first).to_be_visible()
            pending = await req.get(APP + "/articles/the-puffy-nipple-surgery-how-we-fix-it-without-major-scarring")
            assert pending.status == 404, "unapproved article must not be public"
            return "approved article published; unapproved stays hidden"
        await check("Article publishing workflow", article_publish())

        async def content_edit():
            await page.goto(APP + "/admin/content/home.hero")
            heading = page.locator("label:has-text('Heading') input").first
            await heading.fill("Considered surgery, explained with real care.")
            await page.get_by_role("button", name="Save content").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            await page.goto(APP + "/", wait_until="domcontentloaded")
            await expect(page.get_by_role("heading", level=1)).to_contain_text("real")
            return "homepage copy edited without code"
        await check("Website content editing", content_edit())

        async def settings_edit():
            await page.goto(APP + "/admin/settings")
            await page.get_by_role("button", name="Add timings").click()
            await page.locator("input[name=hours_days]").last.fill("Monday – Saturday (test)")
            await page.locator("input[name=hours_hours]").last.fill("By appointment")
            await page.get_by_role("button", name="Save settings").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            await page.goto(APP + "/contact", wait_until="load")
            await expect(page.locator("text=Monday – Saturday (test): By appointment")).to_be_visible()
            return "opening hours shown on contact page"
        await check("Clinic settings editing", settings_edit())

        async def doctor_edit():
            await page.goto(APP + "/admin/doctor")
            await page.locator("input[name=qual_verified]").first.check()
            await page.get_by_role("button", name="Save profile").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            t = time.time()
            await page.goto(APP + "/dr-charanjeev-sobti", wait_until="domcontentloaded")
            await expect(page.locator("text=Qualifications")).to_be_visible()
            assert time.time() - t < 8, f"doctor page took {time.time() - t:.1f}s after revalidation"
            await expect(page.locator("p:text-is('MBBS')")).to_be_visible()
            return "verified qualification appears publicly"
        await check("Doctor profile verification", doctor_edit())

        async def media_upload():
            p_png = Path("/tmp/e2e-upload.png"); p_png.write_bytes(tiny_png())
            await page.goto(APP + "/admin/media")
            await page.set_input_files("#file", str(p_png))
            await page.fill("input[name=alt]", "E2E test swatch")
            await page.get_by_role("button", name="Upload").click()
            await expect(page.locator("text=Image uploaded.")).to_be_visible()
            url = sql("select public_url from public.media where alt_text='E2E test swatch'")
            r = await req.get(url); assert r.status == 200 and r.headers["content-type"] == "image/png"
            fake = Path("/tmp/e2e-fake.png"); fake.write_text("<script>alert(1)</script>")
            await page.set_input_files("#file", str(fake)); await page.fill("input[name=alt]", "Fake image")
            await page.get_by_role("button", name="Upload").click()
            await expect(page.locator("text=Only JPEG, PNG, WebP or AVIF images are allowed.")).to_be_visible()
            return "upload stored + served; non-image rejected by magic-byte check"
        await check("Media upload and file-type restriction", media_upload())

        async def seo_edit():
            await page.goto(APP + "/admin/seo")
            form = page.locator("form:has(input[name=path][value='/faqs'])")
            await form.locator("input[name=title]").fill("Clinic FAQs — Amulya Clinic Delhi")
            await form.get_by_role("button", name="Save").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            await page.goto(APP + "/faqs")
            assert "Clinic FAQs — Amulya Clinic Delhi" in await page.title()
            return "SEO title override applied"
        await check("SEO title editing", seo_edit())

        async def campaign_links():
            await page.goto(APP + "/admin/campaign-links")
            await expect(page.get_by_role("heading", name="Campaign links and QR codes")).to_be_visible()
            await page.select_option("#cl-where", "gbp")
            await page.fill("#cl-campaign", "Launch Week")
            await expect(page.locator("text=utm_source=google_business&utm_medium=organic&utm_campaign=launch_week")).to_be_visible()
            await expect(page.locator("[role=img] svg")).to_be_visible()
            await page.goto(APP + "/admin")
            await expect(page.locator("text=Where enquiries come from")).to_be_visible()
            await expect(page.locator("text=Social").first).to_be_visible()
            return "tracked link + QR built; dashboard shows enquiry sources"
        await check("Campaign links and enquiry sources", campaign_links())

        async def approvals():
            await page.goto(APP + "/admin/approvals")
            card = page.locator("section:has-text('Confirm consultation timings')")
            await card.locator("input[name=note]").fill("Hours added in settings.")
            await card.get_by_role("button", name="Mark resolved").click()
            await expect(page.locator("text=Changes saved.")).to_be_visible()
            assert sql("select status from public.approval_items where title='Confirm consultation timings'") == "resolved"
            return "approval item resolved with note"
        await check("Approval items workflow", approvals())

        async def roles():
            await page.goto(APP + "/admin/users")
            await page.fill("input[name=fullName]", "Front Desk Tester"); await page.fill("input[name=email]", "desk@amulya.test")
            await page.fill("input[name=password]", "front-desk-password-123")
            await page.get_by_role("button", name="Create account").click()
            await expect(page.locator("text=Account created for desk@amulya.test")).to_be_visible()
            ctx2 = await browser.new_context(); p2 = await ctx2.new_page()
            await p2.goto(APP + "/admin/login"); await p2.fill("#email", "desk@amulya.test"); await p2.fill("#password", "front-desk-password-123")
            await p2.get_by_role("button", name="Sign in").click(); await p2.wait_for_url(APP + "/admin")
            await p2.goto(APP + "/admin/treatments"); await p2.wait_for_url(re.compile(r".*/admin\?denied=1"))
            await expect(p2.locator("text=does not have access")).to_be_visible()
            nav = await p2.locator("aside nav").inner_text()
            assert "Treatments" not in nav and "Appointment enquiries" in nav
            await p2.goto(APP + "/admin/appointments"); await expect(p2.get_by_role("link", name="E2E Test Patient")).to_be_visible()
            await ctx2.close()
            return "front desk sees enquiries only; content sections denied"
        await check("Role-based authorisation", roles())

        async def audit():
            await page.goto(APP + "/admin/audit")
            await expect(page.locator("td:has-text('treatments')").first).to_be_visible()
            return "changes recorded in the activity log"
        await check("Activity log", audit())

        async def sign_out():
            await page.goto(APP + "/admin")
            await page.get_by_role("button", name="Sign out").click()
            await page.wait_for_url(APP + "/admin/login")
            r = await req.get(APP + "/admin", max_redirects=0)
            assert r.status in (302, 307)
            return "session cleared"
        await check("Sign out", sign_out())

        print("Responsive")
        async def responsive():
            for w, h, label in [(375, 812, "mobile"), (768, 1024, "tablet"), (1440, 900, "desktop")]:
                c = await browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
                pg = await c.new_page()
                for path, name in [("/", "home"), ("/treatments/rhinoplasty", "treatment"), ("/book-appointment", "book"), ("/dr-charanjeev-sobti", "doctor")]:
                    await pg.goto(APP + path, wait_until="load")
                    overflow = await pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    assert overflow <= 1, f"{label} {path} horizontal overflow {overflow}px"
                    await pg.screenshot(path=str(SHOTS / f"{label}-{name}.png"))
                if label == "mobile":
                    await pg.goto(APP + "/", wait_until="load")
                    await expect(pg.get_by_role("navigation", name="Quick contact")).to_be_visible()
                    await pg.get_by_role("button", name="Open menu").click()
                    await expect(pg.locator("#mobile-menu")).to_be_visible()
                    await pg.screenshot(path=str(SHOTS / "mobile-menu.png"))
                await c.close()
            return f"no horizontal overflow at 375/768/1440; screenshots in {SHOTS}"
        await check("Responsive layouts", responsive())

        real_errors = [e for e in console_errors if "favicon" not in e and "Failed to load resource: the server responded with a status of 404" not in e]
        record("No browser console errors", not real_errors, "; ".join(real_errors[:3]))
        await browser.close()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)

asyncio.run(main())
