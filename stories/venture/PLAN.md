# Venture Biryani, Part 1 — plan

Script: `script.txt` (the owner's 23 lines, unchanged). No voice yet, so line times are **estimates**
(about 16 letters a second, 0.4 s gaps, ~98 s in all). Every shot and action is keyed to a line number
(`LINE[i]` in `main.js`), so when the voice comes, `voicetimes.py` gives 23 start/end pairs and nothing else changes.

## Places (one world, far apart, joined by soft fades)
- **A. Hostel street** (x ≈ 0): boys' hostel (3 floors, clothes drying, water tank, gate), tin-roof mess shed beside it
  (half walls, tube lights, ceiling fans, long tables, steel plates, dal bucket), a tar road with autos, bikes, cars,
  shops and lamps, and the white AC venture bus with its banner, parked at the kerb, door toward the hostel.
- **B. Highway** (x ≈ 70): the bus driving between palms and paddy, other traffic.
- **C. Venture site** (x ≈ 150): red earth cut into plots (lime lines, painted corner stones, small flags), entrance arch
  with banner and flag strings, hoardings, the plain chairs in the hot sun (people fanning with brochures, umbrellas),
  the AC VIP shamiana (coolers blowing, round tables, cool drinks, buffet with big biryani pot, waiters), a small stage with
  mic and speakers, a cameraman, the parked bus, the highway behind with traffic, neem and palm trees.

## Cast
| Who | Look | Needs |
|---|---|---|
| Karthik | thin, light-blue check shirt, specs | hungry/sad, excited, eats, nervous, legs shaking, whispers (talks on L21) |
| Balu | orange shirt, moustache, sunglasses pushed up | show-off chest out, proud, talks on L11, sweats at ₹47 |
| Agent | white shirt, ID tag | hands brochures, bows, leads them in |
| Sales manager | shirt and tie, moustache | runs with garlands, mic, shouts (talks L17), QR phone (talks L19) |
| Cameraman | cap, t-shirt | runs in with camera on shoulder, films |
| Waiters (2), mess cook | catering cap, apron | serve biryani and drinks / ladle the dal |
| Crowd (~30) | families, sarees, kurtas, shirts, old men | sit in sun fanning, clap, turn and stare |
Mouths move only in the quoted lines: Balu L11, manager L17 and L19 (the quote part), Karthik L21.
L6 is the bus board (shown, not spoken). L8 is their idea (thought bubble, no mouths).

## Shot list (L = script line)
| L | What we see | Camera | Action / faces |
|---|---|---|---|
| 1 | Venture site, garlanded pair beside the manager, crowd in front | high wide flies down to the pair | crowd claps; pair frozen smiles |
| 1b | (second half) QR phone pushed at them, "₹50,000" pops | close on the phone | Karthik shock |
| 2 | crowd clapping; then Balu's phone "₹47" | slide along crowd, then close on Balu | Balu sweating, scared |
| 3 | soft white fade (going back) to the hostel street, morning-ish noon | aerial pull over hostel | — |
| 4 | mess shed: cook pours watery dal on steel plates | close on plates, then the two at the table | both sad, dal splashes thin |
| 5 | they come out of the hostel gate; bus parked at the road | wide street (autos, bikes, shops) | they stop and stare |
| 6 | the bus banner, exact text | push in on the banner side | banner text also pops on screen |
| 7 | the two look at each other | two-shot | idea bulb pops over both heads, grins |
| 8 | bus on the highway (thought bubble with biryani) | tracking the moving bus | — |
| 9 | bus door: agent hands brochures | close at the door | they take brochures |
| 10 | venture site: people roasting in the sun vs the AC VIP tent | wide, slide from sun chairs to tent | Balu puffs up |
| 11 | Balu boasts to the agent at the tent | two/three-shot | Balu talks, chest out; Karthik nervous |
| 12 | agent bows, leads them in; crowns over their heads | follow | agent bows twice |
| 13 | inside the tent: coolers, drinks, biryani, two plates each | close on the table, plates pile up | eating fast, happy |
| 14 | they walk out full; bus with "5:00" clock board | wide by the bus | bellies, clock graphic |
| 15 | the manager runs at them with garlands | wide, he runs from the stage | pair: "uh oh" |
| 16 | he waves the cameraman in, grabs the mic | medium | cameraman runs |
| 17 | he shouts into the mic, garlands go on, crowd claps | medium then wide | manager talks; flashes |
| 18 | thirty people stare | slow push along the crowd | crowd wide eyes |
| 19 | QR phone pushed forward; "₹50,000" | close on phone | manager talks on the quote |
| 20 | Karthik's legs shake | low close | knees wobble, sweat |
| 21 | Karthik whispers into Balu's ear; hot sun, long road | two-shot | Karthik talks low |
| 22 | pull back: the pair trapped in the middle | big pull back | "?" pops |
| 23 | Part 2 card + subscribe | stays wide | — |

## Assets
Library reuse (look once in the scene light): road, car, bike, streetLamp, tree (neem), palm, paddy, shop.
New families (3 rounds max each): `vehicles/bus`, `vehicles/auto`, `buildings/hostel`, `buildings/messShed`,
`props/messTable`, `props/shamiana`, `props/airCooler`, `props/plasticChair`, `props/roundTable`, `props/buffet`,
`buildings/ventureArch`, `props/plots`, `props/hoarding`, `props/stage`.
Counts: bus 1 (A, B, C), auto 3, car 3, bike 4, plastic chairs ~40, round tables 4, coolers 3, plots 1 grid, hoardings 2, trees ~20, palms ~12.

## Richness, per place
- A: autos and bikes moving, a parked car, shops with a buyer, clothes on the hostel balconies, a dog-free road, lamps, trees.
- B: palms and paddy on both sides, an auto and a car passing the other way.
- C: flags fluttering, coolers' fans spinning, people fanning, waiters walking, highway traffic behind, umbrellas, a kid running.

## My thoughts
- The hook and the climax are the same set (C), so it is built once with the most care.
- The board text (L6) is shown on the bus and on screen, as the packaging notes ask.
- "Google Pay" is only spoken; the phone on screen shows a plain QR and "₹50,000", no app logo.
- Weak spots to watch: the crowd of 30 cards is heavy to draw, so the crowd uses smaller cards.
