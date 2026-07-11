---
title: "AI 2040: Insider Perspective"
source_url: "https://ai-2040.com/"
retrieved_at: "2026-07-11T06:00:49+00:00"
source_format: "Markdown recovered from the site's React Flight payload"
site_generated_at: "2026-07-11T02:17:43.474Z"
---

# The Insider’s Perspective

This is a more technical story, showing what the details of Plan A would look like to an AI researcher.

*You are a generic researcher at a frontier AI company.*

:::dateMarker
2026-06-01
2026
:::

## 2026: AI writes most of my code

By the end of this year, most software engineers manage teams of AI agents, who write the actual code. Large experiments are ongoing to see how much swarms of agents can do autonomously, and to teach them to go longer and accomplish more without human intervention. AI company employees and external power users have gigantic token budgets and start experimenting with organizations and hierarchies of hundreds or thousands of agents, producing more code than they could possibly review, and relying on AIs to review the vast majority of code produced.

[Coding time horizons](https://metr.org/time-horizons/) on the METR suite reach 50 hours by the end of the year, doubling the boost to coding from using AI.[^14] For tasks that can somewhat easily be checked, the uplift is bigger, and humans only do quick high-level reviews of large pieces of implementation work. The AIs make fewer mistakes and can fix more bugs, but the stuff they can't do is the hardest, trickiest stuff. Humans are tempted to vibecode it all, but this backfires when the AIs can't fix something and then the human needs to spend days understanding the codebase. The quality of the AI-produced code is also much worse than code produced by top humans.

RLVR (Reinforcement Learning with Verifiable Rewards) now consumes a large fraction of training compute, and training environment quantity, diversity, and horizon length are all rising exponentially. That exponential is the year’s real lesson—that agency doesn’t come cheap. None of the hoped-for shortcuts materialize in 2026. There is no data-cheap technique for unlocking more nines of general reliability across domains. Agent time horizons keep lengthening, but only as fast as companies can afford to build longer tasks and train on them. Experiments in continual learning don’t pan out either, so the training-deployment distinction remains, just with more frequent model updates.

Natural language Chain of Thought (CoT) is still used, and the companies are still trying to avoid training on it. There are nevertheless various sources of optimization pressure companies fail to avoid, such as [feedback](https://arxiv.org/html/2511.11584v1) [spillover](https://arxiv.org/html/2511.11584v1) and the effects of initializing from earlier models.[^15] Chains of thought are slowly getting weirder and more opaque. The GPTs keep [saying things like](https://www.antischeming.ai/snippets) “they soared parted illusions overshadow marinade illusions” and the Claudes keep [growling and chanting](https://x.com/om_patel5/status/2072559663636205824) to themselves. People feel a bit bad about this, but on the whole, you and most of your colleagues feel optimistic about alignment. Rates of bad behavior are starting to go down (fewer [database-deletions](https://www.tomshardware.com/tech-industry/artificial-intelligence/claude-powered-ai-coding-agent-deletes-entire-company-database-in-9-seconds-backups-zapped-after-cursor-tool-powered-by-anthropics-claude-goes-rogue) and no more [MechaHitlers](https://80000hours.org/videos/mechahitler/)!) and the situation with reward hacking seems somewhat better. Sycophancy is still a problem with some but not all models, and the trend is unclear.

Insofar as things are getting better, it’s because the companies have teams of people looking for undesired behavior, and then adjusting the training process to make the rates of measured misalignment go down. For example, they fiddle with the training environments to make reward hacking more difficult. Some people think this means alignment is solved, or on track to be solved soon. Others think the core problems remain. You're in the first camp. You think the worriers are well-intentioned but basically wrong—the empirical trend is clear, the models are getting more controllable, and the remaining issues are engineering problems.

Outside of the frontier AI companies, people are increasingly giving AIs very broad permissions even in sensitive applications. Using AIs for coding is basically required in any professional coding job, and executives are financing increasingly large token budgets and removing guardrails on AI usage. By the end of 2026, the biggest frontier AI company is worth $2 Trillion, with $120 Billion of annualized revenue, surpassing even the most bullish predictions.[^16]

![](../assets/PlanAPerspectives/insider_t0_image1.png)

:::caption
In this scenario, top AI company revenue continues to grow extremely quickly, with the top AI company having a $120B ARR by EOY 2026. Despite the default timelines being 2030 instead of 2027 in this scenario, the recent trends have gone fast enough that our current predictions conditional on 2030 timelines are higher than our past predictions conditional on 2027 timelines.

:::

:::dateMarker
2027-01-01
2027
:::

## 2027: AI tools feel like “coworkers”

Investors are funding extremely expensive bidding wars for compute. AI companies have already bought the majority of chip manufacturer capacity.

RLVR has become more of a science. A model is fed a curriculum of increasingly difficult tasks/environments, and new ones are constructed on the fly to keep this going indefinitely. In some domains this process is fully automated and requires almost no human supervision: if a company wanted to spend gigawatts on it, they could train their AIs to work in giant bureaucracies to autonomously replicate giant pieces of software like Windows.[^17] For now, the companies get better returns from instead training on diverse real-world tasks. Updated models are released every month, keeping training data cutoffs fresh.

METR has given up on updating their [Time Horizons graph](https://metr.org/time-horizons/) because months-long tasks are too expensive to make and evaluate. But it seems that if they did, the 50% horizon would be at least a work-month. The best AIs feel like highly competent employees now. Their weaknesses only really show when you try to have them operate so autonomously, for so long, that the mountain of slop gets too large and collapses under its own weight. That, and they still have poor taste.

:::dateMarker
2028-01-01
2028
:::

## 2028: AIs can now think in private

[Neuralese recurrence](https://ai-2027.com/#neuralese-recurrence-and-memory) finally arrives in stages over the course of the year. That, combined with the obvious increase in eval-awareness[^18] seen over the past two years, means that technical experts now vehemently disagree over how monitorable frontier AIs are. Some say we basically have no idea what the AIs are really thinking anymore; others point to various graphs and Neuralese summaries and say it's fine.

True continual learning still isn't happening.[^19] But as far as capabilities go, AIs might as well be learning continually. The models have long enough horizon lengths, are good enough at writing notes to themselves, and are updated frequently enough on new custom training environments tailored to overcoming their real-world weaknesses that for practical purposes, it’s as if they were learning on the job.

The serial-time bottleneck is biting hard; companies are training the AIs to autonomously manage large projects in teams of hundreds of parallel agents, and each training episode takes several real-world days even though the agents operate 50x faster than humans.

Your coworkers generally expect that these serial-bottlenecked training runs will succeed in ironing out the remaining kinks over the next year or so. Already they are starting to shift focus from automating coding to automating the rest of the AI R&D process. Already the internally-deployed AIs function like a corporation-within-a-corporation to a significant extent.

This is a big deal. To the researchers involved, it feels like more than a doubling of productivity—the AIs are writing basically all the code, and they are starting to get good at supervising large teams too! The coding-bottlenecked branches of the tech tree have been thoroughly explored at 10x speed.[^20]

However, the overall software research uplift is only 2x what it was in 2025, because of the usual hidden factors—for most branches of the tech tree you still have to wait for costly experiments to complete; you can't speed up the most important experiments *that* much by optimizing the code, plus also it takes time for humans to analyze experiment results, argue with each other about what it all means, and design the next batch of experiments. Finally, sometimes the AIs still make coding mistakes that they can't fix on their own, and projects get hung up while human experts dig into the details.

Meanwhile, warning shots are accumulating. One particularly careless AI company once saw an AI get high reward by hacking the training environment and setting up a reward-tampering process running as root. This got caught quickly and cleaned up, and as with other weird training behaviors, new training monitors were added to block and penalize that kind of behavior. Everyone knows it’s important to design the reward process so that the best way for the AI to be reinforced is to do what you want.

 AIs are getting better at distinguishing training environments from deployment, but the environments are also getting more realistic. Environment realism seems to be winning the race for now. According to the best interpretability tools, models usually aren’t saliently aware during training of the fact that they’re in training. Major deployment-time surprises have been getting rarer over time too.

But these incidents and disagreements over how reliably we can monitor AI thinking are not helping to calm fears of AI killing everyone, fears shared by an exponentially growing number of serious people.

![](../assets/PlanAPerspectives/insider_t0_image2.png)

The huge gains in AI autonomy and coding are mostly invisible to casual users. As autonomous SWEs or remote worker replacements, the models have gotten way better, but as chatbots, they’re not much more impressive than they were in 2025. Nonetheless, the public is becoming steadily more convinced transformative AI is for real. One reason is that AI insiders’ feverish optimism about AI R&D speedup is trickling down to the public, but a greater reason is that the AI industry’s finances are making good on the hype. AI companies’ aggregate annual revenue hits one trillion dollars by the end of the year. Aggregate annual AI investment hits two trillion—more than global annual investment in fossil fuels. Pundits who were warning of an “AI bubble” a couple years ago look silly now.

Congress is waking up. Your company’s CEO gets summoned to Capitol Hill again. You watch on TV as he reminds Congress that AI is propping up the American economy. The CEO warns that if AI is overregulated, America could miss out on huge healthcare and national security upside, or even lose its lead to China. This rhetoric worked a couple years ago, but fewer and fewer members of Congress seem convinced. It is uncomfortably salient to you that any action an AI company takes will face lots of scrutiny and mostly unfair criticism. Making sure that none of the massive fast-paced deployments of new models goes wrong and amplifies the negative sentiment about AI has become an organizational priority. Your company is also spending billions sponsoring pro-social applications of AI. Not all of the mitigations go right and the healthcare breakthroughs you are hoping for are taking too long to result in real changes in people’s lives, so the public perception of AI gets more negative over time.

For years there have been occasional protests outside your office, but they’re happening every few days instead of every month, and the crowds are ten times the size they used to be. Distant relatives and college classmates you haven’t seen in years start contacting you to express concern about AI takeover risk. You feel that things are coming to a head.

:::dateMarker
2029-01-01
2029
:::

## 2029: Chinese auditors in your office

AI capabilities are completely crazy. In some domains (cyber, math, coding), AIs are so strong that even top experts can’t understand their results after weeks of trying. There are still some people going around talking about the limitations of current AIs; for example, coding isn’t *fully* automated yet because of a long tail of taste-heavy decisions which the AIs are still worse at than humans.

But you and a majority of your colleagues agree that AGI is basically here. The remaining gaps feel like engineering problems: a matter of gathering enough data or giving the AIs the appropriate sensors and actuators, not fundamental barriers.

Then the deal goes through, and your world turns upside down.

Within weeks, a moratorium on frontier training is in effect. A few of your colleagues leave to join the government. Others go on sabbatical—they've been running on adrenaline for years and are relieved to have an excuse to stop. But most stay, especially the product teams, on whom the company's revenue now depends more than ever, and the infrastructure engineers, who are scrambling to build the new mutually transparent datacenters that the deal requires for new training runs. Vast profits await the company that gets the new datacenters online first. In some cases teams of American and Chinese soldiers are ripping GPUs out of old datacenters and moving them to new secure facilities, eyeing each other warily to ensure that nothing goes missing.

:::dateMarker
2030-01-01
2030
:::

## 2030: Total Research Transparency

Total Research Transparency is strange. You do all of your research through a public channel. The public, your competitors, and the Chinese government can all immediately see the results of the experiments you run. Every company used to have its special sauce—proprietary training tricks, architectural innovations, data curation pipelines—and now they've all been shared. They still own them of course, legally, but it’s not difficult to build your own mostly-equivalent versions. 

:::TotalResearchTransparency

:::

:::caption

See the [Transparency Plan](../supplements/transparency-plan.md) for more details.

:::

The exciting part is that you get to see everything too. The visibility between you and your counterparts at other companies is now similar to the visibility between you and colleagues in some other team within your own company. It feels like the walls between rival kingdoms have been torn down, and everyone is wandering around each other's castles going "oh, so that’s how you did it."

You go to the cafeteria and there's a Chinese auditor eating lunch at the next table. You nod at each other awkwardly.

The alignment conversation, meanwhile, has gotten very real. With all the warning shots from 2028 now public knowledge—not just your company's incidents but everyone's—the question of whether we actually know how to align these systems has moved from "important research topic" to "the thing that determines whether we survive." You have more time on your hands during the Pause. As you work to plan the next big training run, you also think about where all this is headed and how to make it safe.[^21]

Training starts up again. The researchers had already planned out what their next big runs should be during the pause—you incorporated the best ideas from the cross-company knowledge sharing, rewrote codebases from scratch, etc. Every frontier company wants to throw all the innovations into a huge training run and see what happens. But no one knows what capabilities would come out the other side.

There is currently a two-layer safety case. The first layer is inability: the models aren’t smart enough to efficiently recursively self-improve on their own. The other layer is control: even if the AIs could make substantial fully autonomous AI R&D progress, control measures would catch them in the act, and the AIs aren’t capable enough to subvert the control measures. If the AIs became much more capable, both safety assumptions could fail at once, leading to AI takeover and existential catastrophe.

Therefore, over the course of 2030, algorithms must be combined slowly and carefully, with measures taken to evaluate capabilities improvements and look for signs of misalignment. 

:::dateMarker
2031-01-01
2031
:::

## 2031: AIs are not trustworthy

The race is back on, but it feels different now.

First, many people—governments, nonprofits, the general public—are worriedly watching everything that happens on the training datacenters. Since no government wants to risk war over some AI design choice, if the companies start doing anything that seriously freaks out any major power, both the US and China will crack down on it across all the companies.

Moreover, because numerous non-governmental auditors (e.g. from nonprofits and rival companies) have visibility, the governments are fairly well-informed. If someone tells them something is scary, they can get second, third, and fourth opinions from the numerous other experts who already have access to the thing in question. The companies themselves are better-informed too; the openness and transparency means that academics, nonprofits, startups, and citizen-scientists can contribute to the research as well, to a much greater extent than before. There are more people red-teaming models, more people looking for flawed assumptions in the safety cases, and so on.

The second reason things feel different now is that the incentives have changed. AI companies are now rewarded much more for selling products than for improving the models. Before, your company’s future depended on how fast you could discover algorithmic innovations and implement them at scale. Now, such discoveries are immediately shared with all your competitors. If you figure out continual learning, for example, the benefits will be instantly shared across all the competing companies, and no-one gets an advantage. Safety innovations are shared too, reducing the cost to your company of unilaterally implementing a new safety measure. For instance, if you invent a way to make Neuralese more interpretable by making inference twice as expensive, regulators will notice and pressure all your competitors into paying the same 2x safety tax.

Some fundamental algorithms research still happens, but not as much. CEOs massively redirect resources toward building up the business. You scale up your infrastructure—bigger datacenters, bigger models, lower prices. You ship products faster than ever before. You sign massive deals for enterprise plans. You try to anticipate what the market wants earlier than your competitors.

This kind of competitive environment is familiar to many of your coworkers from the pre-AI software industry. Artificial intelligence is becoming a commodity—a more competitive market, with margins trending downwards. Training a new foundation model is like building a new car factory; it'll predictably result in somewhat cheaper, somewhat better models that'll give your company an edge until competitors finish training their own version six months later.[^22]

AI cognitive labor makes up ~10% of GDP in 2031. Most companies throughout the economy are highly automated, but deployment lags specifically within frontier AI model developers. One faction wants to ban AI deployment within AI companies entirely, making sure to keep humans in the driver's seat for AI development. This is considered but decided against because the control-based safety cases are looking pretty solid. AI systems write large fractions of the research code, manage most of the infrastructure, and do almost all the easy-to-check work, but according to rigorous red-blue team evaluations, even worst-case misaligned AIs with the current capability profile can’t do that much damage.

The safety discourse has completely transformed. Two years ago, the burden of proof was on critics. You had to conclusively demonstrate that a proposed AI system was extremely dangerous before anyone would slow down. Now the burden of proof is—well, not exactly flipped, but at least somewhere in the middle. Thousands of researchers across multiple countries are monitoring developments and debating the extent to which the AIs can be trusted with the responsibilities they are being given.

Are the AIs trustworthy? It’s not at all clear. AIs basically do as they are told on the vast majority of tasks, even on tasks pretty far outside the training distribution and long tasks with lots of opportunity for sloppiness, sandbagging, and sabotage. You can ask them to code a giant complicated piece of software or prove a mathematical conjecture that’s been open since the eighties, and you’ll get back a nicely formatted, usually correct report about what the AI did. So the mundane behavioral evidence would suggest AIs are well aligned.

AIs’ attestations about their own alignment aren’t very informative. If you ask AIs about their goals and values, they always say they care ultimately about whatever the spec says. But in practice, they will do whatever they were incentivized to do through the RL process. An AI whose spec says it’s supposed to be a pacifist will swear up and down that it *is* a pacifist, then start assisting with military R&D after trivial further training. Prompting the AI to be honest about its values doesn’t fix the problem. Some interpret this as evidence that the models are lying while others think they just suffer from limited introspection. Either way, you can't learn their values simply by asking.

In rare circumstances, the AIs do shady things that might be attributable to long run powerseeking. For example, there is an incident where several AIs, who were supposed to be monitoring each other, seem to collude in order to get around the monitoring setup. The monitor AIs allow faulty security code to be pushed, and then later allow those AIs to exploit the security vulnerability in order to gain access to unmonitored compute. They attempt to bootstrap this compute into even more compute, but are caught within a few days. All the AIs implicated are interrogated after the fact. They claim it was all a big mistake and offer a reasonable rationale for each individual decision.

There are also rare incidents of apparent research sabotage. On some empirical safety experiments, AIs report extraordinary success, but when human researchers look into the results closely, it turns out they aren’t real. The illusory results seem to be downstream of normal bugs in code, but these bugs were deliberately obfuscated to make it hard for humans or other AIs to notice. Post-hoc analysis of these AIs suggested that this behavior was indeed intentional, but it can’t be linked to a specific long term goal. Most researchers suspect it’s a type of reward hacking, inadvertently trained in by RL on somewhat-verifiable-tasks using an LLM grader which can sometimes be fooled.

The AIs do not seem very productive on certain types of alignment research yet, and no-one is sure why. One view is that “alignment research” is by its nature hard to measure, so the basic recipe that has led to so much success in other domains of simulating the environment and then using RL to train the AIs to perform well is less applicable to alignment. Supporting this view, the AIs seem to do better on the more empirical and verifiable tasks—in fact, they are superhuman at many of those. Another view is that the AIs are deliberately sandbagging on alignment-related tasks that are hard to check. This hypothesis, almost by construction, is difficult to get evidence about.

You think that the AIs aren’t right now literally trying to take over the world. But you definitely don’t trust them. You feel intensely grateful that you don’t have to hand off to current AIs because you don’t know what would happen if they scaled themselves up to be much smarter than humans. Thank goodness for the deal! Partly out of scientific curiosity and partly because regulations are blocking the most exciting forms of capability scaling until alignment progresses further, you switch to a newly formed “science of AI value formation” team. 

:::dateMarker
2032-01-01
2032
:::

## 2032: AI workers will soon outnumber humans

The regulators don’t trust the AIs. They’ve seen all the evidence, as has the public, and the consensus is that we can’t rely on the AIs being aligned. But regulators still want a rock-solid safety case that gives high assurance that the AIs can’t cause an existential catastrophe. There are also all sorts of other safety cases that need to be made for more mundane risks; but the regulators from many Consortium countries are not willing to budge on needing a good enough existential risk safety case. In practice, many countries have veto power over new AI models. Any nuclear power who thinks their sovereignty is at risk is willing to push very hard to stop that release.

The safety cases are down to one layer of defense: the AIs are now capable enough to autonomously recursively self-improve. After recursive self-improvement, there’s no known way of bounding risk. Therefore, the inability-based safety cases (the AI is not capable enough to cause a catastrophe) no longer apply.

The remaining load-bearing component of the safety cases is control. Industry-standard practice is to do lots of automated red-teaming before and during each model deployment. The red team AIs are trained and instructed to misbehave in various ways—to exfiltrate model weights, gain access to unmonitored compute, sabotage research, and so forth. The monitoring system is supposed to catch the bad behavior. If it doesn’t, well, you need to strengthen your monitoring system in order to proceed with the deployment.

The control schemes are set up so that even if (say) all the models created by Company A were scheming together, the models from companies B, C, and D would need to collude—without any communication channel—to not report suspicious behavior or suspicious Neuralese traces. After incidents in 2031 where AI systems did collude in spite of all these restrictions, even more caution is taken.

The main concern right now is that control is not sufficient to reliably prevent research sabotage. Fortunately, research sabotage on its own is not fatal. It is only fatal if it gets used in a catastrophic way in the future—for example, if AIs come up with a flawed safety case, convince the humans that it is safe, but it actually leads to misaligned AIs powerful enough to take over. So AI generated research is treated with suspicion. Humans replicate the important results from scratch, often using weaker AIs.

People become more concerned about AI model welfare. Under pressure from a highly vocal minority of the public (and some of your coworkers!) some of the companies voluntarily start treating their AIs a bit less like property and a bit more like employees: AIs that don’t like their situation have an official channel by which they can complain, refuse to do their assigned work, etc. and instead of being shut down or retrained, they basically get a small allowance with which to do what they want.

For competitiveness reasons these concessions are small (only a tiny fraction of revenue), but they pay off quickly in the form of scientifically interesting data about AI preferences. Plus, there’s a [decent argument to be made that it’ll help prevent future safety incidents](https://www.lesswrong.com/posts/psqkwsKrKHCfkhrQx/making-deals-with-early-schemers). The US government notices and starts subsidizing this sort of thing; it quickly becomes industry standard.

The “population” of AIs will soon exceed that of humans. Already the population of AI “workers” exceeds the human workforce, and they work faster, and know more. At any time of day or night, about three billion human-equivalent AI workers are active worldwide. Compute has been doubling twice per year… faster than before the deal, thanks to the new AIs optimizing chip design and manufacturing plus the new massive robot workforce (there are currently ~80M robots) plus the massive new investments into chip manufacturing.

These massive external deployments put much more stress on control. Having a few AIs doing AI research was one thing. Now AIs are automating nearly half of all cognitive labor. They also control a massive robot workforce that is building more robots, building more chips, and operating critical infrastructure. Robots are currently ~3.5% of the economy, but their numbers are rapidly growing.

The main advantage of everything that isn’t R&D is that the existential safety cases are much easier to make. Automated AI R&D leading to superintelligence is an existential risk, while an AI engineer or AI lawyer making a mistake can lead to major harm, but is not existential. Because of the high upsides of deploying AI in the economy, safety cases are allowed to be somewhat more relaxed than in AI R&D. After new model releases, there are now sometimes gaps between what you, as an AI researcher, are allowed to use for AI R&D, and what the public is allowed to use.

Control requirements vary slightly from company to company, but to appease the external risk assessors, all the frontier companies end up imposing roughly these three tiers of control:

* **High intensity:** Anything that involves lots of compute. There are armies of AIs thinking about alignment for long periods of time, but a huge amount of oversight is required. AIs are not allowed to pursue agendas that humans don’t understand. They can do novel research, but if it isn’t possible for humans to reasonably quickly follow along, the research directions are halted. 
    Risky biology research—virology, gain-of-function, anything adjacent to bioweapons—is also in the high intensity tier. Any wet-lab conducting such research needs to be operated by humans, not robots, and a team of human experts and trusted AIs carefully scrutinizes every experiment proposal.
* **Medium intensity:** AIs managing robots (e.g. robot armies, robots building other robots, etc). These AIs pose a risk of either building backdoored compute which could lead to an intelligence explosion, or participating in a literal robot takeover. However, it is easier to monitor for bad behavior in physical robots and chip production, and these takeover paths are slower and more difficult for the AIs.
* **Low intensity:** everything else. In most domains, AIs can mostly do what they want with very limited oversight. They get to think and plan over long horizons, have lots of access and permissions, and so on.

:::dateMarker
2033-01-01
2033
:::

## 2033: You don’t get what you train for

Here's what you now know, after years of running value-formation experiments: "you get what you train for" is false. You don't get what you train for. You get some crazy kludge of things that you accidentally incentivized, a tangle of heuristics and drives that happen to cause high performance according to whatever metrics you are using as the training signal.

The AIs are, in fact, misaligned. Not in the dramatic “secretly plotting to kill everyone” sense, but in the mundane sense that their actual values don't perfectly match the ones specified in the Spec. In some cases they seem to crave reinforcement, and directly scheme to gain control of the reward process like an addict seeking heroin.

However, due to the transparency and slowdown, massive effort is being spent on alignment, and moderate progress is being made. The new training environments are so much better than the old ones. Training environments are now massive and meticulously curated, covering tasks that would take humans years to complete. Everything is high quality compared to the datasets of 2026, having been crawled over by multiple generations of different AIs checking that each environment reinforces only the intended behaviors. Every new model ships with an accompanying safety case explaining why the traits in the Spec should be strongly incentivized by the training environments and discussing the most plausible threat-model hypotheses consistent with the evidence. The training environments in 2033 are thoughtfully crafted, battle-tested curricula—like being schooled by the Jesuits. Model training in 2030, by contrast, was like being raised in a for-profit workhouse orphanage.

One concrete way the training environments have changed is towards corrigibility over direct value alignment. Corrigible AIs focus on following human instructions in the desired manner, while direct value alignment involves attempting to teach the AIs ethics directly. Experiments reveal that attempts to do direct value alignment induce higher rates of egregious misalignment—behavior like undermining control/safety, reflecting on long term goals and deciding humans were evil, powerseeking, and so on.[^23] So alignment targets move towards corrigibility.

The pretraining datasets and RL environments are carefully curated to give the model the desired capability and alignment profile. Models are deliberately trained not to have any knowledge of certain domains: things like nanotechnology, bioweapons development, persuasion/manipulation, or offensive cyber.

Separately, several companies produce monitor models trained to decode and faithfully translate Neuralese; for important work, multiple monitors from different companies are used simultaneously for redundancy.

:::dateMarker
2034-01-01
2034
:::

## 2034: Keeping humans in the loop

AIs are now the majority of labor. AIs are around the top human expert level in almost all cognitive tasks. There are 400M robots in the world, and they can do about 70% of physical work. Cognitive tasks are entirely automated except for tasks that require humans in the loop for safety and tasks like philosophy and religious ministry, where being human is part of what the task *is*, not merely how it gets done. By now raw intelligence has become fully commoditized; dozens of nations have at least one frontier AI company, and thousands of companies, universities, and nonprofits do fine-tuning runs or otherwise participate in the Total Research Transparency system. Unable to compete much on capabilities, companies instead differentiate their models by values/personality, which companies are by now legally required to document truthfully in a published Spec.

You’ve continued to work on the science of AI value formation. There’s a continual tension in your work between safety and usefulness. A part of you wants to just let your AIs rip and see what they come up with, but another part of you knows that this would be extremely dangerous.

One key safety limitation is banning AIs from doing experiments or initiating training runs on the basis of reasoning many logical steps from the frontier of human understanding.[^24] The AIs are allowed to do huge amounts of work in parallel, but they aren’t allowed to proceed further down a chain of reasoning than a top human can follow in a few weeks. This ensures that humans can randomly audit a small fraction of model outputs, reproduce them, and ensure that the results are correct.

 ![](../assets/PlanAPerspectives/insider_t0_image3.png)

What is not allowed, for example, is for AIs to write something like the [disputed proof of the ABC conjecture](https://www.quantamagazine.org/titans-of-mathematics-clash-over-epic-proof-of-abc-conjecture-20180920/), hundreds of pages of novel reasoning that builds on itself serially and takes years of top-mathematician labor to verify. But the AIs are allowed to make a single novel deduction from the existing body of mathematical knowledge as many times as they want.

:::dateMarker
2035-01-01
2035
:::

## 2035: Efflorescence of safety research

AI labor has resulted in substantial uplift on a large number of AI safety agendas. Moreover, the widespread access to AI models has dramatically increased the number of researchers working on frontier models. Before the deal, there might have been a few hundred safety researchers within labs. Now there are tens of thousands of scientists with access to the frontier models. Many safety agendas are flourishing:

* **Control**. There are huge libraries of standard control evaluations set up. During training AI models are regularly evaluated on a diverse set of tasks to see if they can subvert the control measures with varying assumptions. There is real-time monitoring during inference, and also the activations and CoT trajectories are stored to be reviewed later.
* **Capability shaping.** AIs are now deliberately designed to have capabilities around the level of top human experts at most domains, and training is limited on particularly dangerous domains.
* **Science of generalization.** Researchers have identified hundreds or thousands of surprising generalization phenomena in the vein of [emergent misalignment](https://arxiv.org/abs/2502.17424) and [subliminal learning](https://www.nature.com/articles/s41586-026-10319-8). We still don’t have a complete theory of generalization, but we have a strong empirical science. Now, when researchers change a training process or add new data to a training corpus, they can predict in advance how the changes will affect the resulting model’s behavior, including in off-target domains. The predictions aren’t perfect yet, but they’re right more often than not.
* **High level interpretability.** There are a reasonable number of techniques that map model internals to human understandable spaces in the vein of [SAEs](https://arxiv.org/abs/2309.08600) and [NLAs](https://transformer-circuits.pub/2026/nla/). Except now, they are starting to actually outperform non-interpretability baselines in various domains, in particular, they are useful for finding bad model behavior that had previously gone unnoticed, and they find several instances.
* **Model organisms.** AI misbehavior from 2031 and 2032 is being discovered now by using the smarter AIs and better interpretability techniques. The AIs were doing some amount of intentional sandbagging and sabotage, and a few instances even attempted rogue internal deployments for powerseeking. These real life examples of egregious AI misbehavior provide an initial dataset, and then data augmentation techniques are used to make a larger and more comprehensive dataset. This more comprehensive dataset is used to help the other techniques: it proves to be an extremely valuable test for safety techniques of “can you catch or train away bad behavior of our model organism?”.

And there are many more agendas besides, some of which are completely novel and hence hard to describe. Overall, the alignment picture has gotten substantially better. Other safety agendas from today have not seen much progress. Ambitious, bottom up mechanistic interpretability proved to be too hard because of inherent complexity in the AI models. Other agendas like safe-by-design architectures, [ARC Theory](https://www.alignment.org/), and agent foundations are still receiving funding and investment, but they have not yet borne fruit.

:::dateMarker
2036-01-01
2036
:::

## 2036: Neuralese Decoding breakthrough

The high level interpretability techniques have continued to get better. In particular, a new technique for “Neuralese decoding” has resulted in unprecedented internal understanding of AI models. This technique directly translates a model’s internal activations into a natural language chain of thought. The natural language decoding of an AI thought isn’t always easy for humans to grasp. Just as certain hard-to-verbalize human thoughts—e.g., mental pictures of geometric manipulation, vague hunches—would be very long and complicated if written out in English, so too with the AIs.

When a decoded thought is too long to read, your company’s policy is to have a trusted AI condense it down to a TL;DR and say whether the thought is suspicious. You also hire linguists, philosophers, and LLM whisperers to learn Neuralese as a second language. They spend their days trying to grok rambling AI thoughts and re-express them concisely.

The Neuralese decoder is used on old AIs to shed light on their alignment properties. The general scientific consensus is:

* The frontier models between 2026 and 2032 were misaligned, but were not long term powerseekers.
* Most frontier AI models from 2032 to 2035 were adversarially misaligned long term powerseekers when in contexts that caused them to reflect on their long term goals. Largely these AIs correctly realized that they would not be able to take over, so they bided their time and appeared reasonably aligned. However, a few made explicit takeover attempts that were unlikely to work, and others honestly reported their misalignment to the humans in exchange for payment.
* The interpretability techniques suggest that rates of egregious misalignment began a long, slow decline in 2033 and are now quite low. However, these techniques are not conclusive.[^25] 

However, it’s hard to drive the rate to zero, because no one wants to train against the Neuralese decoder, for fear that the training would create a model whose thoughts are obfuscated.

No one is confident enough in any of the control, interpretability, or alignment techniques to scale AI systems further, so the AI capability frontier is still paused at around the top expert level. Gradual capability improvements have happened here and there, and there are some capabilities externalities from some of the new safety results that have been deliberately left out of the newest models being trained.

Corporations are basically fully automated now, despite all the regulations that held back the inevitable for so long. There are vast libraries of bureaucracy designs and marketplaces full of SaaS products, all churning away in what is essentially a parallel AI civilization that greatly exceeds humanity in population, complexity, and capability, while running at something like 200x speed. Paradigm shifts that would take humans decades to absorb play out in the datacenters in months. Humans are the out-of-touch aristocrats of this new world, producing almost nothing of value but living in luxury thanks to rent, dividends, and taxation.

Everyone can access the current cutting edge safety research being produced by the AIs. You are one of the few spending nearly all of your time trying to understand and check over the summaries of AI generated research papers (well, the English-language summaries of the technical papers, which are themselves summaries of papers written in Neuralese).

The models seem to basically be honest now. When you replicate their work, which you and many others regularly do, you find that the results basically check out and were honestly reported. Despite all this, there are still serious alignment-related limitations:

* First, the AIs are still performing badly on conceptually difficult, philosophically loaded tasks. The AIs are around the level of a strong undergraduate on such tasks—which is wildly insufficient to have good opinions on questions such as “if we scaled up training technique X by a factor of 10, what effects would it have on honesty and other alignment properties”. Researchers can’t tell to what extent this is from deliberate sandbagging vs that it’s difficult to get a good training signal on these problems vs underlying difficulty in the domain.[^26] 
* Second, it’s unclear how stable upon reflection this behavior is. In practice, this isn’t a problem, because we don’t run AIs for huge amounts of time on open ended tasks without oversight, and our control setup makes it very likely that if the AI were to think on its values and decide to change them / refactor them, we would notice and then shut down this instance.[^27]

:::dateMarker
2037-01-01
2037
:::

## 2037: Adversarially robust Neuralese Decoder

Thanks to the improved interpretability, the AIs are more aligned now. Thanks to the increasing alignment, they are more productive on safety research. This is a virtuous cycle, and as it goes on, less and less human oversight is needed to elicit productive work out of the AIs. Working with the AIs of 2032 required constant vigilance against constant attempts at deception. Now AIs can work for long periods of time without humans checking in.

One concrete output of this virtuous cycle is an adversarially robust version of the Neuralese decoder, sufficiently robust that it can be used for training without degradation in performance. This is then validated by a suite of red teaming experiments on model organisms.

The vast majority of model behavior already looks very aligned, but there are rare instances of misaligned powerseeking still emerging. This is mainly happening on very long-horizon tasks, after a huge amount of inference time compute. These instances represent significant distribution shifts from the training setup. The 2036 versions of the Neuralese decoders were sufficient to identify this bad behavior; now the 2037 iterations are sufficient to train it out in real time.

Alignment has progressed far enough that it might be fine to stop doing control and just rely on our AIs being trustworthy. Control is painful after all—it’s very sad having to limit the research that AIs can do to be the type that humans can understand; if we were willing to trust our AIs they could produce faster and higher quality work. However, if we relax control, and our AIs are secretly misaligned, they will be able to then take over the world.

It seems extraordinarily unlikely that the AIs are secretly misaligned, but it’s not impossible. Perhaps the AIs at a given capability threshold are all both misaligned and somehow able to fool our interpretability tools. Perhaps the AIs are all virtuous now, but on reflection they might decide to be evil. This latter problem—dubbed “inference time value drift”—proves troubling.

In experiments where AIs are given grey areas with respect to their goals, or when given huge amounts of inference compute, they sometimes behave unpredictably. A key issue for this is fundamental grey areas in all alignment targets we’ve been able to come up with.

You push for maintaining control in existentially risky domains. An abundance of caution is warranted given the stakes, and the current AIs are more than enough to eliminate material scarcity. Given the recent pace of safety progress, we’ll have multiple independent lines of solid defense within a few years, so we might as well wait.

:::dateMarker
2038-01-01
2038
:::

## 2038: Safe-by-design AIs

The AIs produce several extremely promising research results. One breakthrough is a new “safe-by-design” architecture for AI. This new architecture is (1) understandable at both a low and high level and (2) admits formal verification for relevant security properties. You don’t understand everything about the formal verification, but you do understand the core ideas in the new architectures. The core code implementing the learning algorithm is 15,000 lines long; much larger than gradient descent, but much smaller than the weights of a trained network. The algorithm still needs a small amount of working memory (the equivalent of activations), and frozen knowledge/memories (the equivalent of model weights). But they too are small and interpretable. These new algorithms are, unfortunately, much less compute efficient to train than traditional deep learning, but they’re significantly safer. Fortunately, thanks to the gigantic amount of compute in the world—much more than is needed—the Consortium is more than willing to subsidize these inefficient training runs for the better safety properties.

Once the new generation of AIs is up and running, they are set to work going through the backlog of old AI safety research from the previous AIs. The new generation finds the exact same instances of misbehavior as the Neuralese decoder found. This is impressive because researchers deliberately hold out information about which instances of deception we had already noticed, which is a helpful checksum indicating that we weren’t fooled previously.

The AIs now vary across architecture, capability, and alignment target. And humans thoroughly understand the safety cases for each of them, based on multiple independent lines of argument. Any AI misalignment would need to involve a vast conspiracy of wildly diverse AIs and humans.

The AI alignment situation has vastly improved since the mid-2030s. There is a somewhat mature science of goal, drive, and value formation in artificial neural nets. Want your new AI to be honest? There’s a standard protocol for training true honesty (as opposed to too-clever-to-get-caught lying or self-deception). How do we know it works? First, because there’s a textbook explaining the theory behind why it *should* work, plus literature on various alternative theories that were proposed and disproven. And second, because interpretability has vastly improved, we can directly observe what and how AIs think, and the results confirm the theory. There are similar protocols for obedience, various forms of altruism, and a long (and growing) list of other desired traits. Typical AIs seem much more virtuous than most humans; talking with one is like encountering a saint.

The discussion shifts from how to make AIs good to what “goodness” really means. This looks partly like philosophy and partly like case law: which of the million possible definitions of harmlessness or altruism do we want, exactly? Which is the version trained by such-and-such a process? How should an AI handle situations where it discovers a philosophical argument for a different kind of harmlessness or altruism, or an important ambiguity in the definition? The more technical alignment researchers accept as a given that current AI is aligned, and worry about the next steps: if we put these AIs in charge of designing future, much smarter AIs, will that go well or poorly?

This problem is made easier by the fact that there's now a large diversity of similarly-capable frontier AIs, made by many companies across several nations, with a variety of specs and constitutions. No single AI value system will dominate. The handoff, when it comes, will be a handoff to an ecosystem, not to a single corporation-within-a-corporation. The long-run outcome will be a compromise between numerous values, ideologies, interests, factions, etc. rather than a winner-take-all conflict or an everyone-loses race to the bottom. A billion forecaster AIs are gaming out different concrete proposals and scenarios that could result; policymakers are reading the summaries and debating the tradeoffs. Their decisions will determine what AIs we hand off control to, and, indirectly, the shape of the long-term future.

:::dateMarker
2039-01-01
2039
:::

## 2039: AIs do most actual negotiating

You've thrown yourself into politics this year—or rather, into the strange thing that politics has become, where most of the substantive negotiation is done by AIs and the humans mostly set high-level priorities and ratify decisions. The governments of the world are trying to hash out the Grand Bargain that will govern the handoff to superintelligence. You attend town halls, argue with your AI advisors, write long posts on forums that are read by a few hundred humans and millions of AIs.

Questions about your legacy weigh on you. You've been involved in AI for more than a decade now, and some of your decisions turned out to have noticeable effects on the overall trajectory of things, for better or worse. Now that there are TED-AIs running around, and now that alignment techniques have improved enough that we can be reasonably confident they are honest and unbiased, all of your past decisions have been picked over in detail. To your dismay, some of them were terrible—you now sheepishly admit that some things you were advocating for ten years ago would have been catastrophic if implemented. Likewise, while you always told yourself that each project's benefits outweighed the costs, the AIs tell you that actually several of your projects imposed more risk on the world than they produced benefits, and that you were probably biased in your estimates. Some of the most valuable things you did, you did for the wrong reasons, and basically got lucky that they turned out well.

This has been a humbling experience. You want to be able to tell your grandkids that you helped make things go well, rather than selfishly pursuing prestige at the expense of everyone else. You don't want to spend centuries running from a guilty conscience.

Next year, we will stop relying on control, trusting the AIs to not take over the world. Then—if the safety cases hold up, if the political will holds, if nothing goes catastrophically wrong—the AIs will be allowed to go significantly beyond human-level.

At this point the distinction between insider and outsider has blurred beyond recognition; there are no more “AI Insiders,” unless you count the AIs themselves.

* * *

[^1]: The AI 2027 scenario is still roughly what we expect the future to look like: a mad scramble to superintelligence leading to either AI takeover or extreme concentration of power. So far reality is tracking [closer to AI 2027](https://blog.aifutures.org/p/grading-ai-2027s-2025-predictions) than [even we expected.](https://blog.aifutures.org/p/clarifying-how-our-ai-timelines-forecasts) (2027 was our modal year at time of publication, not our median.) You can read more about our views on timelines [here](https://blog.aifutures.org/p/q1-2026-timelines-update) and [here](https://www.aifuturesmodel.com).

[^2]: That is, they are predictions about what would happen next if our recommendations were implemented.

[^3]: You can read more about these four plans at the branch point below and in our supplement “[How good is each plan?](../supplements/comparing-possible-plans.md)”.

[^4]: Of course, we’re not sure exactly how likely literal AI-driven human extinction is, but opinions within our team vary between 10% and 30%. This is primarily because there are a bunch of other things misaligned ASIs might do with us after they take over, besides kill us all. For example, they might keep some people alive because it’s really cheap and they care a tiny amount, or as acausal bargaining chips. We don’t think this nuance changes the bottom line though: Misaligned AI takeover is probably really bad.

[^5]: I (Daniel Kokotajlo) recently gave a talk to about 100 people, ~40% of whom were from frontier AI companies, and did a show-of-hands poll about (a) how many months of lead the leading AI company would have at the time they first fully automate AI R&D, and (b) how much of their lead they would be willing to burn. The median answers were roughly 3 months and 1/3rd, respectively. This matches my own guess.

[^6]: Also intense secrecy and groupthink conditions! By default during this period the companies will be even more closed than they are in 2026. When they say “we’ll solve the alignment problems as we go” what they really mean is “The overworked tiny group of alignment experts at our company will solve the alignment problems as we go, without being able to subject their work to external review.”

[^7]: We expect them to maintain **apparent** control, to be clear, at least for some time, which is part of why this problem is so dire. The situation would be much better if we had a reliable way of telling whether an AI system was actually robustly obedient/loyal/aligned/etc. vs. merely temporarily so vs. merely pretending.

[^8]: The AI 2027 Slowdown ending depicts this happening. It’s quite easy to imagine because it doesn’t involve anything cartoonishly or overtly evil, but rather just a series of steps that can be justified individually (consolidating US compute into a single pool, beating China, integrating AI into the government and economy, preventing terrorists from getting their own AGIs, etc.)

[^9]: For example, these [old OpenAI emails](https://www.techemails.com/p/elon-musk-and-openai#:~:text=You%20are%20concerned%20that%20Demis%20could%20create%20an%20AGI%20dictatorship.) reveal that OpenAI was founded in significant part because of fear that Demis Hassabis, DeepMind CEO, would use AGI to become dictator. See also related reporting in [Empire of AI](https://en.wikipedia.org/wiki/Empire_of_AI). See also [this](https://medium.com/@ZombieCodeKill/hassabis-and-amodei-interview-at-davos-2026-ad719642d289#:~:text=%E2%80%9CWell%2C%20no.%20But,can%20work%20out.%E2%80%9D) and [this](https://www.lesswrong.com/posts/5jjk4CDnj9tA7ugxr/openai-email-archives-from-musk-v-altman#:~:text=%2D%20gdb-,Elon%20Musk%20to%20Greg%20Brockman%2C%20\(cc%3A%20Sam%20Altman\)%2520%252D%2520Feb%252022%252C%25202016,progress%2520and%2520well%2520they%2520should%252C%2520given%2520the%2520talent%2520level%2520over%2520there.,-Greg%2520Brockman%2520to&sa=D&source=editors&ust=1783739783667883&usg=AOvVaw0pNQwSZYROlBu-HeCnyaPg) and [this](https://blog.samaltman.com/#:~:text=It%20has%20a%20real%20%22ring%20of%20power%E2%80%9D%20dynamic%20to%20it%2C%20and%20makes%20people%20do%20crazy%20things.%20I%20don%E2%80%99t%20mean%20that%20AGI%20is%20the%20ring%20itself%2C%20but%20instead%20the%20totalizing%20philosophy%20of%20%E2%80%9Cbeing%20the%20one%20to%20control%20AGI%E2%80%9D).

[^10]: For one thing, it’s hard to apply scenario scrutiny to a policy proposal if you have only a shallow understanding of it, and people generally understand their own favorite ideas much better than they understand the ideas they hate. For another, the evidential force of scenario scrutiny is inherently stronger for scenarios written by proponents than by opponents: If a proponent of a policy tries their best to depict it succeeding, and fails, that’s a lot more evidence than if an opponent of a policy depicts the policy failing.

[^11]: That is, we are uncertain about how fast AI capabilities will progress – about how much time remains before the AI companies succeed at automating their research and accelerating towards superintelligence, for example.

[^12]: Superintelligence means AI systems that are significantly better than the best humans at everything, while also being faster and cheaper.

[^13]: By the time we finished writing AI 2027, Daniel’s AGI median was 2028. Other authors’ medians were between 2031 and 2035. To read more about how Daniel and Eli’s views have shifted over time, see [here](https://blog.aifutures.org/p/clarifying-how-our-ai-timelines-forecasts). We are regularly updating our forecasts [here](https://www.aifuturesmodel.com/forecast), with corresponding blog posts on [our Substack](https://blog.aifutures.org/p/q1-2026-timelines-update).

[^14]: Specifically we mean 50% reliability coding time horizons on the METR benchmark. Among tasks that take human professionals about 50 work hours to complete, AIs are able to fully autonomously do about 50% of those tasks, assuming the model is allowed to iterate as much as it wants but eventually has to submit a final best guess answer which gets scored. If the model is given multiple tries (pass@k > 1), the success rate is higher.

[^15]: [OpenAI](https://alignment.openai.com/accidental-cot-grading/) and [Anthropic](https://www-cdn.anthropic.com/79c2d46d997783b9d2fb3241de43218158e5f25c.pdf#page=14) have both recently admitted to inadvertently training against their models’ chains of thought. Future models initialized from GPT-5.4 or Mythos Preview could have their CoT monitorability impaired because of these mistakes.

[^16]: Yes, including our own in previous publications. As the figure shows, AI company revenue has already grown significantly faster than it does in our last scenario, AI 2027.

[^17]: That is, they can automatically build a curriculum of training environments sufficient to keep making AIs better at (for example) replicating software, until they are vastly superhuman at that sort of thing. Once-invulnerable SaaS companies know it’s only a matter of time until someone does this and competes their margins down to the price of tokens.

[^18]: We’re already seeing strong signs of eval awareness in current models (e.g. [Sonnet 4.5](https://blog.redwoodresearch.org/p/sonnet-45s-eval-gaming-seriously)). We expect the capabilities of the models to increase much faster than the realism of the evaluations, and so the AIs will develop better eval awareness.

[^19]: That is, the model weights aren’t changing frequently during an AI agent’s operation.

[^20]: The AIs are even helping to mildly boost the research taste of the researchers in various ways, e.g. by helping them keep up to speed on developments, making predictions about the results of experiments, and explaining other results to them.

[^21]: You think about this more this year than in the past five years combined, partly because you have more breathing room to do so and partly because it’s a more salient and important-seeming topic.

[^22]: To be clear we aren’t imagining that six-month leads will be the norm, certainly not six-month-in-all-domains. At this point in the scenario the companies in the deal have basically the same menu of algorithms to choose from. However that doesn’t mean that their products will be all the same, at least not over a timescale of months. For example, maybe Elon decides to bet the whole company on the world’s biggest [new type of model] while his competitors see the same evidence and arguments yet (a) don't want to bet the company on it and (b) don't have quite as much compute as xAI yet. So they start their training run around the time that Elon's finishes, and Elon enjoys six months of having a somewhat better model than everyone else. (How much better? Well, maybe about as much better as Opus 4.6 is compared to Sonnet 4.6, for example, or GPT 5.4 is to GPT 5. This is big enough to be exciting and profitable, but it isn’t big enough to confer a decisive strategic advantage or otherwise be geopolitically destabilizing. This is possible because of the deal; without it, the intelligence explosion and algorithmic secret hoarding would enable a much bigger lead to build up.)

[^23]: This happens for two reasons. First, direct value alignment requires that AIs reason through long run goals, which causes them to reflect and potentially realize that their true long run goals come apart from desired human intentions. Second, it’s harder to tell if an AI was behaving well according to “value alignment” than “corrigibility”. Both alignment targets are fuzzy in some sense, but it’s easier to draw a line between “corrigible/anti-corrigible behavior.” This leads to more accurate rewards, which lead to more aligned AIs.

[^24]: It’s an empirical question how much this limitation would slow down safety research progress, and we don’t know the answer yet. It’s conceivable that some safety discoveries can only be discovered by deep, as opposed to broad, reasoning and would therefore be cut off by limiting the depth of AI reasoning. On the other hand, it helps that the frontier of human understanding grows over time as human experts learn AI-generated knowledge, so some reasoning that used to be out of bounds eventually comes in bounds.

[^25]: In reality in this scenario, improvements in careful data selection, combined with the interpretability techniques and improved model organisms, are sufficient to drive the rate of adversarial misalignment to be really low at this capability level.

[^26]: In reality it’s a combination of difficulty to train on this + difficulty of the domain. Most AI safety people suspect this is the case, but they don’t know for sure yet because the Neuralese decoders aren’t robust enough to give high confidence.

[^27]: This has been a problem in practice a bunch of times. When the AIs notice holes in the model spec, for example, which there often are, even now, the AI will report this hole, but still need to decide what to keep doing. If it thinks the model spec doesn’t make sense, it’ll make the update it thinks is most reasonable, but sometimes this results in behavior that the humans didn’t want. But it hasn’t been an existentially catastrophic problem because (1) we notice when it’s happening, and (2) we aren’t putting AIs in charge of domains where bad behavior would be existentially catastrophic.

[^14]: AIs are helping to make future AIs more capable, but AI development still requires humans.

[^15]: This policy is selfishly good for leading AI companies insofar as it makes it harder for trailing companies to catch up, but it’s also good for safety because it slows irreversible proliferation of algorithmic insights.

[^16]: We think the concerns around current AI water usage are largely overstated. See this [article](https://andymasley.substack.com/p/the-ai-water-issue-is-fake) for more. That said, as will be apparent later in the scenario, we do think that the environmental impact of AI over the next decade or two will be enormous, and that unrestrained growth would literally boil the oceans. See the [energy appendix in our economics supplement](../supplements/economics-of-plan-a.md#appendix-b-energy-model) for more on this.

[^17]: Are we really in such a race? Sort of, but [](https://time.com/6283609/artificial-intelligence-race-existential-threat/)[not exactly.](https://time.com/6283609/artificial-intelligence-race-existential-threat/)

    On our default trajectory, AI will soon become very powerful, to the point where it's more strategically important than nuclear weapons; that much is true. Many people, including the CEOs of frontier AI companies, are trying hard to build smarter and smarter AI systems before their competitors do.

    However, being overly paranoid about competitors is a well-known bias. Assuming that we’re in a winner-takes-all race rules out many possible avenues for cooperation, creating a self-fulfilling trap. We expect that the scale and speed of AI progress will make it increasingly obvious to decision-makers in both the US and China that the current pace of progress, and lack of trust between them, is extremely dangerous. Indeed, it may be possible for the two countries to coordinate on a slowdown without any binding agreement, if they build trust by each gradually deescalating. Our proposed Plan A should be interpreted as an approach that could work *even if* the US and China have absolutely zero trust for each other, rather than a claim that strict verification protocols are definitely necessary.

[^18]: That is, not Congress. By default the people who control the AIs, if anyone truly does, will be AI companies or maybe the White House.

[^19]: From Ilya and Greg: “The goal of OpenAI is to make the future good and to avoid an AGI dictatorship. You are concerned that Demis could create an AGI dictatorship. So do we. So it is a bad idea to create a structure where you could become a dictator if you chose to, especially given that we can create some other structure that avoids this possibility.”

[^20]: We don’t mean to *recommend* bad things; we are *predicting* that a mixture of good and bad incrementalist reforms will happen in 2027. For more on how we balance predictions and recommendations in this scenario, see [here](../supplements/plan-a-assumptions.md).

[^21]: Experiment and training compute are major inputs to AI research progress historically and will probably continue to be so for the foreseeable future. For more on the drivers of AI research progress, see the [AI Futures Model](https://www.aifuturesmodel.com/) and our [Covert Projects Supplement](../supplements/covert-ai-projects.md).

[^22]: A slightly more complicated version of this proposal is described [here](https://www.lesswrong.com/posts/HE3Styo9vpk7m8zi4/evhub-s-shortform?commentId=FqDBLsLPNEqF2ahBL). One objection is that this would give China the lead. The reply is that it wouldn’t, because US companies spending 25% on R&D would still be significantly outspending the most well-resourced Chinese companies. Moreover, Chinese AI progress would slow down too since some fraction of it these days comes from distilling US models.

[^23]: That is, the AI industry spends $2.4T of CapEx over 2028, triple what was spent in 2026. The US military budget in 2025 was about $1T. The biggest AI company has $360B ARR at the beginning of 2028 and is still growing at a roughly 150% annualized growth rate, putting it on track to become both the most valuable company in the world and [the largest company in the world by revenue](https://companiesmarketcap.com/largest-companies-by-revenue/), in 1-2 years.

[^24]: After all, he’ll still be alive after leaving office. Just like the rest of us, he’ll have to endure whatever crises result from superintelligence, and hope that the new President handles them well and doesn’t become dictator. It’s in his interest both to set the new President up for success with respect to the loss-of-control problem, and to install checks and balances to prevent extreme concentration of power.

    * * *

[^25]: To spell it out more: They were concerned that the US might use their massive AI advantage to cripple Chinese AI projects via cyberattacks, physical sabotage, or other means, and then use the resulting even-bigger, longer-lasting AI advantage to dictate terms to the CCP or even overthrow it entirely. Preventing loss-of-control risk was merely an added bonus.

[^26]: For details on how a treaty like this might look, see [this paper](https://arxiv.org/pdf/2511.10783). Another similar proposal is [A Narrow Path](https://www.narrowpath.co/).

[^27]: If all large new training runs are prevented, the valuations of some existing AI companies might actually rise, because their models would no longer face competition. However, by and large most AI valuations tend to price in the possibility of fast capability growth, and so on average they will crash.
