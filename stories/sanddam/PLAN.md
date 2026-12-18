# ఇసుక కింద నీరు (sanddam) - plan

Script: owner's Telugu script, 5 paragraphs (tags like [skeptical] are voice-mood notes, not shown).
Voice not given yet. **All times below are provisional** (about 45 s at normal Telugu pace). When the voice arrives:
`python3 audio/voicetimes.py voice.mp3`, then change `t` in `SHOTS`, `CAPS` and `weather.json` only. Nothing else depends on time.
Narrator only: nobody is quoted, so mouths stay closed.

## Shot list (t = start, s)
| # | t | Line | What we see | Camera | Light | Who does what |
|---|---|---|---|---|---|---|
| 1 | 0 | ఎడారిలా ఎండిపోయిన వాగులో... చుక్క నీరు కూడా కనిపించని ఇసుక తిన్నెల మధ్య | Wide, dry white sand river, cracked banks, thorn scrub, bare trees, far huts. Heat shimmer | High and wide, slow push in | Noon, hard white sun, no clouds | Farmer (basket + spade) walks down the bank on a diagonal; goats on far bank; a woman with an empty pot crosses far away |
| 2 | 4.5 | ఒక రైతు తట్టా పార పట్టుకుని ఇసుకను తవ్వుతున్నాడు | Medium: farmer digs, sand flies, basket beside him | Low side-on, slide | same | Farmer digs (spade up/down), loads basket |
| 3 | 9 | పైకి ఎండ మండిపోతుంటే... నీళ్లు ఎక్కడి నుంచి వస్తాయని | Two onlookers on the bank shake heads (skeptical); sun glare | Medium on bank, push in | same, sun glint | Onlooker man, woman with pot: arms crossed, heads tilt, shrug |
| 4 | 13 | కేవలం నాలుగు అడుగుల ఇసుక తీయగానే | Cut-away of the hole: ruler marks 1-2-3-4 ft going down in the sand | Side cut-away, camera drops down the hole | cool, deep | Farmer's spade at the top; marks light up one by one |
| 5 | 18 | స్వచ్ఛమైన, చల్లని నీరు ఊటలా పైకి రావడం | Close: water wells up from the floor of the hole, sparkles, rises | Close, push in | bright | Farmer kneels, cups water, villagers crowd in |
| 6 | 22 | రాయలసీమ, అనంతపురం... పూర్వీకులు వాడిన భూగర్భ ఇసుక ఆనకట్టలు | Wide: whole riverbed, hidden dam line glows under the sand as a faint gold line | High wide, pull back | late afternoon | Pots being filled in a line; kids; bullock far away |
| 7 | 26 | వర్షం పడినప్పుడు వాగుల్లో ప్రవహించే నీరు ఆవిరైపోకుండా... | Rain, brown water runs in the river; clouds | Wide then low at water | rain, grey, rain 1.0 | Farmer under a palm-leaf cover watching |
| 8 | 31 | వాగు అడుగున బండరాయి వరకు తవ్వి, అడ్డంగా గోడ కట్టి | Cut-away: dig down to bedrock, wall (stone) built across, workers lay it | Side cut-away, slide along wall | cool | Two workers carry stones, mason sets them |
| 9 | 36 | దాని నిండా మళ్లీ ఇసుక నింపేవాళ్లు | Sand poured back in on top, hole fills | Cut-away, push in | cool | Baskets of sand tipped in |
| 10 | 40 | వర్షపు నీరు ఇసుక రేణువుల మధ్యలోకి ఇంకి... గోడ వల్ల ముందుకు వెళ్లలేక | Cut-away: water drops sink between grains, stop at the wall, level rises | Close side cut-away | cool + blue water | none (animation) |
| 11 | 46 | పైకి చూస్తే ఎండిన ఇసుక వాగులాగే... | Cross-fade: surface dry again, sun beats down, cut-away below holds water | Pull up through the surface | noon | Sun rays bounce off the sand, none get in |
| 12 | 51 | వేల లీటర్ల నీరు... ఇసుక వడపోత... స్వచ్ఛంగా... ఆవిరి ప్రమాదం తక్కువ | Cut-away: thousands of litres (water body glints), filter grains, clean drops go down | Slow push, side | mixed | none |
| 13 | 58 | నేడు 'సబ్-సర్ఫేస్ శాండ్ డ్యామ్స్'... యంత్రాలు లేని కాలంలోనే | Modern look: engineer with helmet and hand-drawn plan beside the old mason, same spot | Medium two-shot, push in | golden hour | Engineer points at plan, old mason nods |
| 14 | 63 | కంటికి కనిపించే చెరువులే కాదు... ఇసుక కింద కూడా జలాశయాలు | Final wide: dry river, village life, hidden water glows under it | High wide, pull back | dusk | Farmer waves; people with pots on the bank |

Total about 68 s at this pace. Scenes 1-3 and 13-14 are the same place with different light so the place is built once.

## Characters (CAST)
- farmer: lungi/shirt, turban, brown, with spade and basket (3D props)
- onlooker man (check shirt), onlooker woman (saree, pot), kids, mason (kurta, cap), engineer (shirt, helmet)

## Assets (check INDEX first)
| Asset | Uses | Library? |
|---|---|---|
| tree (neem, banyan) | banks, 8x | reuse |
| palm | banks, village, 4x | reuse |
| road | none | - |
| **sandRiver** (new family) | riverbed with ripples, cracked banks, wet patch, cut-away hole option | new, 3 rounds |
| **sandDam** (new, hero) | cut-away block: layers (sand, soil, bedrock), wall, water level, grains | new, 3 rounds |
| **dryScrub** (new) | thorn bush, dead tree (add kind to tree? separate small file) | new, 3 rounds |
| **hut** (new) | mud walls, thatch, far village 4x | new, 3 rounds |
| spade, basket, pot, goat (small props) | farmer and extras | new, 1 round each |

## Richness per shot
Bank trees and palms, thatched huts with smoke, goats, women with pots, kids running, a cart, birds, dry grass tufts, heat shimmer, distant hills.
For the cut-away shots: sand grains, roots, a few stones, small insects, tiny bubbles in the water, the sun glint on the water.

## Weak points I expect
Cut-away is a stylised 3D block, not exact engineering. The "sand dam" is drawn simplified (one wall, one sand body).
