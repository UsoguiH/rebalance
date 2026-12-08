#!/usr/bin/env python3
"""Builds dist/orb-onboarding.html: the page as one self-contained file, with the
stylesheet and every script inlined, for sharing as a single page. Run from anywhere: python3 tools/build-dist.py"""
import pathlib
import re

here = pathlib.Path(__file__).resolve().parent.parent
html = (here / "index.html").read_text()

DESCRIPTION = (
    "A dark mobile onboarding screen for an AI client lead finder, shown in a phone mockup. "
    "A chain of round photo orbs (a target, a compass, binoculars, a radar dish, city towers) "
    "drifts down a curving path behind a liquid-glass edge lens. Clicking an orb sends a "
    "rainbow distortion wave across the screen; Let's Talk sends the wave up from the button "
    "and transforms the page into a booking calendar with dates, time slots, a details form "
    "and a confirmation with an add-to-calendar file."
)


def inline_script(m):
    src = (here / m.group(1)).read_text()
    # keep "</script>" inside a script from ending it early
    return "<script>\n" + src.replace("</script", "<\\/script") + "\n</script>"


html = html.replace(
    '<link rel="stylesheet" href="styles.css">',
    "<style>\n" + (here / "styles.css").read_text() + "\n</style>",
)
html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
html = re.sub(
    r"<title>[^<]*</title>",
    lambda m: m.group(0)
    + f'\n<meta name="claude:search" content="{DESCRIPTION}">'
    + '\n<link rel="artifact-thumbnail" href="thumb.png">',
    html,
    count=1,
)

out = here / "dist" / "orb-onboarding.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(out, f"{len(html) / 1024:.0f} KB")

# The side-by-side page: two copies of the page above, each loaded with srcdoc.
COMPARE_DESCRIPTION = (
    "Two phone mockups of the orb landing page side by side, each with its own click "
    "distortion wave: switch each between the green center ring and the vertical rainbow "
    "wave, and between fast, current and original speed. Fire both at once to compare."
)
import json

compare = (here / "compare.html").read_text()
page = json.dumps(html.replace('\n<link rel="artifact-thumbnail" href="thumb.png">', "")).replace("</", "<\\/")
compare = compare.replace(
    "<title>Orb click wave: side by side</title>",
    "<title>Orb click wave: side by side</title>\n"
    f'<meta name="claude:search" content="{COMPARE_DESCRIPTION}">',
)
compare = compare.replace("<script>\n/* Two copies", f"<script>window.ORB_PAGE = {page};</script>\n<script>\n/* Two copies", 1)
out = here / "dist" / "orb-compare.html"
out.write_text(compare)
print(out, f"{len(compare) / 1024:.0f} KB")
