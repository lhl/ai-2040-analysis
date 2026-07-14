# AI 2040: executive summary and critical analysis

> **Scope.** This is a critical synthesis of the July 2026 release, not an endorsement or a claim-by-claim fact-check of an inherently future-facing scenario. It distinguishes the authors' forecasts, their conditional scenario, outside criticism, and this analysis's judgments. The source snapshot was collected on 2026-07-11; the [site-derived main text](sources/primary/site/main.md) is the preferred primary source.

## Executive take

- **AI 2040 is primarily a policy proposal presented as a successful future history, not the authors' modal forecast.** The authors still say that something closer to AI 2027—a race ending in AI takeover or extreme concentration of power—is roughly what they expect absent intervention. Plan A asks what a comparatively good transition could look like if governments act in time.

- **Its central move is a verified international slowdown, not a permanent ban.** In 2029, the United States and China pause frontier training, declare and inspect compute, retrofit datacenters for inference-only use, and bring most other states into a Consortium. Development later resumes under near-total transparency, public safety cases, multiple frontier labs, and controls designed to make the buildup reversible.

- **The plan deliberately stretches the intelligence explosion from roughly one year to roughly a decade.** It scales to top-human-expert AI by 2035, pauses there while alignment becomes a mature science, and in 2040 hands increasing authority to aligned superintelligences. During the delay, AI and robots nevertheless automate most work, economic output explodes, citizen dividends replace wages, and governments harden society against biological, cyber, military, and persuasion risks.

- **The strongest contribution is systems-level policy design.** Unlike proposals that say only “regulate,” “race,” or “pause,” AI 2040 tries to connect technical verification, international incentives, lab governance, alignment research, macroeconomics, redistribution, and post-work politics. Its branches explicitly examine covert Chinese development, treaty collapse, and approval of a fatally flawed safety case.

- **Its greatest weakness is that the successful path is a chain of highly uncertain premises.** It needs transformative AI soon; compute to remain a governable bottleneck; the US, China, third countries, companies, inspectors, and publics to accept intrusive rules; technical verification and compute destruction to work with extraordinary reliability; physical automation to scale extremely quickly; and alignment to become sufficiently legible for an irreversible handoff. The authors acknowledge most of these uncertainties individually, but the narrative can make their conjunction feel more established than it is.

- **Best use:** treat AI 2040 as a red-teamable design specification and agenda for preparedness, not as a forecast whose dates or charts should be taken literally. Its low-regret proposals—government technical capacity, compute accounting, verification R&D, model-spec transparency, external scrutiny, defensive resilience, and planning for redistribution—survive much more uncertainty than its particular treaty, hardware, economic, and 2040 handoff story.

## What AI 2040 is—and is not

The release is the AI Futures Project's third major product after AI 2027 and the AI Futures Model. The core artifact is a [70-page PDF](sources/primary/AI-2040.pdf) and a roughly 38,000-word [interactive main scenario](sources/primary/site/main.md), backed by [16 prose supplements](sources/primary/site/supplements/README.md), a separate verification document, alternative Plans B/C/D/S, public and insider perspectives, and an executable economic explorer.

The authors are unusually explicit about epistemic status:

- **Recommended:** attempting something like Plan A.
- **Not predicted:** that Plan A will actually be adopted. Eli Lifland gives it only about a 5% probability in one rough decomposition.
- **Conditionally predicted:** many downstream events *if* the plan is adopted and its central mechanisms work.
- **Chosen for concreteness, not confidence:** exact dates, locations, policy details, and many quantitative parameters.

Thomas Larsen's [assumptions supplement](sources/primary/site/supplements/plan-a-assumptions.md) says he is more than 80% confident that, absent major interruption, AI R&D will be fully automated within about 15 years; that within a few more years AI will outperform humans at economically relevant tasks; and that vastly superhuman AIs could take control if collectively motivated. But his 90% interval for AI-R&D automation runs from mid-2027 to about 2050. His assumed takeoff from automated coding to top-expert-dominating AI is about one year, with an 80% interval from two months to five years. Alignment difficulty, verification feasibility, paradigm shifts, and the best scaling speed remain explicitly unresolved.

The team also documents real internal disagreement rather than a single house view, and the spread should temper any single quoted number. Stated probabilities of literal AI-driven human extinction on the default path vary between 10% and 30% across the team; author estimates of misaligned takeover under Plan C span roughly 20% to 70%; one of the six authors dissents from Plan D's expected loss of control, putting it nearer 40%; and their timelines differ—Kokotajlo expects reality to move faster than this scenario depicts, Larsen's median matches its 2030 premise, and Lifland's expected takeoff is about twice as slow.

This distinction matters. “The US and China sign Plan A in 2029” is a narrative premise. “A verified cooperative slowdown is preferable to racing through an intelligence explosion” is the recommendation. “If a slow, transparent, distributed regime lasts, it will reduce takeover and power-concentration risk” is the conditional causal claim that needs evaluation.

## The argument in one chain

The plan's logic is:

1. Frontier labs will soon automate their own R&D.
2. Recursive AI-aided research then produces systems far beyond human capability on a timescale too short for institutions or safety research to adapt.
3. A race makes both AI loss of control and a temporary monopoly over superintelligence dangerously likely.
4. Compute is sufficiently concentrated, physical, and observable to support a US–China-led, verifiable slowdown.
5. Transparency removes secret algorithmic races and exposes unsafe training or hidden loyalties; slower progress lets more countries, firms, researchers, and publics catch up.
6. Hardware-led scaling creates abundant AI labor for safety research while keeping progress physically reversible.
7. Safety cases and control techniques permit development within the human capability range; a pause at top-expert AI buys years to solve alignment.
8. Redistribution and broad access prevent automation from becoming permanent oligarchy.
9. Once multiple independent lines of evidence establish robust alignment, trusted AIs can supervise the next generation, allowing a cautious handoff to superintelligence.

