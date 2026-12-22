# DunkApp program review: evidence-based streamlining

> **Note (22 Dec 2026):** a research record, kept as written. Spec 15 has since removed the pain check, growth cut-back, max conditions and other safety rules it mentions from the app.

**Date:** 21 Dec 2026 · **Status:** Approved by owner 21 Dec 2026 (movement list, verdicts, session changes). Specified in `specs/13_core_movements.md`; implemented 21 Dec 2026 (spec 13 §10). Open questions Q3–Q8 remain open (spec 13 §9).
**Scope:** every exercise defined in `data.js` (`DATA` Advanced track, `DATA_BASIC` Basic track, `PRE_MAP`, `BW_MAP`, `HOLDS`, `MONTHLY_EX`, `LIB`), checked against specs 02–09.
**Not medical advice.** This is general training guidance. Pain, injury, and growing athletes need a qualified coach (e.g. CSCS / UKSCA-accredited) or a sports physiotherapist. See §8.

---

## 1. Summary

- **The program is already fairly lean.** Spec 07 (18 Dec 2026) merged about 50 names into 27. The live data holds **20 program exercises** plus 4 bodyweight-swap names and 3 Library-only extras (§2).
- **Proposal: 10 core movements plus 1 assessment.** Seven of today's exercises become **variants** of a parent movement, and two are **cut** (Dead Bug, Swing). No jump exercise is cut, and **no jump contact is removed** (§5, §6).
- **The bigger finding is a gap, not redundancy: strength work is under-dosed.** Each lift gets 2 sets, about 4 knee-dominant and 4 hinge sets a week in Block 1. In Block 2 knee-dominant work drops to **2 sets a week**. Strength is one of the best-supported drivers of jump height (Suchomel 2016; Lesinski 2016). I propose putting the time freed by the cuts into extra strength sets (§6.3).
- **Plyometric volume is appropriate and evidence-consistent.** Youth do 744 contacts over Phase 1 (31 per session) and adults 654. Most of the volume is the jump itself (approach jumps), which fits the specificity principle (Young 2006). It sits in the "< 900 total contacts" band that a 2023 adolescent meta-analysis linked to countermovement-jump gains (Chen 2023).
- **Smaller gaps:** ankle-sprain resilience (single-leg landing only starts in Block 2) and hamstring protection (no Nordic). Both are left as **open questions** rather than new exercises (§8).
- **Data model:** add a movement id (`mv`) and a variant id (`vr`) to every row. Logs stay keyed by session id and `o` (the invariant); history and progress are built per movement at read time. Because the app is unreleased, no stored-data migration is needed, only a re-key of `lastKg` (§7).

---

## 2. Step 1: Inventory (current data, read-only)

Doses are per session (sets × reps or seconds; `/leg` = each leg). "a" = adult profile override. Weeks: W1–W4 Block 1, W5–W8 Block 2, MA/MB = Phase 2 Micro A/B. Both gear tracks have the same exercise list; only loads and implements differ.

### 2.1 Program exercises (20)

