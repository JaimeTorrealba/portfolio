
## Can you see my Dependabot dashboard? Why so many vulnerabilities on a portfolio? — 2026-12-14 19:40

### Update Nuxt to 4.7.1 and add pnpm overrides for the remaining flagged packages?
**Answer:** Yes, do it

## Card opens while the menu items are still fading out; how to solve it? — 2026-12-18 14:20

### Which fix to try for the card/menu overlap
**Answer:** Option 2 only: make the menu exit faster (stagger 0.03s, 0.15s each), to see if it is enough

## Option 2 didn't work; revert it and try option 3 — 2026-12-18 14:30

### Which fix to try for the card/menu overlap (replaces the "Option 2 only" entry above)
**Answer:** Revert the faster menu exit; try option 3: the card waits for a delay calculated from the menu's exit timing and the number of menu items
**Why:** Option 2 alone didn't fix the overlap