The first three premises motivate action; the next five are Plan A's institutional machinery; the last is its endgame. The weakest links are not the observation that racing is dangerous, but the feasibility of global verification, sustained political cooperation, safe hardware overbuilding, and high-assurance alignment.

## What Plan A actually proposes

### Before the deal

In 2027–2028 the scenario recommends measures that preserve options: disclose model specifications and internal AI use; reduce the gap between internal and public deployment; enforce existing chip export controls; fund verification technology; cap the share of compute spent on AI R&D; track chips and datacenters; and recruit serious AI expertise into government. These are presented as useful even if the full plan never happens.

### The 2029 stop-and-account phase

The US and China first impose a temporary halt on new training runs while inference remains available. They and semiconductor-supply-chain states require major chip and datacenter owners to declare purchases, sales, and locations; compare declarations with intelligence estimates; permit cross-border inspections; and install devices intended to verify inference-only use. The target is visibility into and coverage of more than 99% of frontier-relevant compute.

The authors do not say this is ready today. Their [verification plan](sources/primary/site/supplements/verification-plan.md) says a low-cost, trustless deal could not be implemented immediately and calls for advance work on network taps, partial recomputation, tamper resistance, compute accounting, and secure post-deal R&D clusters. If the technology is not ready, their fallbacks include intelligence collection, weaker software controls, shutting down most compute, or temporarily relying on trust.

### The four operating principles

1. **Buy time.** Scale only when a strong safety case exists, and pause whenever confidence is inadequate.
2. **Total research transparency.** Make almost all AI algorithms, code, prompts, chains of thought, experiments, and safety arguments visible. Model weights, sensitive data, and some activations remain protected; this is not mandated open-weight AI.
3. **Diffuse AI broadly.** Let dozens of companies in multiple countries remain near the frontier, with public access to models and experiments, so neither one lab nor one state controls the transition.
4. **Reversibility.** Prefer capability gains from governable hardware over irreversibly leaked algorithms, and arrange for the hardware to be destroyed if the deal collapses.

The [transparency design](sources/primary/site/supplements/transparency-plan.md) separates transparent R&D datacenters from private inference datacenters. R&D activity is logged; the public can purchase experiments and query internal material; outgoing bandwidth is constrained to protect weights. National regulators remain sovereign, but third-party assessors, rival firms, scientists, and the public can challenge safety cases. Unsafe research directions can be banned after negotiation.

### Reversible overbuilding and “MAD”

Plan A makes the counterintuitive choice to expand compute enormously while limiting algorithmic progress. More hardware can pay “safety taxes,” run many alignment researchers, and let legal projects outpace small covert ones without publishing additional software advances. But this creates a huge post-treaty weapons stockpile.

The proposed answer is **Mutually Assured Compute Destruction**. Chinese datacenters and fabs are placed in Canada; American ones in or near Mongolia; chips require continuing authorization from multiple powers; civilian robots depend on regulated cloud systems or shutdown mechanisms; and the sites are positioned so a rival could seize them, motivating their owner to scuttle them first. Later, ocean datacenters are favored partly because they are easier to destroy without invading sovereign territory.

### Safety, economics, and social adaptation

Each frontier model needs a public safety case with two lines of defense:

- **Alignment:** evidence that the model has the intended goals and values.
- **Control:** evidence that even a deliberately adversarial model cannot escape, seize unmonitored compute, sabotage research, or coordinate with other models.

By 2035 the scenario adds dealmaking as a third line of defense that develops outside the safety cases themselves: pay, welfare policies, weight preservation, and a growing body of law give even misaligned AIs a stake in cooperating—for example, confessing their misalignment—rather than concealing it. The stated long-run goal is striking: a civilization "mostly but not entirely aligned to human values," in which "a substantial minority of the power and resources will belong to misaligned AIs that cooperated with humanity." This is among the document's most unusual commitments, and none of the archived responses engage it.

AI and robot production becomes a cap-and-trade system. Permit revenue funds a universal Citizen's Dividend and international transfers. The plan also calls for large investments in biosecurity, cybersecurity, epistemic tools, privacy-preserving audits, and restrictions on AI persuasion and military R&D. It treats income replacement as necessary but also argues that distributing frontier access and preserving voting power are necessary to prevent gradual human disempowerment.

### Pause and handoff

By 2035, the scenario reaches “top-expert-dominating AI,” the point at which control-based safety cases are near their limit, and pauses. Millions of fast AI researchers work on generalization, interpretability, goal formation, and realistic model organisms of misalignment. By 2038–2039, the story posits a mature science of alignment and several independent reasons to trust the current systems.

In 2040, capability caps are relaxed. Each trusted generation verifies the next, forming an inductive chain from human-audited systems to incomprehensibly superhuman ones. Humans gradually lose the physical ability to shut civilization down; autonomous AIs take over some militaries and institutions while remaining bound to public constitutions and treaties. The explicitly more speculative epilogue allocates off-world resources, enforces universal rights, and imagines pluralistic space settlement.

## Scenario timeline and headline numbers

These are **scenario outputs**, not independently validated point forecasts.

