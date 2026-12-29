# Smooth demos (28 Dec 2026)

Yesterday's property design, rebuilt without a framework because the older demos stuttered on real finger swipes.

| Folder | Client | Facts from |
|---|---|---|
| `shripal-sattva/` | Shripal Group, Vasai | shripalgroup.com, their floor plan, public listings |
| `kanha-paradise/` | Keshari Developers, Indore | kesharidevelopers.com, their Meta ad |
| `meera-nanda-bliss/` | Meera Projects, Ambernath | meeraprojects.com home page, public listings |
| `aadesh-property/` | Aadesh Property Broker, Indore | his Google and Instagram pages |

## Change something
- Words, facts, colours, order of sections: `sites.py`. Look: `style.css`. Scroll scenes, sliders, photos, form: `app.js`. Tiny animations: `micro.css` (every movement) and `micro.js` (marks what moves). `build.py` joins them. Pictures: `src/`.
- Then run `python3 build.py` (needs Pillow). It writes `../<folder>/`. Never edit those folders by hand.
- New client: copy one function in `sites.py`, change it, add it to `ALL`.

## Rules that keep it smooth
1. No scroll library and no framework. The browser scrolls; `app.js` only glides layers after it.
2. Move with `transform` and `opacity` only. Measure positions only on resize.
3. Every picture is fetched and decoded before it reaches the screen, with a tiny soft copy behind it.
4. Test with real swipes and wheel ticks, never one steady automatic scroll: the steady test hid the old stutter.
5. No invented facts. Sample photos carry a "Sample photo" label. No outside links for fonts, scripts or pictures.

## Tiny animations (29 Dec 2026)
Satyam wants a lot of tiny animations everywhere, smooth on any device. What is there: headings rise word by word, numbers roll like a meter, thin lines draw themselves, list rows follow each other, photos are uncovered and settle, size bars grow, chips fill from the finger, button labels roll, a shine crosses buttons, menu underline follows the section, FAQ answers glide open, the loan figure rolls, a tapped photo grows out of its place, the footer name rises letter by letter. With a mouse: buttons lean, cards tilt.

Learned the hard way, keep these:
1. Resting positions use `translate()`, never `translate3d()`. 3D at rest gave every word its own graphics layer (115 on one page) and phones lost swipes.
2. No touch listeners on the page for Android. They make a slow phone wait before it scrolls.
3. Anything `position:absolute` inside a sideways strip needs a `position:relative` parent, or the page grows wider than the phone and flickers between two sizes.
4. An endless or scroll-tied animation runs only while its section has `.live`.
5. After any change, check: page width equals screen width at 390, no repaint when nobody touches the page, and real swipes at 4x slowdown.
