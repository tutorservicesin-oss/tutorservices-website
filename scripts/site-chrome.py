#!/usr/bin/env python3
"""Keep one identical header menu and one footer on every page.

Run from the site folder:  python scripts/site-chrome.py
It rewrites, in place, on every page:
  - the menu list inside the top <header> (same links on every page; only
    the "active" mark changes to show the current section)
  - the whole <footer class="site-footer"> (same footer on every page)
Run it again after adding a page, so new pages get the same header and footer.
Edit NAV_LINKS / FOOTER_HTML below to change them for the whole site.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "scripts", "node_modules", "vendor", "api", "v11"}
SKIP_FILES = {"google4e98645dcf787467.html"}

NAV_LINKS = [
    ("/", "Home"),
    ("/locations", "Locations"),
    ("/online-tuition", "Online Classes"),
    ("/about", "About"),
    ("/blog", "Blog"),
    ("/contact", "Contact"),
]
CTA = ("/student-registration", "Book Free Demo")


def section_for(rel):
    """Which menu link is the current section for this page (or None)."""
    url = "/" if rel == "index.html" else "/" + rel[:-5]
    if url == "/":
        return "/"
    if url == "/locations" or url == "/cities" or url.startswith("/cities/") or url == "/tutors-near-me":
        return "/locations"
    if url == "/online-tuition":
        return "/online-tuition"
    if url == "/about":
        return "/about"
    if url == "/blog":
        return "/blog"
    if url == "/contact":
        return "/contact"
    return None


def nav_html(active):
    items = []
    for href, label in NAV_LINKS:
        if href == active:
            items.append(f'<li class="nav-item"><a class="nav-link active" aria-current="page" href="{href}">{label}</a></li>')
        else:
            items.append(f'<li class="nav-item"><a class="nav-link" href="{href}">{label}</a></li>')
    items.append(f'<li class="nav-item"><a class="btn btn-sm btn-brand ms-lg-3" href="{CTA[0]}">{CTA[1]}</a></li>')
    return '<ul class="navbar-nav ms-auto align-items-lg-center">' + "".join(items) + "</ul>"


def links(title, pairs, cls):
    return f'<div class="{cls}"><h3>{title}</h3>' + "".join(f'<a href="{h}">{t}</a>' for h, t in pairs) + "</div>"


FOOTER_HTML = (
    '<footer class="site-footer"><div class="container"><div class="row g-4">'
    '<div class="col-lg-3"><a class="footer-brand" href="/">TutorServices</a>'
    "<p>Verified home tutors in Delhi NCR and live online tuition across India, with a free demo class first.</p>"
    '<p class="footer-contact"><a href="tel:+917011090796">+91 7011090796</a><a href="mailto:tutorservices.in@gmail.com">tutorservices.in@gmail.com</a></p>'
    '<div class="social-links">'
    '<a href="https://www.facebook.com/1162005127003670" target="_blank" rel="me noopener" aria-label="TutorServices on Facebook"><i class="fa-brands fa-facebook-f" aria-hidden="true"></i></a>'
    '<a href="https://www.instagram.com/tutorservices.in/" target="_blank" rel="me noopener" aria-label="TutorServices on Instagram"><i class="fa-brands fa-instagram" aria-hidden="true"></i></a>'
    '<a href="https://www.youtube.com/channel/UCysHS9ZgPdIVyukShGaWsBQ" target="_blank" rel="me noopener" aria-label="TutorServices on YouTube"><i class="fa-brands fa-youtube" aria-hidden="true"></i></a>'
    "</div></div>"
    + links("Popular Delhi Locations", [
        ("/cities/delhi/south-delhi-home-tuition", "South Delhi"),
        ("/cities/delhi/dwarka-home-tuition", "Dwarka"),
        ("/cities/delhi/rohini-home-tuition", "Rohini"),
        ("/cities/delhi/connaught-place-home-tuition", "Connaught Place"),
        ("/cities/delhi/malviya-nagar-saket-home-tuition", "Malviya Nagar and Saket"),
        ("/cities/delhi/janakpuri-home-tuition", "Janakpuri"),
        ("/locations", "View All Locations"),
    ], "col-6 col-lg-3")
    + links("Classes &amp; Courses", [
        ("/classes/class-1-to-5-tuition", "Class 1 to 5 Tuition"),
        ("/classes/class-6-to-8-tuition", "Class 6 to 8 Tuition"),
        ("/classes/class-9-tuition", "Class 9 Tuition"),
        ("/classes/class-10-tuition", "Class 10 Tuition"),
        ("/classes/class-11-tuition", "Class 11 Tuition"),
        ("/classes/class-12-tuition", "Class 12 Tuition"),
        ("/languages/spoken-english-classes", "Spoken English"),
        ("/computer-courses", "Computer Courses"),
        ("/subjects", "All Subjects"),
    ], "col-6 col-lg-3")
    + links("Company &amp; Legal", [
        ("/about", "About Us"),
        ("/services", "Our Services"),
        ("/how-we-verify-tutors", "How We Verify Tutors"),
        ("/tutor-registration", "Become a Tutor"),
        ("/blog", "Blog"),
        ("/contact", "Contact Us"),
        ("/terms-and-conditions", "Terms &amp; Conditions"),
        ("/privacy-policy", "Privacy Policy"),
    ], "col-lg-3")
    + '</div><div class="footer-bottom">&copy; 2026 TutorServices. Founded by Meenakshi Sharma. All rights reserved.</div></div></footer>'
)

HEADER_RE = re.compile(r"<header\b[^>]*>.*?</header>", re.S)
UL_RE = re.compile(r'<ul class="navbar-nav[^"]*">.*?</ul>', re.S)
FOOTER_RE = re.compile(r'<footer class="site-footer"[^>]*>.*?</footer>', re.S)


def pages():
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        if rel.split("/")[0] in SKIP_DIRS or p.name in SKIP_FILES:
            continue
        yield p, rel


def main():
    changed, problems = 0, []
    for p, rel in pages():
        s = p.read_text(encoding="utf-8")
        orig = s
        # top header = the first <header> that holds the navbar
        for m in HEADER_RE.finditer(s):
            if "navbar-nav" in m.group(0):
                new_header = UL_RE.sub(lambda _: nav_html(section_for(rel)), m.group(0), count=1)
                s = s[: m.start()] + new_header + s[m.end():]
                break
        else:
            problems.append(f"{rel}: no navbar header")
        if FOOTER_RE.search(s):
            s = FOOTER_RE.sub(lambda _: FOOTER_HTML, s, count=1)
        else:
            problems.append(f"{rel}: no site-footer")
        if s != orig:
            p.write_text(s, encoding="utf-8")
            changed += 1
    print(f"Updated {changed} pages.")
    for line in problems:
        print("WARN", line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