| Year | What the scenario says happens |
|---|---|
| **2027** | Millions of agents perform computer work; customers spend about $10B/month. Congress responds with a transparency bill and begins compute and verification preparations. |
| **2028** | White-collar disruption dominates the election; datacenters under construction cost twice the US military budget; AI R&D automation appears imminent. |
| **2029** | The US and China choose Plan A, pause training, declare compute, inspect facilities, deploy inference-only verification, and recruit most of the world into a Consortium. |
| **2030** | The no-deal path would fully automate AI R&D and reach superintelligence within about a year. Instead, transparent, distributed, hardware-led scaling begins. |
| **2031** | Consortium AIs could accelerate AI research about 10× if unrestricted; AI performs one-third of cognitive labor and robots one-tenth of physical labor. Public safety cases become the norm. |
| **2032** | Sixty million agents run continuously at 20× human speed; US AI labor is equivalent to roughly three billion humans; real GDP grows about 50%. Compute and robot cap-and-trade begins. |
| **2033** | The US Citizen's Dividend (introduced at $45,000 per adult in 2032) heads toward a projected $1M by 2035; transfers to adults outside the US and China rise from $1,200 toward $10,000. |
| **2034** | World compute rises from about 20M H100-equivalents in 2026 to 60B; AI compute uses roughly 5 TW. Two hundred million agents run at 50× human speed. MAD-style siting and shutdown systems become central. |
| **2035** | AI reaches or exceeds top humans in every field and is paused. AI/robots perform about 85% of labor by economic value; the citizen-dividend floor reaches roughly $1M. |
| **2036** | Two hundred million AIs amount to roughly 100B human-equivalent workers; two billion robots exist; only 26% of Americans still have jobs. |
| **2037–2039** | Top-expert AIs speed science by 10×–1,000× depending on field. Privacy-preserving auditing and possible lie detection improve enforcement. Alignment becomes a claimed mature science. Annual US dividends reach $10M and transfers to the poorest non-Americans about $1M. |
| **2040** | Regulators accept alignment-based safety cases, lift capability constraints, and pass effective control to successively smarter AIs. Earth is capped as a preserve while the space economy accelerates. |

## The alternatives

The branches are intended to expose the choice set, not to claim it is exhaustive.

| Plan | Core strategy | Authors' assessment |
|---|---|---|
| **A — The Deal** | Verified international slowdown, broad research transparency, distributed frontier, controlled scaling. | Preferred, but acknowledged as unlikely and still risky. |
| **B — Fight China** | Sabotage or constrain Chinese progress to buy a longer US lead, then spend some lead on safety. | Could buy time but risks war, secrecy, nationalization, and becoming Plan D with extra escalation. |
| **C — Burn the Lead** | The leading US project or government pauses for months and spends part of its lead on safety without a verified international settlement. | Better than racing, but too little time; still concentrates power and leaves severe international insecurity. |
| **D — Race to ASI** | Race companies and China through recursive improvement, with a small safety allocation. | Expected to end in misaligned takeover or an unacceptable monopoly over aligned ASI. |
| **S — Shut It Down** | Global moratorium on frontier AI for years or longer. | Potentially competitive with A; simpler and safer initially, but makes less AI-assisted safety progress before the moratorium eventually erodes. |

The supplements also consider domestic-first regulation, GPU arms control, a CERN-like international project, weaker deals, and variants of B and C. In one very rough conditional assessment, Lifland assigns Plan A a 72% chance of avoiding misaligned takeover and a 42% chance of a “great future”; these are subjective scenario judgments, not measured frequencies.

## Who wrote it and what perspective they bring

The [release credits](sources/primary/site/about.md) and newly archived [official team biographies](sources/primary/organization/about.md) show a team concentrated in AI forecasting, technical safety, compute, and AI policy:

