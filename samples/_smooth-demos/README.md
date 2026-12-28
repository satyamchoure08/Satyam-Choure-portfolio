# Smooth demos (28 Dec 2026)

Yesterday's property design, rebuilt without a framework because the older demos stuttered on real finger swipes.

| Folder | Client | Facts from |
|---|---|---|
| `shripal-sattva/` | Shripal Group, Vasai | shripalgroup.com, their floor plan, public listings |
| `kanha-paradise/` | Keshari Developers, Indore | kesharidevelopers.com, their Meta ad |
| `meera-nanda-bliss/` | Meera Projects, Ambernath | meeraprojects.com home page, public listings |
| `aadesh-property/` | Aadesh Property Broker, Indore | his Google and Instagram pages |

## Change something
- Words, facts, colours, order of sections: `sites.py`. Look: `style.css`. Motion: `app.js`. Pictures: `src/`.
- Then run `python3 build.py` (needs Pillow). It writes `../<folder>/`. Never edit those folders by hand.
- New client: copy one function in `sites.py`, change it, add it to `ALL`.

## Rules that keep it smooth
1. No scroll library and no framework. The browser scrolls; `app.js` only glides layers after it.
2. Move with `transform` and `opacity` only. Measure positions only on resize.
3. Every picture is fetched and decoded before it reaches the screen, with a tiny soft copy behind it.
4. Test with real swipes and wheel ticks, never one steady automatic scroll: the steady test hid the old stutter.
5. No invented facts. Sample photos carry a "Sample photo" label. No outside links for fonts, scripts or pictures.