| # | Exercise | Category (`cat` / quality) | Dose per session | Weekly frequency | Where it appears |
|---|---|---|---|---|---|
| 1 | Approach Jump (2-foot) | jump / Bounce | 2–4 × 2–4 (Max Touch 1–2 × 3) | 2–3× (Phase 1), 1× (P2) | B1 Mon/Wed/Fri, B2 Mon/Wed, MA (Max every 2nd wk) |
| 2 | Approach Jump with Ball | jump / Bounce | 1–3 × 2–3 | 1× | B1 Wed, B2 Fri (Max W7), MB |
| 3 | 1-Foot Approach Jump | jump / Bounce | 2 × 3/leg (MB 1 × 2/leg) | 1× | B2 Wed, MB |
| 4 | 1-Foot Gather Layup Jump | jump / Bounce | 2 × 2/leg | 1× | B2 Fri |
| 5 | Jump-and-Reach Test | test / Bounce | 1 × 3+3 | W1, W4, W8, monthly | B1 Fri W1/W4 (youth), Wed (adult); W8; MA monthly |
| 6 | Pogo Hops | plyo / Bounce | 2 × 8–10 (2-foot); B2 2 × 8/leg (a: 6/leg); MA 1 × 10 | 3× (B1), 1× (B2, P2) | B1 all days, B2 Mon, MA |
| 7 | Rebound Jump (drop/depth jump, 20 cm youth / 30 cm adult) | plyo / Bounce | 2 × 4 (a: 2 × 5; W8 1 × 4) | 1× | B2 Mon (youth from W6) |
| 8 | Single-Leg Lateral Bound to Stick | plyo / Shock Absorbers | 2 × 4/leg | 1× | B2 Fri |
| 9 | Goblet Squat (2 s pause) | squat / Engine | 2 × 8 | 2× | B1 Mon, Fri |
| 10 | Split Squat (RFE / Bulgarian) | squat / Engine | 2 × 5–6/leg | 1× | B2 Mon; MA even weeks |
| 11 | Deadlift (trap bar / DB suitcase) | hinge / Engine | 2 × 4–6 | 2× (B1), 1× (B2, P2) | B1 Wed/Fri, B2 Fri, MA odd weeks |
| 12 | Swing (KB / DB / band pull-through) | hinge / Engine | 2 × 10 (MB 2 × 6 light) | 1× | B2 Wed, MB |
| 13 | Slow Eccentric Step-Down (15–20 cm) | squat / Shock Absorbers | 2 × 5/leg, 3 s down | 1× | B1 Mon |
| 14 | Wall Sit | iso / Shock Absorbers | 2 × 30–40 s | 1× | B1 Mon, B2 Mon, Holds routine, Amber extra |
| 15 | Bent-Knee Single-Leg Calf Isometric | iso / Shock Absorbers | 1–2 × 30 s/leg | 2–3× | Most sessions (youth); adult Fri, MB; Holds; `calf_hold` light-day swap |
| 16 | Heavy Slow Calf Raise (adult) | iso / Shock Absorbers | 3 × 8, 3 s up / 3 s down | 2× | Adult B1 Mon/Wed, B2 Wed, MA (replaces #15) |
| 17 | Eccentric Calf Lower | iso / Shock Absorbers | 2 × 6/leg | 1× | B2 Mon |
| 18 | Dead Bug | core / Core Link | 2 × 8/side | 1× | B1 Wed, B2 Fri |
| 19 | Side Plank | core / Core Link | 2 × 20 s/side (MA 1 × 30 s) | 1–2× | B1 Wed/Fri, B2 Wed, MA odd weeks, Holds |
| 20 | Pallof Press Isometric Hold | core / Core Link | 2 × 30 s/side | 1× | B2 Mon, MA even weeks |

### 2.2 Bodyweight swaps with their own name (`BW_MAP`, shown when gear is missing)

| Name | Swaps for | Note |
|---|---|---|
| Glute Bridge March | Deadlift | hinge, 8/leg |
| Explosive Broad Jump to Stick | Swing | jump, 5 contacts, pain-gated |
| Single-Leg Bodyweight Good Morning | any `/rdl/` row | **dead mapping:** no program row is an RDL |
| Tall-Kneeling Press-Out | Pallof Press | core |

Same-movement swaps (Goblet → tempo squat, Split Squat → bodyweight, Calf Lower → bodyweight) are already Modify lines, not names.

### 2.3 Library-only extras (`LIB.extra`, not in any session)
KB / DB RDL · Single-Leg RDL · Hanging Knee Raise.

### 2.4 Scaled variants (`PRE_MAP`, engine light days)
`aj_primer`, `aj_submax`, `ab_primer`, `pogo_primer`, `onefoot_primer`, `calf_hold`. These are dose changes on an existing exercise, already following the "variant" idea.

---

## 3. Step 2: Mapping to jump determinants

Legend: ●● primary stimulus · ● secondary · blank = none.

| Exercise | Max strength | RFD / explosive | Reactive: fast SSC (< 250 ms) | Reactive: slow SSC | Technique / approach | Posterior chain | Calf/ankle stiffness | Trunk transfer | Injury resilience |
|---|---|---|---|---|---|---|---|---|---|
| Approach Jump | | ●● | | ●● | ●● | ● | ● | ● | ● landing |
| Approach Jump with Ball | | ●● | | ●● | ●● (P7) | ● | ● | ●● | ● |
| 1-Foot Approach Jump | | ●● | | ●● | ●● (layup) | ● | ● | ● | ● |
| 1-Foot Gather Layup Jump | | ●● | | ●● | ●● | ● | ● | ●● | ● |
| Jump-and-Reach Test | | measure | | | | | | | |
| Pogo Hops | | ● | ●● | | | | ●● | | ● tendon |
| Rebound Jump | | ●● | ● | ●● | | ● | ● | | ● |
| SL Lateral Bound to Stick | | ● | | ● | ● (P6) | ● | ● | ● | ●● ankle/knee |
| Goblet Squat | ●● | ● | | | | ● | | ● | ● |
| Split Squat | ●● | ● | | | ● plant | ● | | ● | ● |
| Deadlift | ●● | ● | | | | ●● | | ● | ● |
| Swing | ● | ●● | | | | ●● | | | |
| Slow Eccentric Step-Down | ● | | | | | | | | ●● knee (eccentric) |
| Wall Sit | ● | | | | | | | | ●● patellar tendon |
| Bent-Knee Calf Iso | ● | | | | | | ● | | ●● Achilles/soleus |
| Heavy Slow Calf Raise | ● | | | | | | ●● | | ●● Achilles |
| Eccentric Calf Lower | ● | | | | | | ● | | ●● Achilles |
| Dead Bug | | | | | | | | ● | |
| Side Plank | | | | | | | | ● | ● |
| Pallof Press Hold | | | | | | | | ● | |

### 3.1 Redundancy (same quality, same way)

| Cluster | Exercises | Verdict |
|---|---|---|
| Two-foot approach jump, ± ball | Approach Jump · Approach Jump with Ball | Same movement. The ball is a **task constraint** (spec 09 lists "ball" as one). → one movement, ball variant. |
| One-foot take-off, ± ball | 1-Foot Approach Jump · 1-Foot Gather Layup Jump | Same movement, ball constraint. → one movement, ball variant. |
| Calf / Achilles loading | Bent-Knee Calf Iso · Heavy Slow Calf Raise · Eccentric Calf Lower | All load the same tendon. Tendon stiffness adaptation depends on **load intensity, not contraction type** (Bohm 2015). → one movement, three loading modes. |
| Single-leg knee-dominant | Slow Eccentric Step-Down · Split Squat | Step-down is the eccentric/regression end of the same pattern; they never share a session. → one movement. |
| Hip-extension power | Swing · (Deadlift for strength, jumps for power) | Swing is the weakest-evidenced power tool (§4). Its job is already done by jumps (power) and the deadlift (strength). → cut. |
| Anti-movement core | Dead Bug · Side Plank · Pallof Press | Core training gives marginal performance benefit (Reed 2012). Three separate holds is more than the evidence supports. → one movement (side plank) with Pallof as alternate; Dead Bug cut. |
| Two-foot horizontal jump to stick | Explosive Broad Jump to Stick (BW swap) · SL Lateral Bound to Stick | Bilateral sagittal → unilateral frontal is a standard landing progression. → one movement. |

### 3.2 Gaps (weak coverage)

| Quality | Current coverage | Gap |
|---|---|---|
| **Max lower-body strength** | 2 sets per lift; knee-dominant 4 sets/wk (B1) → **2 sets/wk (B2)**; hinge 4 sets/wk | **Under-dosed** relative to the youth dose-response data (Lesinski 2016) and strength's link to jumping (Suchomel 2016). Main gap. |
| Ankle-sprain resilience (most common basketball injury) | Single-leg landing only from Wk 5 (Lateral Bound); pogos are 2-foot in Block 1 | Moderate gap; balance training reduces sprains mainly in previously-sprained athletes (McGuine 2006; Emery 2007). |
| Hamstring | Deadlift and swing only; no eccentric knee-flexion work | Small gap for basketball. The Nordic has strong prevention evidence (van Dyk 2019), but hamstring strains are less of a basketball problem than ankle/knee. Open question. |
| Heavy, fast loaded power (e.g. weightlifting derivatives, loaded jumps) | None | Weightlifting beats traditional strength work for CMJ (Morris 2022), but it needs coaching. Not added for an unsupervised app. Open question for adults. |
| Approach jumps, reactive strength, tendon loading, landing | Well covered | No gap. |

---

## 4. Step 3: Evidence review

**Strength rating:** **MA** = systematic review / meta-analysis · **RCT** · **Obs** = cohort / cross-sectional · **Cons** = position statement / expert consensus · **J** = coaching judgement (no direct study).
**Verified** = located via web search in this review (21 Dec 2026), bibliographic details confirmed from the abstract or index record. Full texts were **not** read; any figure below comes from the abstract or index. **Unverified** = cited in spec 06 from memory and not re-checked here.

### 4.1 Evidence table

| Key | Citation | Type | What it supports here | Verified? |
|---|---|---|---|---|
| Liu 2025 | Liu JM, Zaferiou A. Factors contributing to jump heights in two-foot running jumps with and without a basketball. *Front Sports Act Living* 2025;7:1597058. [doi](https://doi.org/10.3389/fspor.2025.1597058) · [PMC12180369](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12180369/) | Obs (n = 21, correlational) | Approach speed, plant angle, COM ascent distance and backward + upward impulse correlate with running-jump height, with and without a ball. Basis for Approach Jump and its ball variant. Says *what* separates jumpers, not which training changes it. | Verified |
| Young 2006 | Young WB. Transfer of strength and power training to sports performance. *Int J Sports Physiol Perform* 2006;1(2):74–83. [doi](https://doi.org/10.1123/ijspp.1.2.74) | Review (narrative) | Transfer needs specific training and intermuscular coordination; general strength still helps body mass, injury risk and core stability. Supports doing the actual jump as the main skill work. | Verified |
| Markovic 2007 | Markovic G. Does plyometric training improve vertical jump height? A meta-analytical review. *Br J Sports Med* 2007;41(6):349–355. [PubMed](https://pubmed.ncbi.nlm.nih.gov/17347316/) | MA | Plyometrics improve jump height: ES 0.88 CMJ, 0.74 CMJ with arms, 0.62 drop jump, 0.44 squat jump. | Verified |
| de Villarreal 2009 | de Villarreal ES, Kellis E, Kraemer WJ, Izquierdo M. Determining variables of plyometric training for improving vertical jump height performance: a meta-analysis. *J Strength Cond Res* 2009;23(2):495–506. [PubMed](https://pubmed.ncbi.nlm.nih.gov/19197203/) | MA (56 studies) | Combining jump types (CMJ, squat jump, drop jump) beats one type; longer programs (> 10 wk, > 20 sessions) favoured. Supports keeping pogo (fast SSC), rebound (drop) and approach (CMJ-like) as distinct movements. Abstract thresholds partly garbled in the index; check full text. | Verified (abstract) |
| R-C 2022 | Ramirez-Campillo R, et al. Effects of plyometric jump training on physical fitness in basketball players: systematic review with meta-analysis. *J Sport Health Sci* 2022 (online 2020). [PMC9729929](https://pmc.ncbi.nlm.nih.gov/articles/PMC9729929/) | MA (32 studies, 818 players) | Basketball-specific: CMJ with arm swing ES 1.24, without 0.88, drop jump 0.53. Duration, frequency and session count did **not** moderate effects, so a lean dose can work. | Verified |
| Plyo-2026 | Standalone plyometric training in basketball players: CMJ, squat jump and sprint. *Front Physiol* 2026. [doi](https://doi.org/10.3389/fphys.2026.1747487) | MA | CMJ g = 0.77; little transfer to sprint. | Verified (index) |
| Chen 2023 | Chen L, et al. Maximizing plyometric training for adolescents: a meta-analysis of ground contact frequency and overall intervention time on jumping ability. *Sci Rep* 2023. [doi](https://doi.org/10.1038/s41598-023-48274-3) · [PMC10692103](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10692103/) | MA (38 studies, ages 10–19) | Total contacts **< 900** favoured CMJ gains; > 1400 favoured squat jump. Youth Phase 1 here = 744. | Verified |
| Moran 2017 | Moran J, et al. Age-related variation in male youth athletes' countermovement jump after plyometric training: a meta-analysis of controlled trials. *J Strength Cond Res* 2017. [record](https://pure.hartpury.ac.uk/en/publications/age-related-variation-in-male-youth-athletes-countermovement-jump/) | MA (21 sources, ages 10–18) | Plyo improves CMJ (ES 0.73) but the **mid-PHV group (13–16 y) responded least** (ES 0.47 vs 0.91 pre, 1.02 post). Realistic-expectations copy for 13-year-olds. | Verified (abstract) |
| R-C 2023 | Ramirez-Campillo R, et al. Plyometric jump training effects on physical fitness and sport-specific performance by maturity status. *Sports Med Open* 2023. [PubMed](https://pubmed.ncbi.nlm.nih.gov/37036542/) | MA (11 studies) | Plyo similarly effective pre- and post-PHV; certainty low to very low. | Verified |
| Lesinski 2016 | Lesinski M, Prieske O, Granacher U. Effects and dose–response relationships of resistance training on physical performance in youth athletes: a systematic review and meta-analysis. *Br J Sports Med* 2016;50(13):781–795. [PubMed](https://www.pubmed.gov/26851290/) · [PMC4941165](https://pmc.ncbi.nlm.nih.gov/articles/PMC4941165) | MA (43 studies) | Largest strength effects with about 5 sets/exercise, 6–8 reps, 80–89% 1RM, 3–4 min rest, long programs. Authors: fewer reps, higher intensity. These are **supervised** youth athletes. | Verified |
| Suchomel 2016 | Suchomel TJ, Nimphius S, Stone MH. The importance of muscular strength in athletic performance. *Sports Med* 2016;46(10):1419–1449. [doi](https://doi.org/10.1007/s40279-016-0486-0) | Review | Strength is linked to RFD, power, jumping and lower injury risk; stronger athletes potentiate more. | Verified |
| Morris 2022 | Morris SJ, et al. Comparison of weightlifting, traditional resistance training and plyometrics on strength, power and speed: a systematic review with meta-analysis. *Sports Med* 2022. [doi](https://doi.org/10.1007/s40279-021-01627-2) | MA | Weightlifting > traditional RT for CMJ (g = 0.95); weightlifting ≈ plyometrics. Informs open question Q5. | Verified |
| Lake 2012 | Lake JP, Lauder MA. Kettlebell swing training improves maximal and explosive strength. *J Strength Cond Res* 2012;26(8):2228–2233. [record](https://www.bisp-surf.de/Record/PU201301000174) | RCT (small, 6 wk) | KB swing ≈ jump-squat training for half-squat 1RM and vertical jump. Later work suggests swings at ≤ 60% load are insufficient and best as adjunct. | Verified (index); later critique from secondary sources only → **mixed** |
| Lloyd 2014 | Lloyd RS, Faigenbaum AD, et al. Position statement on youth resistance training: the 2014 International Consensus. *Br J Sports Med* 2014;48(7):498–505. [doi](https://doi.org/10.1136/bjsports-2013-092952) | Cons | Youth resistance training is safe and effective when supervised and progressed by technique. Full text not read in this review; specific dose wording not checked. | Verified (bibliographic) |
| Faigenbaum 2009 | Faigenbaum AD, et al. Youth resistance training: updated position statement paper from the NSCA. *J Strength Cond Res* 2009;23(S5):S60–S79. [PubMed](https://pubmed.ncbi.nlm.nih.gov/19620931/) | Cons | A properly designed and supervised program is relatively safe for youth; benefits for strength, power, motor skills and injury resistance. | Verified |
| NSCA LTAD 2016 | Lloyd RS, et al. NSCA position statement on long-term athletic development. *J Strength Cond Res* 2016;30(6):1491–1509. [PubMed](https://pubmed.ncbi.nlm.nih.gov/26933920/) | Cons | Treat youth as athletes, individualise to maturation, prioritise strength and movement competence, minimise injury risk. | Verified |
| Bright 2023 | Bright TE, et al. Building for the future: eccentric resistance training in youth athletes. *Sports Med* 2023;53:1219–1254. [doi](https://doi.org/10.1007/s40279-023-01843-y) | Systematic review (22 studies) | Eccentric training improves youth strength, jump, sprint and COD. Supports the Step-Down / eccentric tempo variant. | Verified |
| Bohm 2015 | Bohm S, Mersmann F, Arampatzis A. Human tendon adaptation in response to mechanical loading: a systematic review and meta-analysis of exercise intervention studies on healthy adults. *Sports Med Open* 2015;1:7. [doi](https://doi.org/10.1186/s40798-015-0009-9) | MA (27 studies, adults 18–50) | Tendon stiffness rises with **high load intensity, not contraction type**; ≥ 12 weeks trended larger. Basis for merging the three calf exercises into one loading movement. Adult data only. | Verified |
| Mersmann 2017 | Mersmann F, Bohm S, Arampatzis A. Imbalances in the development of muscle and tendon as risk factor for tendinopathies in youth athletes. *Front Physiol* 2017;8:987. [doi](https://doi.org/10.3389/fphys.2017.00987) | Review | Youth tendon lags muscle during growth → keep tendon loading. | From spec 06 (DOI checked there) |
| Paul 2020 | Systematic review: isometric exercise in tendinopathy management. *BMJ Open Sport Exerc Med* 2020;6:e000760. [PMC7406028](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7406028/) | MA (10 RCTs) | Isometrics **not superior** to isotonic for tendinopathy pain; fine as part of progressive loading. Downgrades the "isometric analgesia" rationale (Rio 2015) to **mixed**. | Verified |
| Silbernagel 2007 | Silbernagel KG, et al. Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy. *Am J Sports Med* 2007;35:897–906. [PEDro](https://search.pedro.org.au/search-results/record-detail/18389) | RCT | Continuing running and jumping under a 0–10 pain-monitoring model had no negative effect. Supports the app's Green/Amber/Red pain gate. | Verified |
| Lauersen 2014 | Lauersen JB, Bertelsen DM, Andersen LB. The effectiveness of exercise interventions to prevent sports injuries. *Br J Sports Med* 2014;48(11):871–877. [PubMed](https://pubmed.ncbi.nlm.nih.gov/24100287/) | MA of RCTs | Strength training RR 0.315 for sports injury; stretching no effect. Supports raising strength dose. | Verified |
| van Dyk 2019 | van Dyk N, Behan FP, Whiteley R. Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries. *Br J Sports Med* 2019;53:1362–1370. [link](https://bjsm.bmj.com/content/early/2019/02/26/bjsports-2018-100045.long) | MA (15 studies, 8459 athletes) | RR 0.49 for hamstring injury. Mostly field sports. Open question Q3. | Verified |
| McGuine 2006 | McGuine TA, Keene JS. The effect of a balance training program on the risk of ankle sprains in high school athletes. *Am J Sports Med* 2006. [summary](https://www.aafp.org/pubs/afp/issues/2006/1115/p1777.html) | RCT (765 soccer + basketball) | Sprains 6.1% vs 9.9%; benefit mainly in athletes with a prior sprain (RR 0.56). | Verified |
| Emery 2007 | Emery CA, et al. A prevention strategy to reduce the incidence of injury in high school basketball: a cluster RCT. *Clin J Sport Med* 2007;17(1):17–24. [PEDro](https://search.pedro.org.au/search-results/record-detail/18079) | Cluster RCT (920 players, 12–18 y) | Basketball balance program: acute injury RR 0.71; ankle-sprain effect not significant; 60% home compliance. | Verified |
| Petushek 2019 | Petushek EJ, et al. Evidence-based best-practice guidelines for preventing ACL injuries in young female athletes. *Am J Sports Med* 2019;47(7):1744–1753. [PMC6592422](https://pmc.ncbi.nlm.nih.gov/articles/PMC6592422) | MA (18 studies, 27,231 athletes) | Neuromuscular training reduces ACL injury in young female athletes. Supports landing practice inside the jumps and bound-to-stick. | Verified |
| van der Sluis 2014 | van der Sluis A, et al. Sport injuries aligned to peak height velocity in talented pubertal soccer players. *Int J Sports Med* 2014;35(4):351–355. [PubMed](https://pubmed.ncbi.nlm.nih.gov/24022568/) | Obs (n = 26) | Traumatic injuries 0.81 → 1.41 per player-year in the PHV year. Supports the growth deload. | Verified |
| Reed 2012 | Reed CA, Ford KR, Myer GD, Hewett TE. The effects of isolated and integrated "core stability" training on athletic performance measures: a systematic review. *Sports Med* 2012. [PubMed](https://pubmed.ncbi.nlm.nih.gov/22784233/) | Systematic review | Targeted core training gives **marginal** performance benefit. *Note:* spec 06 lists this paper under the title "The role of core stability in athletic function", which is a different 2006 paper (Kibler). **Fix spec 06.** | Verified |
| Prieske 2016 | Prieske O, et al. Neuromuscular and athletic performance following core strength training in elite youth soccer: role of instability. *Scand J Med Sci Sports* 2016;26(1):48–56. [record](https://zendy.io/title/10.1111/sms.12403) | RCT (n = 39, 17 y) | Core training improved trunk strength, sprint and kicking; abstract shows no clear jump effect. | Verified (abstract) |
| Lemme 2018 | Lemme NJ, et al. Epidemiology of Achilles tendon ruptures in the United States. *Orthop J Sports Med* 2018. [PMC6259075](https://pmc.ncbi.nlm.nih.gov/articles/6259075) | Obs (NEISS) | US Achilles ruptures; basketball is the leading sport (per a 2021 review, [PMC8440049](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8440049/)). Supports the adult heavy-calf work. | Verified (basketball share via secondary review) |
| Byrne 2010, Cormie 2011, Alfredson 1998, Beyer 2015, Rio 2015, Hewett 1999 | As listed in spec 06 §4 | — | Background for drop height, loaded jumps, eccentric/HSR calf loading, isometrics, landing training | **Unverified in this review** (spec 06 marks them "check before release") |

### 4.2 Where evidence is thin or mixed

- **No study tested this program, or any program like it, for dunking.** Every verdict combines general jump-training evidence with coaching judgement.
- **Approach-jump research is correlational** (Liu 2025, n = 21, adults). It supports what to practise, not how much.
- **One-foot take-offs:** no study in the program's evidence base. Kept on specificity (Young 2006) and because many dunks are one-foot: **J**.
- **Isometrics for tendon pain:** the original analgesia finding (Rio 2015) has not held up as superior in later reviews (Paul 2020). Holds stay as a safe, low-skill way to load tendons on light days, **not** as a pain treatment.
- **Swing → jump:** one small RCT positive (Lake 2012), later work mixed. **Weak.**
- **Core → jump:** marginal (Reed 2012). **Weak.**
- **Youth doses:** every per-session number in the app (≤ 20 cm box, ≈ 40 single-leg contacts) is judgement, not a study value. Meta-analyses (Lesinski 2016, Chen 2023) come from **supervised** youth programs.

### 4.3 Youth-specific considerations (ages ~12–17)

| Topic | Evidence | What the program should do |
|---|---|---|
| **Plyometric volume** | Total contacts < 900 favoured CMJ (Chen 2023, MA). Basketball plyo effects were not moderated by session count (R-C 2022). | Current youth Phase 1 = **744 contacts** (avg 31/session). Keep. Don't add contacts in the streamlining. |
| **Intensity** | Combining jump types beats one type (de Villarreal 2009). Drop-jump effects are real but rest on fewer studies (Markovic 2007). | Keep low drop heights (≤ 20 cm youth, judgement) and gate max efforts as now. |
| **Maturation** | Mid-PHV boys (13–16) gained least from plyos (Moran 2017); injury risk rises in the PHV year (van der Sluis 2014); tendon lags muscle (Mersmann 2017). Pre/post-PHV differences uncertain (R-C 2023). | Keep the growth deload (≥ 0.5 cm/month → −35% contacts) and the realistic dunk-gap messaging. Make height logging prominent for 12–15-year-olds. |
| **Strength training** | Safe and effective when supervised and technique-led (Faigenbaum 2009; Lloyd 2014; NSCA LTAD 2016). Biggest effects at higher intensity and more sets (Lesinski 2016), but in supervised settings. | Raise **sets**, not intensity: 3 sets at the current RPE 6.5–7.5 cap. Technique first; load goes up only when every rep of every set is clean (the existing guardrail). |
| **Landing mechanics** | Neuromuscular training cuts ACL risk in young female athletes (Petushek 2019). | Landing is practised inside every jump (stick goal in Wk 1–2, "land quiet"). Bound & Stick provides single-leg landing. Keep. |
| **Supervision** | Position statements assume qualified supervision. | The app is coach-free, so keep the conservative caps. Prompt youth athletes to get a coach or physio to check squat, hinge and landing technique once early (copy only; see Q6). |

---

## 5. Step 4: Verdicts

| Exercise | Verdict | Becomes | One-line reason | Evidence |
|---|---|---|---|---|
| Approach Jump | **KEEP** (core) | M1 Approach Jump | The task itself; trains every Liu factor at once; highest specificity. | Liu 2025 (Obs); Young 2006 (review); R-C 2022 (MA) |
| Approach Jump with Ball | **MERGE AS VARIANT** | M1 · *with ball* | Same movement with a ball constraint (P7). Liu found the same predictors with and without a ball. | Liu 2025 (Obs) |
| 1-Foot Approach Jump | **KEEP** (core) | M2 1-Foot Approach Jump | Different take-off, both legs; many dunks are one-foot. | Young 2006 (review); otherwise **J** |
| 1-Foot Gather Layup Jump | **MERGE AS VARIANT** | M2 · *with ball (layup gather)* | Same take-off plus a ball constraint. | J; Young 2006 |
| Jump-and-Reach Test | **KEEP** (assessment, not a training movement) | A1 Jump Test | Measurement; dunk gap and progress depend on it. | J (common field test) |
| Pogo Hops | **KEEP** (core) | M3 Pogo Hops | Only fast-SSC, ankle-stiffness drill; mixing jump types beats one type. | de Villarreal 2009 (MA); Markovic 2007 (MA) |
| Rebound Jump | **KEEP** (core) | M4 Rebound Jump | Drop-jump stimulus (slow SSC + braking) distinct from approach and pogo. | Markovic 2007 (MA); de Villarreal 2009 (MA); R-C 2022 (MA) |
| SL Lateral Bound to Stick | **KEEP** (core) | M5 Bound & Stick | Only single-leg, frontal-plane landing; ankle/knee resilience and P6. | Petushek 2019 (MA); Emery 2007 (RCT); McGuine 2006 (RCT) |
| Explosive Broad Jump to Stick (BW swap) | **MERGE AS VARIANT** | M5 · *2-foot broad* (regression) | Bilateral version of the same jump-and-stick; regression for Block 1 / youth. | Petushek 2019 (MA); J |
| Goblet Squat | **KEEP** (core) | M6 Squat | Bilateral max strength at the bottom position. | Suchomel 2016; Lesinski 2016 (MA) |
| Split Squat | **KEEP** (core) | M7 Single-Leg Squat | Unilateral strength in the plant stance. | Suchomel 2016; Lesinski 2016 (MA) |
| Slow Eccentric Step-Down | **MERGE AS VARIANT** | M7 · *eccentric step-down* (Block 1 regression) | Eccentric regression of the same single-leg pattern; never shares a session with Split Squat. | Bright 2023 (SR) |
| Deadlift | **KEEP** (core) | M8 Hinge | Hip and posterior-chain strength with a safe back position. | Suchomel 2016; Lesinski 2016 (MA) |
| Glute Bridge March (BW swap) | **MERGE AS VARIANT** | M8 · *bridge march* (no equipment) | Bodyweight regression of hip extension. | J |
| Single-Leg BW Good Morning (BW swap) | **CUT** (dead mapping) | — | Maps to `/rdl/`, but no program row is an RDL; never shown. | — (data hygiene) |
| Swing | **CUT** | sets → M8 Hinge, M6 Squat | Weak, mixed jump evidence; power covered by jumps and strength by the deadlift. Cutting it also removes a technique-sensitive lift for unsupervised youth. | Lake 2012 (small RCT, mixed); Young 2006 |
| Wall Sit | **KEEP** (core) | M9 Wall Sit | Patellar-tendon load on light days, Holds routine and Amber extra holds (a safety invariant). Rationale: tendon loading (Bohm 2015), not analgesia. | Bohm 2015 (MA); Paul 2020 (MA: isometric analgesia not superior) |
| Bent-Knee SL Calf Isometric | **MERGE AS VARIANT** | M10 Calf Raise · *bent-knee hold* | Same tendon; contraction type doesn't decide the adaptation, load does. | Bohm 2015 (MA) |
| Heavy Slow Calf Raise | **MERGE AS VARIANT** | M10 · *heavy slow* (adult default) | Same tendon, highest load: the adaptation driver. Adult Achilles-rupture risk in basketball. | Bohm 2015 (MA); Lemme 2018 (Obs) |
| Eccentric Calf Lower | **MERGE AS VARIANT** | M10 · *eccentric lower* | Same tendon, different contraction mode. | Bohm 2015 (MA); Bright 2023 (SR) |
| Side Plank | **KEEP** (core) | M11 Trunk Hold | Lateral trunk control; the cheapest core item; part of the Holds routine. | Reed 2012 (SR: marginal); J |
| Pallof Press Hold | **MERGE AS VARIANT** | M11 · *Pallof (anti-rotation)* | Already alternates with Side Plank in Micro A. | Reed 2012 (SR); J |
| Tall-Kneeling Press-Out (BW swap) | **MERGE AS VARIANT** | M11 · *press-out* (no band) | No-equipment version of the Pallof variant. | J |
| Dead Bug | **CUT** | — | Third anti-movement hold; core work gives marginal performance benefit, and lifts already demand bracing. | Reed 2012 (SR); Prieske 2016 (RCT) |
| KB / DB RDL, Single-Leg RDL (Library extras) | **MERGE AS VARIANT** (Library only) | M8 · *RDL* | Hinge variants; watch-only. | J |
| Hanging Knee Raise (Library extra) | **CUT** from Library | — | Core, no jump link, needs a bar. | Reed 2012 |

**Risk check (effectiveness over brevity):** nothing that trains a distinct jump quality is cut. The two cuts (Swing, Dead Bug) are the two weakest-evidenced items, and their time is reinvested in strength sets (§6.3).

---

## 6. Final program

### 6.1 Core movement list: 10 + 1 assessment (the Library keeps 11 entries)

| # | Movement | Quality | Variants (regression → progression; swaps) | Youth default | Adult default |
|---|---|---|---|---|---|
| M1 | **Approach Jump** | Bounce · technique, RFD, slow SSC | Speed stage 1–5 (walk-in → full) · *stick* → *drive* · sub-max ~70–85% · **with ball** · **Max Touch** (gated) · primer | Stage cap 3 in Block 1; stick landing Wk 1–2; Max ≤ 1 session/wk | Achilles ≥ 3/10 → sub-max; no max within 48 h of a game |
| M2 | **1-Foot Approach Jump** | Bounce · one-foot take-off (P6) | Easy run-in → game pace · **with ball (layup gather)** · primer | Counts toward ≈ 40 single-leg contacts | ~85% effort |
| M3 | **Pogo Hops** | Bounce · fast SSC, ankle stiffness | Low 2-foot → reactive 2-foot → **single-leg** · primer | 2-foot through Block 1 | Same, 6/leg on single-leg |
| M4 | **Rebound Jump** | Bounce · drop jump, braking + drive | Box height 20 → 30 cm | ≤ 20 cm, from Wk 6 | 30 cm, from Wk 5 |
| M5 | **Bound & Stick** | Shock Absorbers · single-leg landing, frontal plane | **2-foot broad to stick** → **single-leg lateral bound to stick** | Broad variant first | Lateral variant |
| M6 | **Squat** | Engine · bilateral max strength | Bodyweight tempo (3 s pause) → goblet, 2 s pause → heavier goblet | 2–3 × 8, RPE ≤ 7.5 | 3 × 5–6, RPE 7–8 |
| M7 | **Single-Leg Squat** | Engine + Shock Absorbers | **Eccentric step-down (3 s)** → split squat → rear-foot-elevated split squat; BW / DB / KB | Step-down in Block 1 | Split squat from Wk 3 |
| M8 | **Hinge** | Engine · posterior chain | **Glute bridge march** (no gear) → DB suitcase / trap-bar deadlift; RDL (Library) | 2–3 × 6, RPE ≤ 7.5 | 3 × 4–6, RPE 7–8 |
| M9 | **Wall Sit** | Shock Absorbers · patellar tendon | Bilateral → single-leg | 2 × 40 s | Same |
| M10 | **Calf Raise** | Shock Absorbers · Achilles/soleus | **Bent-knee hold** (iso) → **eccentric lower** → **heavy slow raise**; alternate bent / straight knee | Hold (Block 1), eccentric lower (Block 2) | Heavy slow raise every week; hold on light days |
| M11 | **Trunk Hold** | Core Link | **Side plank** ↔ **Pallof hold** (alternating weeks) · press-out (no band) | Side plank | Same |
| A1 | **Jump Test** | Measurement | Wk 1, 4, 8; monthly in season | Postponed in growth deload | Away from games |

### 6.2 Session changes (proposal)

Names change to the parent movement plus a variant label; session keys, `o` codes and contacts don't change.

| Session | Change |
|---|---|
| B1 Wed (Wk 1–4) | Dead Bug cut (−2 sets); **Hinge 2 → 3 sets** (from Wk 2) |
| B1 Mon (Wk 1–4) | **Squat 2 → 3 sets** from Wk 3 (+~1.5 min; see Q2) |
| B2 Wed (Wk 5–8) | Swing cut (−2 sets); **Squat 2 × 6–8** added in its slot (same `o` "3K" or a new `o`; decide in build) |
| B2 Fri (Wk 5–8) | Dead Bug cut; **Hinge 2 → 3 sets** |
| Micro A | Hinge / Single-Leg Squat alternation **2 → 3 sets** |
| Micro B | Swing cut; session ~13 → ~11 min. Option: keep a 1 × 5 light "jump-squat" primer for adults (Q5) |
| All | Rename per §6.1; Modify lines unchanged in wording except new variant labels |

### 6.3 Weekly volume before → after

Advanced track, typical weeks. Contacts = foot contacts (`s × c`). Strength = working sets. Before numbers come from `data.js`.

**Youth**

| Quality | B1 Wk 2 before → after | B2 Wk 6 before → after | Phase 2 week before → after |
|---|---|---|---|
| Approach / specific jumps (contacts) | 36 → 36 | 44 → 44 | 17 → 17 |
| Pogo / rebound / bound (contacts) | 56 → 56 | 56 → 56 | 10 → 10 |
| Single-leg contacts | 0 → 0 | 68 → 68 (max 32 in one session; under the ≈ 40 cap) | 4 → 4 |
| Knee-dominant strength (sets) | 4 → 4 (5 from Wk 3) | **2 → 4** | 0/2 alt → 0/3 alt |
| Eccentric single-leg (sets) | 2 → 2 | 0 → 0 | 0 → 0 |
| Hinge strength (sets) | 4 → **5** | 2 → **3** | 2/0 alt → 3/0 alt |
| Hip power: Swing (sets) | 0 → 0 | 2 → **0** | 2 → **0** |
| Calf / Achilles (sets) | 6 → 6 | 6 → 6 | 3 → 3 |
| Patellar iso (sets) | 2 → 2 | 2 → 2 | 0 → 0 |
| Core (sets) | 6 → **4** | 6 → **4** | 1 → 1 |

**Adult**

| Quality | B1 Wk 2 before → after | B2 Wk 6 before → after | Phase 2 week before → after |
|---|---|---|---|
| Approach / specific jumps (contacts) | 33 → 33 | 44 → 44 | 17 → 17 |
| Pogo / rebound / bound (contacts) | 48 → 48 | 50 → 50 | 10 → 10 |
| Knee-dominant strength (sets) | 4 → 4 (5 from Wk 3) | **2 → 4** | 0/2 alt → 0/3 alt |
| Hinge strength (sets) | 4 → **5** | 2 → **3** | 2/0 alt → 3/0 alt |
| Hip power: Swing (sets) | 0 → 0 | 2 → **0** | 2 → **0** |
| Calf / Achilles (sets) | 8 → 8 | 7 → 7 | 4 → 4 |
| Core (sets) | 6 → **4** | 6 → **4** | 1 → 1 |

**Totals:** Phase 1 contacts unchanged (youth 744, adult 654). Phase 1 strength sets rise by about 25%. Core sets fall by a third. Swing volume goes to zero; its hip-extension power stimulus is still delivered by about 100 jump contacts a week.

---

## 7. Step 5: Data model plan (plan only)

### 7.1 What exists today
- Exercise rows carry `n` (name) and `o` (order code). Logs are keyed **`S.sets[sid][o]`**, **`S.kg[sid][o]`**, `S.clean["sid:o"]`, `S.bw["sid:o"]`, `S.touches[{sid, o}]`.
- **`S.lastKg[ex.n]`** is keyed by display name.
- The same exercise uses different `o` codes across sessions (the calf hold is `1B`, `5C`, `4B`, `H2`), and one `o` can hold different exercises (`pf.adult` swaps the calf hold for Heavy Slow Calf Raise on the same `o`; Micro A's `alt` swaps Deadlift ↔ Split Squat on `4A`). So "history of the Hinge" can't be read from logs today without re-running the profile/alternation logic.

### 7.2 Schema change
Add two fields to every exercise row and to every override that changes the movement or variant:

```js
{ o: "4A", mv: "hinge", vr: "trapbar", n: "Hinge", ... }          // DATA
{ o: "4A", mv: "hinge", vr: "dbsuitcase", ... }                    // DATA_BASIC
pf: { adult: { vr: "heavyslow" } }                                  // calf raise, adult
alt: { even: { mv: "sl_squat", vr: "split" } }                      // Micro A even weeks
```

New catalogue constant (in `data.js`, replacing most of `LIB` and `DEMO_MATCH` regexes):

```js
const MOVES = {
  approach: { n: "Approach Jump", ql: "bounce", metric: "contacts", touch: true,
    vr: { std: {...}, ball: { n: "with ball", dm: "<demo id>", ball: true }, max: {...} } },
  hinge:    { n: "Hinge", ql: "engine", metric: "kg",
    vr: { trapbar: { dm: "Trap-Bar Deadlift" }, dbsuitcase: { dm: "Dumbbell Suitcase Deadlift" },
          bridge: { n: "Glute bridge march", metric: "reps", bw: true } } },
  calf:     { n: "Calf Raise", metric: "kg|sec",
    vr: { hold: { u: "sec" }, ecc: {...}, heavyslow: {...} } },
  ...
};
```

- `n` on a row becomes **derived**: `MOVES[mv].n` (plus the variant label in the Player subtitle). Spec 07's "one name" rule is then enforced by construction.
- Variant-level `dm` (demo), `metric` and `u` let one movement show the right clip and log the right unit.
- `BW_MAP` entries become `vr` keys (`bridge`, `broad`, `pressout`) rather than separate names.
- Invariants kept: session IDs unchanged; `o` codes unchanged; contacts (`c`, `sl`) and the safety fields (`lc`, `pre`, `iso`, `gate`, `max`) unchanged; new per-athlete data stays inside the state JSON.

### 7.3 Logs and history (one record per movement)
- **Keep storing logs by `sid` + `o`**; that is the safe invariant.
- Add **`S.logMeta["sid:o"] = { mv, vr, d }`**, stamped when the first set is logged (the same moment `S.ran` is stamped). This freezes which variant was actually done, even if the program data later changes.
- New pure function **`historyOf(mv)`** → `[{d, sid, o, vr, sets, kg, contacts}]`, built from `logMeta` + `sets` + `kg`. The Library detail, a Me → History "by movement" view and progress charts read it.
- **`S.lastKg`** is re-keyed from name to `"mv:vr"` (a trap-bar deadlift load must not prefill a suitcase deadlift).
- Progress per movement: best load per variant (`kg`), total contacts per week (jumps), best touch (already in `touches`; add `mv`).

### 7.4 Migration of existing logs
- The app is **unreleased** (CLAUDE.md §6: "No migration"), so no production data needs moving.
- For dev/test devices and imported backups: on load, `normalize()` backfills `logMeta` for every `S.sets[sid][o]` without one by running the existing `effEx(sid, ex)` with the saved profile, gear track and season-week parity. That resolves `pf`, `alt` and BW swaps to `mv` / `vr`. `lastKg` entries are mapped name → `mv:vr` by a fixed table (old name → new key) and the old keys are dropped.
- The backup format gains `logMeta`; older backups import through the same backfill.

### 7.5 UI impact
- **Player:** title = movement name ("Hinge"); subtitle = variant ("Trap-bar deadlift"); demo from the variant's `dm`. The Modify line still explains why (youth, light day, no equipment, max week). Load placeholder comes from `lastKg[mv:vr]`.
- **Today:** groups and gear chips are unchanged; names get shorter (fewer distinct names per week).
- **Videos (Library):** 11 entries instead of 27. Each detail page lists its variants as chips with their own clip; filters still work (quality, muscle, equipment are per variant).
- **Me → History:** a new "By movement" list: last done, best load or best touch, and contacts per week.
- **Tests to add:** every row has `mv` in `MOVES` and `vr` in `MOVES[mv].vr`; no session has two rows with the same `mv` (except the warm-up Approach Jump before a test); `historyOf` returns the same totals as the per-session logs; contacts per session ≤ the pre-change totals.

---

## 8. Open questions (owner decisions)

| # | Question | My recommendation |
|---|---|---|
| Q1 | Approve the 10 + 1 movement list and the verdicts in §5? | Yes. |
| Q2 | Extra strength sets add about 1–2 min to some sessions (22 → ~23–24 min). Accept, or trim rest elsewhere? | Accept; strength is the main gap and the best-evidenced lever after jumping itself. |
| Q3 | Add a **Nordic hamstring** variant (adults; slider curl for youth) under the Hinge? | Not now. Strong prevention evidence (van Dyk 2019) but mostly field sports; revisit if athletes report hamstring strains. |
| Q4 | Ankle-sprain resilience: move **Bound & Stick (2-foot broad variant)** into Block 1 Fri, in place of one pogo set (contacts stay equal)? | Yes for athletes who report a previous ankle sprain (McGuine 2006: the benefit is mainly there); optional for others. |
| Q5 | Adults only: add a **light loaded jump** (DB jump squat, 10–20% body weight) as an M6 Squat power variant in Block 2 / Micro B? | Optional. Evidence for power training is good (Morris 2022; Cormie, unverified), but it adds landing load; keep it gated like other jumps. |
| Q6 | Add a one-time prompt for youth: "Have a coach or physio check your squat, hinge and landing technique"? | Yes (copy only). Position statements assume supervision (Faigenbaum 2009; Lloyd 2014). |
| Q7 | Spec 06 cites Reed 2012 under the wrong title, and six references are still unverified. Fix in the same change? | Yes: correct Reed, verify Byrne, Cormie, Alfredson, Beyer, Rio, Hewett before release. |
| Q8 | Professional review: spec 06 §6 already asks for a CSCS or sports physio to check youth doses (box ≤ 20 cm, ≈ 40 single-leg contacts, contact totals). | Still open, and more important than any change here. |

**When something needs a professional:** any pain that reaches Amber twice in a week or Red at all; heel pain (Sever's) or below-kneecap pain (Osgood-Schlatter) in a growing athlete; any Achilles pain or stiffness in an adult that lasts into the next morning; a previous ankle sprain, ACL or knee surgery; and the first technique check for any youth starting loaded lifts.

---

*If approved, the build follows CLAUDE.md §9: update spec 06 (rows) and spec 07 (catalogue) first, then a new spec for the `mv`/`vr` model, then data, then app, with tests. No code or spec was changed in this review.*
