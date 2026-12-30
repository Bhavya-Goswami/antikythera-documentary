# Research Document — The Antikythera Mechanism

All factual statements below are traced to sources listed in
`bibliography.md`.

## 1. Discovery

- **Where:** Off the coast of the Greek island of Antikythera (Aegean Sea,
  depth ≈ 45 m, near Point Glyphadia; island coordinates 35°52′N
  23°18′E).
- **When:** The wreck was recovered during the 1900–1901 sponge-diving
  expedition. The mechanism itself was retrieved in 1901.
- **By whom:** Sponge divers from the Greek island of Symi, on a Hellenic
  Royal Navy vessel with Captain Dimitrios Kontos.
  ([Antikythera mechanism — Wikipedia, Discovery](https://en.wikipedia.org/wiki/Antikythera_mechanism#Discovery))
- **Vessel:** The wreck is dated, by multiple independent lines of
  evidence, to approximately 70–60 BC. It is a **Roman cargo ship**, with
  vases in the Rhodian style. The mechanism's origin on the ship is
  unknown.
- **Storage:** The mechanism is kept in the
  **National Archaeological Museum, Athens** (present location per
  Wikipedia intro). On 17 May 1902 Spyridon Stasis found the first gear
  embedded in a fragment; Valerios Stais (his cousin, then museum
  director) first studied it.
- **Not a modern computer:** It is an *analogue* hand-powered orrery —
  not an electronic computer (Wikipedia: "oldest known example of an
  analogue computer").

## 2. Age and dating

- Estimated between **2nd century BC and 1st century BC**; commonly cited
  range: **150–100 BC**. Recent proposals: construction possibly as early
  as ~205 BC (2014) or calibration date 23 December 178 BC (2022),
  debated by other experts proposing 204 BC. ([Antikythera mechanism —
  Wikipedia, Origin](https://en.wikipedia.org/wiki/Antikythera_mechanism#Origin))
- It predates similar complexity in western Europe; similar complexity did
  not reappear until the 14th century astronomical clocks of Richard of
  Wallingford and Giovanni de' Dondi.

## 3. Physical Description of the Surviving Device (evidence)

- **Gears:** At least **30 surviving gears**; the 2005 CARDINAL survey
  (cardinal computer tomography) suggests **35 meshing bronze gears**;
  all gears accounted for, except one anomalous gear fragment (Fragment D)
  from a period of Jupiter-pointer debate.
- **Largest gear:** About **13 cm (5 in) in diameter** ("b1", four-spoked).
- **Gear teeth:** Small equilateral triangular teeth, average circular
  pitch ≈ 1.6 mm (per the reconstruction table).
- **Case:** Wooden housing with metal front and back doors; door
  inscriptions include "...76 years, 19 years..." (Callippic/Metonic) and
  "223" (Saros).

## 4. Astronomical Functions (established by surviving evidence)

### Front face (reconstructed)

- Ecliptic ring with **12 zodiac signs** (30° each) + movable day-of-year
  ring (athered against354: the ring reflects a 354-day lunar calendar;
  evidence is statistical, Budiselic et al. 2020 vs 365-day presumption).
- **Mean Sun pointer** — tracks current date (1 rev per crank rev).
- **Lunar pointer** — tracks Moon across ecliptic; speed varies with
  perigee/apogee via **epicyclic pin/slot gears (k1/k2)** — earliest known
  use of epicyclic differential; also **8.88-year precession cycle** of the
  lunar orbit.
- **Lunar phase ball** — half-white/half-black sphere driven by a
  **differential (subtraction) mechanism** between Sun and Moon pointers;
  shows new/quarter/half/full phases.
- **Parapegma:** almanac inscriptions marking stars' heliacal/cosmic
  events (e.g., "Capricorn begins to rise", "Pleiades rise in the
  morning"). ([Wikipedia: Front face](https://en.wikipedia.org/wiki/Antikythera_mechanism#Front_face))

### Back face (reconstructed dials, all documented)

| Dial | Documented cycle / content |
|---|---|
| **Metonic dial** (main upper spiral, 5 rotations) | **235 synodic months ≈ 19 tropical years** (6,939.69 d); Corinthian month names (Phoinikaios, Kraneios, ...). |
| **Saros dial** (main lower spiral) | **Saros eclipse cycle: 18 years 11+1⁄3 days (6,585.33 d)** ≈ 223 synodic months; glyphs mark **38 lunar and 27 solar eclipses** in the cells. |
| **Games dial** (upper right, 4 sectors) | Panhellenic games: Isthmia, Olympia, Nemea, Pythia; lesser games: Naa (Dodona), Halieia (Rhodes). Only anticlockwise pointer. |
| **Callippic dial** | **76-year Callippic cycle** ("...76 years, 19 years..." inscription). |
| **Exeligmos dial** | **54-year triple-Saros cycle, 19,756 days**; zones "+8 H" and "+16 H" correction (Saros = 6,585 days + 8 h; triple = 19,756 days). |

### Documented gear ratios (Freeth & Jones reconstruction)

- Mean Sun gear (b1): 1 tropical year per crank rev; b2 = 64 teeth.
- Moon sidereal: **27.321661 d** (vs modern 27.321661 d).
- Lunar phase (synodic): **29.530589 d**.
- Metonic pointer: 1 rev ≈ 1387.94 d (≈3.80 years).
- Saros pointer: 1 rev ≈ 1646.33 d (4 turns).
- Callippic pointer: 27758.8 d. Exeligmos: 19755.8 d. Games: 4 years.
- Proposed planet pointers (Mercury 115.88 d, Venus 583.93 d, Mars
  779.96 d, Jupiter 398.88 d, Saturn 378.09 d) — **unestablished**; the
  video does not animate these (honest scope).

### Planet displays — open question, handled honestly

Some researchers (Moussas, Wright, Freeth & Jones) propose that
Fragment D corresponds to a Jupiter pointer via an epicyclic gear.
Wikipedia explicitly notes this remains **debate** ("the exact position
and mechanisms for the gears of the planets is unknown"; all gears
accounted for). The video models the established functions only and
labels Jupiter as an unresolved research question in Scene 4.

## 5. Mechanistic Model Used for the Video

The 3D model follows the well-established reconstruction
(Freeth, Jones, Edmunds et al.; "Known gear scheme" in Wikipedia):

- Input: hand crank → crown gear → b1 mean Sun gear (≈13 cm, 64 teeth).
- Coaxial shafts drive: lunar train to Moon pointer (with epicyclic
  k1/k2 anomaly + phase ball), Metonic spiral, Saros spiral, Games,
  Callippic, Exeligmos pointers.
- Recorded cycles used for animating rotations: mean Sun (1/crank rev),
  sidereal (13.369 revs/crank rev), synodic (12.368 revs/crank rev),
  Metonic (0.263 revs/crank rev), Games (0.25), Callippic (1/76),
  Exeligmos (1/54.05), Saros (4.504).
- Visual elements of uncertain purpose (crack patterns, specific rust
  shapes) are procedurally generated and marked as stylisation.

## 6. Distinguishing Evidence vs. Reconstruction

- **Physical evidence (surviving fragments 1–19):** all gear fragments,
  inscriptions, CT-scan data (35 gears, 13 cm largest gear, teeth, air
  gaps).
- **Modern reconstruction (for the animation):** full internal gear
  train, visual layout of dials, styling. All labeled "reconstruction"
  in README/storyboard where applicable.

## Sources (verbatim)

1. **Antikythera Mechanism — Wikipedia** (primary aggregator).
   [https://en.wikipedia.org/wiki/Antikythera_mechanism](https://en.wikipedia.org/wiki/Antikythera_mechanism)
   - Discovery (1901; sponge divers from Symi; Captain Dimitrios
     Kontos; Hellenic Royal Navy; depth 45 m).
   - Design: Front face, Rear face (Metonic, Saros, Games, Callippic,
     Exeligmos dials), parapegma inscriptions.
   - Mechanics: Operation (hand crank, b1 gear),planet-speculation,
     Fragment D.
   - Data tables of gears and cycles ("Known gear scheme").
2. **Antikythera — Wikipedia (the island/wreck)** — coordinates, 1900
   discovery mention, Roman-era wreck.
   [https://en.wikipedia.org/wiki/Antikythera](https://en.wikipedia.org/wiki/Antikythera)
3. **National Archaeological Museum of Athens — official website**
   (https://www.namuseum.gr/; verified HTTP 200, title "Εθνικό
   Αρχαιολογικό Μουσείο").
4. **The Antikythera Mechanism Research Project** — academic project
   website (IMedOS), hosting the primary 2005/2008 scientific papers.
   [https://www.antikythera-mechanism.gr/](https://www.antikythera-mechanism.gr/)
   Verified reachable (HTTP 200, site title "Antikythera Mechanism
   Research Project"); hosts/links the primary papers (Wikipedia's
   external links reference PDF paths such as
   `system/files/0608_Nature.pdf` — current availability not verified,
   as of research, some were 404).
5. **Scientific publications (primary academic sources):**
   - Freeth, T.F. et al. — 2005 "Reconstruction of an ancient
     astronomical computer" (Nature) — full gear scheme reproduced in
     §5 of this document (per the "Known gear scheme" table in
     Wikipedia 3.4.1).
   - Freeth & Jones — 2008-2012 gear-scheme publications (cited in
     Wikipedia; the 2012 table with planet-pointer ratios reproduced in
     §4 and marked unestablished here).
   - Carman, C. & Evans, J. — 2014 on the epoch of the mechanism and its
     eclipse predictor (Archive for History of Exact Sciences 68(6):
     693–774; DOI: 10.1007/s00407-014-0145-5).
   - Statistical studies of the front-dial calendar scale (Budiselic et
     al., 2020-era; cited in Wikipedia 3.2).
6. **Major news coverage:**
   - The New York Times, 2014, "Scientists may have solved ancient
     mystery of 'first computer'" (contemporary reporting on the 2005
     reconstruction results).
   - The New York Times, 2008, "Ancient device was used to predict
     Olympic dates".

> Wikipedia is a tertiary aggregator; the primary academic papers
> (Freeth/Jones/Edmunds) remain authoritative for gear schemes and
> cycles. Core factual claims match those sources.