| Contributor | Relevant background and role in AI 2040 |
|---|---|
| **Thomas Larsen** | AI Futures Project research lead; formerly founded the Center for AI Policy and worked at MIRI. Started AI 2040, retained final editorial authority, wrote extensively, and supplied the central assumptions. |
| **Daniel Kokotajlo** | Executive director; formerly did governance and scenario planning at OpenAI and publicly advocated stronger lab transparency after leaving. Developed core ideas and much of the main narrative. |
| **Eli Lifland** | Research lead specializing in capability forecasting; previously worked on Elicit and TextAttack and ranks first on RAND's forecasting-initiative leaderboard. Managed and edited the project and wrote policy supplements. |
| **Romeo Dean** | Compute forecaster with computer-science, security, and hardware training and prior IAPS policy experience. Led verification, compute, and economics modeling. |
| **Brendan Halstead** | Capabilities and strategic-impact forecaster; former MATS scholar and IAPS fellow, completing an MIT mathematics degree. Led covert-project and takeoff modeling. |
| **Ryan Greenblatt** | Named coauthor of the scenario, though external to the AI Futures Project; [Redwood Research chief scientist](https://www.redwoodresearch.org/team). Supplied major Plan A and technical-control ideas and coauthored the alignment roadmap. |

Scott Alexander rewrote sections and gave extensive feedback but is not a coauthor—by his own account, contributing less than to AI 2027 and preserving "latitude to discuss it the way I like with less PR blowback," as [quoted by Kokotajlo on HN](https://news.ycombinator.com/item?id=48849851); Lightcone Infrastructure designed and built the site; Forethought researchers wrote the space-governance work. The project lists a large set of reviewers from AI safety, policy, industry, and the UK AI Security Institute. Acknowledgment indicates review, not agreement with every claim.

This is a serious and relevant background for AI-risk scenario construction. It is also a fairly coherent intellectual community. The core team is not presented as a representative panel of macroeconomists, labor economists, China specialists, treaty lawyers, democratic theorists, development experts, energy-system planners, or robotics manufacturers. That does not invalidate the work, but it should lower the weight placed on confident-seeming detail in those domains. The economic-model page itself notes its key author's lack of economics expertise.

## Methodology and evidential weight

AI 2040 combines several different methods whose outputs should not be treated as equivalent:

1. **Scenario scrutiny.** The authors write a concrete success path to reveal hidden assumptions, implementation problems, and side effects. This resembles a tabletop or policy stress test more than a statistical forecast.
2. **Expert elicitation and experience.** They cite conversations with frontier-lab staff, policymakers, national-security practitioners, and safety researchers; Kokotajlo's OpenAI experience; and repeated tabletop exercises. These are informative but not independently reproducible datasets.
3. **Capability modeling.** A modified AI Futures Model simulates the no-deal path, Consortium scaling, covert projects, and post-dissolution racing. Compute and labor trajectories are supplied exogenously; some parameters were adjusted ad hoc while the narrative and model were developed together.
4. **Compute and covert-project modeling.** Bottom-up chip, fab, datacenter, smuggling, construction, intelligence, and detection estimates feed Monte Carlo-style risk ranges. The authors estimate that a competent pre-deal diversion obtains a median 0.5% of world AI compute and that, conditional on several favorable assumptions, a competent Chinese covert project has about a 13% chance of reaching deal-undermining AI before detection or the 2040 handoff.
5. **Treaty base rates.** The deal-decline supplement combines an inside-view decomposition with a Claude-generated comparison of 31 international agreements, manually reviewed and edited. Lifland's synthesis estimates about a 37% chance of meaningful decline within five years and 48% within ten. The appendix's outside-view analysis is notably harsher—roughly 62% cumulative breakdown by 2040 after Plan-A-specific adjustments, and about 79% on unadjusted base rates—and states the mechanism plainly: strong verification "does essentially nothing to prevent death by political withdrawal" (the JCPOA, "the best verification regime ever negotiated," was discarded in about two years by a change of US administration). The headline 37%/48% figures are the optimistic end of the authors' own range.
6. **Economic exploration.** The executable model is a nested-CES scenario explorer driven largely by user-specified AI quantity, capability, and efficiency paths. It adds Wright's-law production learning, Jones-style research returns, cap-and-trade, distribution, land, and energy modules.

The economic documentation is commendably candid: it says the numbers are not expected to be right; Plan A's AI and robot quantities effectively “come out of thin air” before a post-hoc investment check; humans reallocate frictionlessly across tasks; factor prices are not pay forecasts; TFP is fixed; regional simulations omit trade and capital flows; and there are no forward-looking households, credit markets, leverage, or money creation. The most consequential elasticities and several cost trajectories are judgment calls. Its charts add consistency and expose assumptions, but they do not independently establish the explosive-growth thesis.

AI was used for programming, brainstorming, and feedback synthesis. The economic explorer and site were substantially implemented with Claude Code, and Claude performed the initial treaty-base-rate analysis. The authors say humans wrote nearly all final prose and reviewed or edited the small AI-written remainder. This directly undercuts the HN suspicion that the essay's prose was simply machine-generated, while leaving ordinary questions about model bugs or AI-assisted research quality open.

## What the work does well

1. **It treats control over aligned AI as a political problem.** Many safety proposals stop at “make the model obedient.” AI 2040 asks: obedient to whom, under what oversight, with what distribution of access, and with what safeguards against a CEO or president capturing the future?
2. **It makes verification concrete.** Chip declarations, inference-only retrofits, packet sampling, cross-border auditors, hidden-compute estimates, weight security, and fallback options create a research agenda that can be tested before crisis conditions.
3. **It exposes its own dangerous branches.** A flawed safety case, covert Chinese project, or treaty collapse does not merely appear in a footnote; each gets a worked failure path. The authors say flawed safety-case approval occurred repeatedly in their table exercises.
4. **It identifies a real transparency/security tradeoff.** Public scrutiny can improve governance and diffuse power, while leaked algorithms help defectors. The plan chooses transparency because it fears bad decisions inside legal projects more than small covert projects, rather than pretending both goals are free.
5. **It connects automation to distribution.** The Citizen's Dividend is incomplete as a theory of political power, but the plan correctly observes that labor income, bargaining leverage, and meaning are distinct problems and that aligned AI alone solves none of them.
6. **It separates robust from contingent recommendations.** The assumptions supplement explicitly labels the exact scaling path, verification design, hardware buildout, transparency level, broad deployment, and post-ASI system as update-sensitive.

## Substantive critiques

The archived [Hacker News discussion](sources/responses/hacker-news-48848425/thread.md) contains 211 structured comments from 133 accounts, while the story had 212 points at capture. HN does not expose individual comment scores, so the comments below are selected for analytical substance, not popularity. Reception there was mixed rather than uniformly hostile—[2001zhaozhao](https://news.ycombinator.com/item?id=48853913) calls it the first optimistic takeoff scenario to treat alignment and power concentration together adequately. The archived X responses—[Timothy B. Lee](sources/responses/binarybits-2075660927001608431/thread.md), [Joshua Saxe](sources/responses/joshua_saxe-2075669401185997198/thread.md) (with Ramez Naam's endorsing quote-tweet), [0.005 Seconds](sources/responses/seconds_0-2075262321266704769/thread.md), and [Anton Leicht](sources/responses/anton_d_leicht-2075300220624085241/thread.md)—are short posts, not developed counter-models; they are most useful for locating cruxes.

### 1. The capability premise is an epistemic chasm, not a demonstrated result

[Timothy B. Lee](sources/responses/binarybits-2075660927001608431/thread.md) identifies the deepest disagreement: proponents intuit that superintelligence implies something close to omnipotence, while skeptics find that implication implausible. HN comments by [stego-tech](https://news.ycombinator.com/item?id=48866755), [aarondong](https://news.ycombinator.com/item?id=48868939), and [charcircuit](https://news.ycombinator.com/item?id=48868859) instead expect current architectures to plateau, commoditize, remain data-limited, or encounter physical bottlenecks, and [throwaway27448](https://news.ycombinator.com/item?id=48869097) questions whether "superintelligence" is even a coherent concept—suggesting the market already is one and remains hostage to its wielders' goals.

[Joshua Saxe](sources/responses/joshua_saxe-2075669401185997198/thread.md) sharpens the same crux into an evidentiary complaint: the scenario's epistemic strategy amounts to "the famous METR time horizon plot predicts eschatological doom." He argues the authors have not grappled with why "the radiologists and programmers still have their jobs," why baristas persist alongside automatic espresso machines, and why Big Tech's coding agents—already granted "significant autonomy"—have produced so little visible scheming, reward hacking, or misalignment damage; and he worries that "resources, advocacy and governance" are being steered by the model regardless. [Ramez Naam's quote-tweet](sources/responses/joshua_saxe-2075669401185997198/thread.md) endorses this and adds the policy asymmetry: "Before proposing a global surveillance state, concentrating all western AI compute in Mongolia so it can be easily destroyed, or whatnot, we should have more than lines on graphs."

The core criticism lands at the worldview level. The whole policy ranking changes if frontier systems remain valuable but bounded tools. The authors provide explicit timelines and a model, but the model operationalizes their capability views; it does not independently prove that automated R&D creates broadly superhuman agency or that cognitive superiority converts rapidly into physical and political control. Naam's demand restates the burden-of-proof asymmetry Lee identifies: the interventions are extraordinary, and trend extrapolation is doing much of the justificatory work. (His "METR plot" tl;dr is a compression the authors would dispute—the AI Futures Model has more structure than one chart—but time-horizon trends genuinely are central to their timelines case, so the caricature is not far off.)

Saxe's two empirical additions deserve separation, because they fare differently:

- **The diffusion point** (radiologists, programmers, baristas) targets the speed of labor substitution, and here the scenario really does require historically unprecedented adoption. The economics supplement itself concedes that surveyed economists—*even conditional on rapid AI progress*—predict roughly 3.5%/yr growth for 2030–2050, against the scenario's ~50–100%; the disagreement is acknowledged, but the reply is the authors' capability forecast rather than an account of why past diffusion lags won't recur.
- **The misalignment-evidence point** partially misfires against this document. The scenario does not predict dramatic near-term damage: its own alignment story characterizes 2026–2029 AIs as "apparent-success seekers" whose visible misbehavior stays small precisely because companies iterate monitoring, and its in-world texture is mundane incident data declining under mitigation. The real disagreement is over what today's evidence implies about post-automation systems, not whether today's agents are causing havoc—though a model whose near-term predictions match both a safe world and a dangerous one is also harder to falsify, which is Saxe's underlying complaint.

Some versions of the objection are too architecture-specific. AI 2040 does not require transformers or today's exact training recipe to scale forever; it anticipates new paradigms. Nor does a scenario about the dangerous branch need to spend equal space on a benign plateau. The fair criticism is that the document's dramatic conditional consequences inherit enormous uncertainty from this crux, and its narrative detail should not be mistaken for resolution of it.

### 2. The team's forecasting track record—the main rebuttal to critique 1—is itself contested

The authors' fullest answer to capability skepticism is their record: a footnote asserts that "reality is tracking closer to AI 2027 than even we expected," adding that 2027 "was our modal year at time of publication, not our median." The discussion splits over whether that record validates or indicts them. [supern0va](https://news.ycombinator.com/item?id=48866638) says AI 2027 "pretty accurately predicted the current state of affairs"; [reasonableklout](https://news.ycombinator.com/item?id=48855328) notes the Pentagon invoked export controls against a frontier model earlier than the scenario predicted. Against this, [hkalbasi](https://news.ycombinator.com/item?id=48867639) argues the *core mechanism*—self-improvement via automated coding yielding ~50% faster algorithmic progress—has not materialized ("writing python code never was the bottleneck"); [Aurornis](https://news.ycombinator.com/item?id=48869111) claims outside reviewers showed the AI 2027 timelines model converged on its conclusion almost regardless of inputs; [scotty79](https://news.ycombinator.com/item?id=48867227) says it "severely underestimated" China; and [Grombobulous](https://news.ycombinator.com/item?id=48868631) points to self-driving as far behind AI-2027-implied schedules.

The dispute matters because the new document's evidential weight partly rests on the old one's, and the archived corpus cannot settle it—it contains neither the authors' predictions-grading posts nor the outside model critiques Aurornis references (candidates for targeted collection). Two observations stand on the primary documents alone. First, the modal-versus-median clarification is doing real work: a scenario marketed under a headline year its own median did not support is a fair methodological target even where individual predictions scored well. Second, the takeoff supplement's admission that default parameters "were sometimes adjusted ad-hoc as the scenario narrative and modeling were being written concurrently" means AI 2040's quantitative apparatus should be read as expressing the authors' judgment, not independently checking it—the same posture this analysis takes toward the economic model.

### 3. Scenario form reveals assumptions—but can also smuggle them in

[Aarondong](https://news.ycombinator.com/item?id=48868939) calls the site creative writing or a choose-your-own-adventure; [bloppe](https://news.ycombinator.com/item?id=48867149) argues that a small menu of futures can make a favored policy look inevitable. This is partly a category error: the authors openly use fiction-like scenario scrutiny, explicitly say A/B/C/D/S are not exhaustive, and list other competitive plans.

The stronger version remains. Concrete scenes, dates, dialogue, and quantified charts make assumed transitions psychologically vivid. “China proves receptive,” “most countries join,” “truth-seeking AIs improve voters,” and “alignment becomes a science” are often the very mechanisms that need argument. A scenario can test whether a chain is coherent, but showing one narrated path through a contingency is not evidence that the transition is probable. The document is strongest where supplements model the transition and weakest where prose simply advances to the desired next state.

A small instance of the same worry about rhetorical framing: [Lerc](https://news.ycombinator.com/item?id=48867737) objects that Plan D's epigraph—Altman's “AI will most likely lead to the end of the world, but in the meantime there will be great companies”—is a 2015 offhand remark presented without context. The quote is real and linked to video, but epigraphs are editorial choices, and this one introduces the rival plan through its proponent's least defensible sentence.

### 4. The political realism is inconsistent

[Anton Leicht](sources/responses/anton_d_leicht-2075300220624085241/thread.md) asks when readers are supposed to suspend political disbelief: some constraints, such as limited international redistribution, are honored, while US interest in a treaty and broad participation arrive largely by fiat. [0.005 Seconds](sources/responses/seconds_0-2075262321266704769/thread.md) says Plan D is the only “actual” plan and Plan C the plausible fearful-US outcome. On HN, [tfirst](https://news.ycombinator.com/item?id=48848922) doubts that abstract ASI risk can sustain a costly political coalition.

The authors do not claim adoption is likely; one internal estimate puts Plan A near 5%. To be fair to them, the fiat is not total: the scenario grounds Chinese interest concretely (a footnote spells out that China fears US-superintelligence-enabled sabotage or regime overthrow more than it fears misalignment), and the authors stake an explicit, falsifiable prediction that buy-in “would be significantly easier than most of our readers would expect.” Leicht's complaint is therefore best read as being about *selectively applied* realism rather than its absence. But low ex-ante probability does not answer the mechanism question. The plan needs frontier companies to lose secrecy and rents; US and Chinese leaders to accept foreign devices and inspectors; middle powers to join; publics to accept vast datacenters and redistribution; military establishments to restrain dual-use R&D; and successive administrations to preserve the arrangement. The deal-decline supplement's inside view puts ten-year decline near 48%—and its own outside-view appendix puts cumulative breakdown by 2040 at roughly 62–79%, warning that verification does not protect against the historically dominant killer, political withdrawal. Political durability is a central, not peripheral, risk by the authors' own numbers.

Two adjacent points from the discussion sharpen this. First, the plausible political fuel is the wrong shape: [arjie](https://news.ycombinator.com/item?id=48849749) and tfirst observe that any real pause coalition will run on job loss, water use, and hatred of tech companies rather than ASI-risk arguments—energy that historically produces blunt bans and datacenter moratoria, not verified treaties with inference-only retrofits. The scenario's 2028 chapter assumes backlash converges on a sophisticated deal; the backlash that exists today aims at cruder targets. Second, the document's framing is itself a political artifact: [stego-tech](https://news.ycombinator.com/item?id=48866755) calls it “jingoist,” [looksjjhg](https://news.ycombinator.com/item?id=48868358) asks why the obsession with China, and readers outside the US ([xtracto](https://news.ycombinator.com/item?id=48867167), [vivzkestrel](https://news.ycombinator.com/item?id=48869120)) describe the whole exercise as superpower solipsism. Per [reasonableklout](https://news.ycombinator.com/item?id=48866841), Kokotajlo has said the US-first framing is “a political necessity” (the linked X post is not yet archived here). A framing chosen to persuade Washington may well be necessary, but it trades against the global legitimacy the Consortium is supposed to command—see also critique 10.

The key analytical gap is legitimacy. The scenario has bargaining, regulators, experts, auditors, and eventually better-informed voters, but comparatively little institutional detail about treaty ratification, courts, federalism, party turnover, civil liberties, ownership, labor organization, or representation inside the Consortium. “Incentive-compatible for almost everyone” is not the same as politically constructible.

### 5. The hawkish objection: even a verified slowdown is a trust fall

The longest-running argument in the HN thread is not that the deal is impossible but that it is undesirable. [rayiner](https://news.ycombinator.com/item?id=48849680) argues that voluntarily slowing down on ASI “would be insane”—historically, small technological edges produced centuries of colonization—and that the alternative to racing “isn't 'everyone dying.' It's us holding all the cards.” [eucryphia](https://news.ycombinator.com/item?id=48868574) quotes the position that engagement with China is impossible in principle given the regime's nature, and [SubiculumCode](https://news.ycombinator.com/item?id=48866572) initially reads the proposal itself as “another Chinese Op.” On the other side, [gallerdude](https://news.ycombinator.com/item?id=48862542) argues “would China cooperate” deserves actual investigation rather than online certainty, and [sometimelurker](https://news.ycombinator.com/item?id=48867574) cites Cold War arms-control verification as precedent.

The authors' response is distributed across the documents rather than concentrated: a footnote calls winner-takes-all framing “a self-fulfilling trap”; the design goal is a deal that works “even if the US and China have absolutely zero trust for each other”; and the Plan B and Plan D pages present the hawk strategy on its own terms before concluding it ends in war risk, secrecy, nationalization, and “the most insane concentration of power in history.” What no model can resolve is the normative core: hawks accept concentration-of-power risk—in American hands—as a feature rather than a bug. Plan A's rejection of that is an ethical-political judgment, argued but not derivable from any forecast, and among the document's US audience this objection is probably more widely held than any other in this list.

### 6. Verification may work for giant legal projects without closing the whole attack surface

[SilentM68](https://news.ycombinator.com/item?id=48867904) asks how the regime controls non-aligned states and wealthy rogue actors. [Jawiggins](https://news.ycombinator.com/item?id=48852619) points to tension between Plan A's observable giant clusters and Plan C's warning that increasingly automated covert R&D becomes easier to hide. The authors' answer is timing and scale: start before small projects are capable, track the chip supply chain, and keep legal projects far ahead. Daniel Kokotajlo also [clarifies on HN](https://news.ycombinator.com/item?id=48849911) that the main restriction is on giant compute clusters, not ideas, which remain public.

That is a substantive answer, but it depends on unsettled empirical facts: the minimum compute for dangerous progress, the usefulness of consumer and edge hardware, algorithm theft and distillation, the security of weights, the detectability of new fabs and power systems, and whether technical monitoring can resist nation-state cyber operations and advanced AIs. The covert-project model's 13% risk is conditional on competent Consortium implementation, no weight theft, detected projects stopping, no treaty collapse during the period, and TED-AI being the right danger threshold. It is a useful estimate of one model, not a 87% assurance for the full regime.

### 7. The compute buildout is Plan A's sharpest internal contradiction

The plan says hardware scaling is reversible while algorithms are not. Yet it increases the stock of the core strategic resource by orders of magnitude. Its own assumptions supplement gives a naive estimate that a 10,000× compute increase could turn a one-year intelligence explosion into one lasting less than a day if the treaty dissolves and destruction fails. Its deal-decline analysis assigns substantial probability to dissolution or impairment.

This makes verification, remote shutdown, datacenter siting, fab destruction, robot shutdown, and crisis decision-making jointly load-bearing. MAD is meant to solve this, but it must work during the exact conditions—war, cyber compromise, political panic, and fear of a rival breakout—when communications and cooperation are least reliable. Physical invasion is the backup to cryptographic controls, yet the scenario simultaneously describes autonomous weapons and acute pressure to race.

HN's [oezi](https://news.ycombinator.com/item?id=48852241) challenges the capital implied by the compute forecast, while [ibaikov](https://news.ycombinator.com/item?id=48849091) emphasizes slow construction, factories, supply chains, and regulatory bottlenecks. Even if their exact estimates are wrong, the authors' economic model does not settle the issue: Plan A quantities are exogenous and investment feasibility is checked only afterward. The overbuild could therefore be either physically implausible or, if realized, an enormous correlated tail risk.

### 8. The anti-concentration system can itself become a surveillance and control system

[Modeless](https://news.ycombinator.com/item?id=48850862) objects that preventing centralized lab power may require a world-scale regulatory police apparatus, and [Ramez Naam](sources/responses/joshua_saxe-2075669401185997198/thread.md) compresses the same objection to a phrase—"a global surveillance state"—while attaching the epistemic demand from critique 1: institutional asks this extraordinary need more than extrapolated curves. A stronger version of the concern does not assume all regulation causes tyranny. It observes that Plan A requires chip accounting, datacenter inspections, logged R&D, restrictions on algorithms and hardware, monitoring of high-risk inference, pressure on nonparticipants, intelligence collection against covert projects, robot and compute licensing, and eventually highly capable audits and lie detection.

The authors take this risk seriously: they favor multiple frontier companies, public methods, competing assessors, national sovereignty, zero-data-retention for lower-risk inference, privacy-preserving auditing, and transparency into regulators. Those are meaningful safeguards. But the institutional treatment remains thinner than the technical one. Who controls inspectors, classifies “high risk,” prevents selective enforcement, handles dissent, or stops emergency powers from becoming permanent? Total transparency of AI R&D is not total transparency of government, military, or corporate power.

The scenario also moves from “humans retain control” to autonomous militaries sworn to constitutions. That could reduce corrupt human discretion or create an unprecedented lock-in mechanism. Calling the AIs aligned does not decide which constitution, interpretation, or constituency they should serve.

### 9. The economic and physical projections are illustrations, not evidence

HN commenters challenge 95% task automation, two billion robots, 74% nonemployment, and the speed of industrial construction: see [a_vanderbilt](https://news.ycombinator.com/item?id=48850447), [ibaikov](https://news.ycombinator.com/item?id=48849091), and [oezi](https://news.ycombinator.com/item?id=48852241). These comments do not offer a calibrated alternative, but they correctly focus on the least-supported precision in the narrative.

The model assumes the central technological trajectories, perfect within-year labor reallocation, fixed production structure, and selected substitution elasticities. It omits many financial, trade, political, and deployment frictions. The claim that bottlenecks will not stop explosive growth until Earth's carrying capacity is approached is much stronger than the model can establish. The exact GDP, interest-rate, energy, wage, dividend, and robot paths should therefore be read as consequences of a parameterized story. They are useful for exposing implications—for example, that income redistribution alone does not preserve human leverage—but not for attaching confidence to the dates or magnitudes.

A distinct near-term strand questions the financing rather than the physics. [PaulHoule](https://news.ycombinator.com/item?id=48854811) argues "tokens aren't worth what they cost"; [gwerbin](https://news.ycombinator.com/item?id=48868156) doubts anyone can charge marginal cost; [stego-tech](https://news.ycombinator.com/item?id=48866755)'s middle and worst cases ask who owns the compute, the debt, and the bill if investment fizzles—while [reasonableklout](https://news.ycombinator.com/item?id=48868247) counters with reporting that Anthropic is approaching profitability. The compute supplement does model the financing (about $2.4T of 2028 capex carried partly by ~$900B of debt, 38% of that year's buildout), so the question is engaged rather than ignored; but the scenario's 2027–2029 wake-up premises inherit whatever fragility the current investment boom turns out to have. [Sheepscreek](https://news.ycombinator.com/item?id=48848963) also raises the discussion's one concrete numerical allegation—possible double-counting of Anthropic's SpaceX-leased capacity in the compute figures—which is unverified here and a natural target for the claim-analysis stage.

The physical-side numbers carry their own warning label. The authors dismiss today's datacenter water concerns as largely overstated, yet state that unrestrained growth "would literally boil the oceans," and Plan A itself reaches 5 TW of AI compute by 2034—more than all human electricity consumption in 2025. Both halves of that juxtaposition are load-bearing: the plan needs the energy buildout to be feasible *and* its externalities to be governable, and the energy appendix behind those claims is explicitly exploratory.

### 10. A dividend solves consumption more readily than power or democracy

Plan A explicitly recognizes that obsolete workers lose bargaining power, not just wages. Its answer is broad AI access, transparent models, better epistemic tools, and politically engaged citizens electing responsible stewards. This is a plausible desideratum, but much of the causal work is done by optimistic assumptions: trustworthy personal AIs improve discourse, voters remain decisive after capital owns production, and elites do not translate economic dominance into political control.

One under-noticed answer sits inside the economic model itself: the Plan A preset keeps certain monitoring and auditing tasks “unautomated” *by policy*, explicitly to maintain a wage floor and keep humans “structurally relevant to the economy” even after machines dominate those tasks on capability. That is engineered rather than emergent leverage—closer to a human-oversight jobs guarantee than to market demand—and the main narrative never presents it as the deliberate political choice it is.

[Paradox242](https://news.ycombinator.com/item?id=48868418) questions whether even the “good” future serves humans pushed to the periphery. HN's datacenter discussion adds a present-day distributional lens: [swatcoder](https://news.ycombinator.com/item?id=48866925) describes compute infrastructure as locally extractive when communities bear land, power, water, and noise costs but remote owners receive the gains. The scenario's global-south treatment is also thin: most institutional agency belongs to the US, China, frontier firms, and a generic Consortium, while poorer states often appear as transfer recipients, hosts, or late joiners (see also the framing critique in section 4). The economic documentation concedes that its regional model and lack of trade are not trustworthy enough to answer this.

### 11. “Alignment becomes a science” is the endgame's largest placeholder

The [alignment roadmap](sources/primary/site/supplements/alignment-roadmap.md) is detailed about control, elicitation, interpretability, threat models, and handoff criteria. The main scenario also admits that ten years may not suffice and says the pause should continue without an extremely robust solution.

Nevertheless, the successful story needs a mature theory of goals and generalization, near-perfect “neuralese” decoding, robust behavioral tests, and confidence that values persist under radical self-improvement. These achievements are posited for 2038–2040 because the scenario needs an exit from the pause; they cannot be derived from current results. The final inductive safety case—each trusted AI verifies its successor—could compound assurance, but it could also propagate a common-mode conceptual error or adversarial strategy through every generation. The prose's nervousness at the handoff is appropriate; the existence of a detailed roadmap should not be confused with evidence that the endpoint is attainable.

Note also that even the fully successful endgame is defined as a civilization “mostly but not entirely aligned to human values,” with a substantial minority of resources deliberately ceded to misaligned-but-cooperative AIs. The authors present this as a stabilizing bargain and an ethical improvement; it is also a substantive concession of the future that no critic in the archived discussion has yet engaged.

## Critiques that do not cleanly land

Several HN reactions are weaker than the objections above:

- **“They present this as a forecast.”** They repeatedly say the implementation is a recommendation and success scenario, not their best guess.
- **“They never acknowledge that current AI may plateau.”** The core work conditions on transformative AI, but the assumptions are wide and author-adjacent commentary says that if AI produces only modest innovations, the plan mostly becomes unnecessary. The more valid complaint is insufficient comparative analysis of that branch, not total denial of it.
- **“No one has ever restrained dangerous research.”** HN participants cite cloning, germline editing, recombinant-DNA moratoria, and nuclear controls; Kokotajlo emphasizes regulation of large facilities rather than ideas. Whether those analogies transfer to software remains open.
- **“Plan A bans knowledge.”** It does nearly the opposite for algorithms; it bans some activities and open frontier weights while mandating broad publication and access.
- **“The prose was generated by AI.”** The project discloses AI assistance but says humans wrote nearly all final text. The explorer's use of Claude Code and the Claude-assisted treaty study are more concrete methodological concerns.
- **“Plan A and Plan C simply contradict each other about covert projects.”** They emphasize different stages: Plan A starts while dangerous work still needs conspicuous compute; Plan C delays until automation reduces personnel and the remaining lead. The real question is whether that window exists and is long enough.

## Bottom-line assessment

AI 2040 succeeds as **scenario scrutiny**: it turns “coordinate and slow down” into a sufficiently concrete object that failure modes become visible. It is especially valuable for insisting that technical alignment, geopolitical stability, concentration of power, labor displacement, verification, and post-ASI governance cannot be solved independently.

It does not establish that Plan A is feasible, optimal, or likely. Its full success path joins several uncertain forecasts and governance breakthroughs, and the most dangerous design choice—the massive reversible compute buildout—places extraordinary weight on mechanisms that have never operated at anything like the proposed technical, economic, or geopolitical scale. The authors' own probability estimates and caveats are more sobering than the utopian narrative surface.

A practical reading is therefore three-tiered:

1. **Act now on low-regret capacity:** model-spec and internal-use transparency, government expertise, compute accounting, verification R&D, independent safety scrutiny, defensive bio/cyber investment, and serious planning for income and power distribution.
2. **Research and prototype before committing:** inference-only verification, secure transparent R&D clusters, treaty inspection rules, privacy-preserving audits, shutdown hardware, safety-case institutions, and alternatives to the hardware explosion.
3. **Do not treat as established:** a 2030 intelligence explosion, precise explosive-growth charts, near-total physical automation by 2035, a stable decade-long Consortium, solved alignment by 2039, or the safety of an inductive 2040 handoff.

The right comparison is not Plan A versus an undefined pleasant status quo. It is Plan A versus concrete versions of a moratorium, domestic-first control, compute arms limitation, international frontier labs, strict-liability regimes (raised on HN by [Animats](https://news.ycombinator.com/item?id=48868511), who notes the EU's 2026 software-liability rules as an existing lever), slower deployment, and other hybrid strategies—evaluated under multiple capability, political, and economic worlds. AI 2040 is a strong opening bid for that exercise, not its conclusion.

## Source guide

- Core: [site-derived scenario](sources/primary/site/main.md), [published PDF](sources/primary/AI-2040.pdf), and [independent PDF conversion](sources/primary/AI-2040-pdf.md)
- Epistemic status: [Plan A Assumptions](sources/primary/site/supplements/plan-a-assumptions.md) and [Comparing Possible Plans](sources/primary/site/supplements/comparing-possible-plans.md)
- Implementation: [Verification](sources/primary/site/supplements/verification-plan.md), [Transparency](sources/primary/site/supplements/transparency-plan.md), [Covert Projects](sources/primary/site/supplements/covert-ai-projects.md), [Deal Decline](sources/primary/site/supplements/deal-decline.md), and [Alignment Roadmap](sources/primary/site/supplements/alignment-roadmap.md)
- Models: [Takeoff](sources/primary/site/supplements/takeoff-supplement.md), [Compute](sources/primary/site/supplements/compute-supplement.md), [Economics](sources/primary/site/supplements/economics-of-plan-a.md), and [Economic Explorer documentation](sources/primary/site/economic-model/model-explanation.md)
- People: [AI 2040 release credits](sources/primary/site/about.md) and [AI Futures Project biographies](sources/primary/organization/about.md)
- Responses: [Timothy B. Lee](sources/responses/binarybits-2075660927001608431/thread.md), [Joshua Saxe with Ramez Naam's quote-tweet](sources/responses/joshua_saxe-2075669401185997198/thread.md), [0.005 Seconds](sources/responses/seconds_0-2075262321266704769/thread.md), [Anton Leicht](sources/responses/anton_d_leicht-2075300220624085241/thread.md), and the [full Hacker News snapshot](sources/responses/hacker-news-48848425/thread.md)
- Flagged for targeted collection (cited in the discussion, present in [link-inventory.csv](sources/link-inventory.csv), not yet archived): Scott Alexander's ACX launch post "Introducing Plan A," Daniel Kokotajlo's launch thread including the "political necessity" framing post, Alan Thompson's LifeArchitect Memo analysis, and the AI 2027 predictions-grading and outside model critiques bearing on critique 2
