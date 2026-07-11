# 2030: Plan A is Established

:::dateMarker
2030-01-01
2030
:::

Tech companies are pushing hard to restart AI training, and lobbying to shape the conditions under which it happens. Large portions of the public are saying that we should *never* restart. Some countries are too.

After a year of intense discussions, negotiations, and twitter beefs, a compromise takes shape: AI development will continue, but in a more cautious, more transparent, more distributed way.

Plan A is guided by 4 core principles:

:::corePrinciples

## Buy Time

icon: Hourglass

Slow down whenever is needed to have high confidence in safety.

## Total Research Transparency

icon: Eye

Make almost all AI research fully visible to the public.

## Diffuse AI Broadly

icon: Waypoints

Many companies in many countries at the frontier.

## Reversibility

icon: RotateCcw

Limit algorithmic progress; maintain Mutually Assured Compute Destruction.

:::

**Principle 1: Buy Time**

The problem with an intelligence explosion is the "explosion" part.

The default trajectory is reckless and destabilizing. Each country and company is racing their competitors for AI dominance without time to think. Most likely, a ton of people will end up disempowered or killed. Maybe godlike AIs run circles around us and the age of humanity is over. Maybe a CEO or President establishes a permanent dictatorship. Maybe World War Three begins in the chaos, as countries without the best AIs fear losing their leverage. Maybe everything is surprisingly smooth and we "only" automate all labor and render everyone unemployable in a radically transformed world. Even aspiring AI-enabled dictators are worried; there's enough frontrunners that none of them have more than 50% odds of winning the power struggle.

No one knows how to tell if AIs are trustworthy, and no one knows how to regulate superintelligent AI. Solving those problems looks like it'll take years. Slowing down the intelligence explosion buys time to do so.

It also helps prevent extreme concentrations of power, because it gives more time for groups that don’t directly control the world’s smartest AIs to wake up to what’s happening before they lose their leverage. Without a major slowdown, a rapid intelligence explosion will concentrate almost all the power into a tiny group of CEOs and politicians.

:::details

Why don’t we just completely stop?

Much has been said about the dangers of going too fast.

The dangers of going too slow are less obvious, but still significant. The most pressing is that treaties can’t last forever - for example, the START treaties fell apart after thirty years.[^74] If Plan A met a similar fate, the race to superintelligence would begin again. Better for it to happen sooner under good conditions, than later during a chaotic race.

A second hazard of going too slow is that it might allow defectors enough time to develop destabilizing AI in secret. Auditors have verified the location of 99% of the compute produced before the deal, and see encouraging signs that the remainder is mostly accounting errors and random low-level smuggling. But they cannot rule out that one or both powers have shipped on the order of 1% of world compute to hidden locations where they intend to defect on the deal and race to superintelligence alone. How dangerous would this be? Although it is far harder to train dangerous AI with 1% of world compute than with 10% of world compute (the amount owned by the largest private companies), it’s hard to be highly confident about exactly how hard. (For more analysis of this question, see our [Covert AI Projects supplement](/supplements/covert-ai-projects#section-2-preventing-covert-compute-procurement), or the Covert Project branch above).

Although both sides promise that they don’t have covert projects, this is nevertheless another reason to aim for a definitive solution sooner rather than later.[^75]

For more on what an attempt at a complete stop might look like, see our [Plan S branch](https://www.ai-2040.com/?choices=plan-s-root).

:::

**Principle 2: Total Research Transparency**

So the goal is to develop AI at a reasonable pace: Not too fast, not too slow. Ban the unsafe kinds, allow the safe kinds. But each country still regulates its own AI industry; there isn’t a central planner with authority to regulate AI worldwide. So how do they decide what to allow and disallow, and how do they verify that no one is cutting corners?

The Consortium countries come up with a simple high-level framework: we’ll agree to let each other see all the AI research. Then, if we don’t like something someone is doing, we’ll talk about it and perhaps agree to ban it.

::::details

Why this much transparency? Why not less, or more? Open access in Plan A

:::OpenSourceSpectrum

![](/PlanATabs/t2_image7.png)

:::

Consider the world today. Publishing model weights on the internet is not banned, but it's strongly disincentivised because companies that train billion-dollar models don't want to give them away for free. Open models lag behind and will lag further behind as companies scale up, securitize further, and start automating AI R&D.

Now consider the world in which full open source (publishing the weights, the training code, and the data) is *mandated* for all frontier models. That’s a totally different world, much farther from the status quo than the status quo is from the OS-banned world.

Plan A is not that crazy, but it's close: the algorithms are mandated to be open source, and while the weights aren't (in fact the weights are banned from being OS), access to the weights is mandated to be open; members of the public can do evaluations (including fine-tuning!) on frontier models just like employees can (under conditions of total transparency, that is, so they can’t turn around and use the model for actual work). We think that open algorithms plus open access gets most of the benefit of mandating open-weights, without the cost that bad actors can strip off the guardrails and build bioweapons.

**Why isn’t Plan A more closed?**

We think the open version of Plan A is more robust and likely to succeed. However, we do think somewhat more closed variants of Plan A are promising: notably Filtered Transparency. Under this proposal, there would still be research transparency between the US and Chinese governments (which is important for verification), but the general public would only receive redacted reports from the auditors. (See the [transparency supplement](/supplements/transparency-plan#thomas-larsen) for more).

However, securing algorithmic secrets against nation state adversaries is extremely difficult. In the absence of nation state security for algorithmic secrets, the upsides of filtered transparency are limited. Filtered transparency prevents the public and other companies from seeing a lot of relevant information, but not adversarial countries.

Moreover, there are substantial downsides: regulation is much less likely to be implemented in a robust and positive way if it’s up to a small group of regulators having these discussions, as opposed to allowing for a broader scientific discussion.

**Why isn’t Plan A even more open?**

The main way that Plan A could be even more open is by allowing or requiring open model weights for frontier models.[^76] However, we recommend against publicly releasing frontier model weights. The main reasons for this are:

1. Open weight models can be used by covert projects to attempt an intelligence explosion; once covert projects have sufficiently capable models, the intelligence explosion probably goes very quickly (for example, [under the AI 2040 default capability trajectory](https://ai-rates-calculator-git-continuous-training-lesswrong.vercel.app/p?base=daniel-04-02-26&acth=6.089920916003435&arts=4.1304750199016125&bgm=true&gy=0.8272748117917262)[, there are only 2 months between TED AI and ASI](https://ai-rates-calculator-git-continuous-training-lesswrong.vercel.app/p?base=daniel-04-02-26&acth=6.089920916003435&arts=4.1304750199016125&bgm=true&gy=0.8272748117917262)).
2. Closed weight models can have refusal safeguards trained into them, while it is trivial to remove safeguards from open weight models. This is important both for limiting countries' AI capabilities and for limiting misuse. For example, terrorists and other actors might be able to use highly capable open weight models to design world-ending bioweapons (e.g., develop mirror life). Bioweapons are very offense dominant. In this scenario, we recommend substantial defense against bioweapons, but prevention is a strongly preferable line of defense to mitigation.

::::

:::DatacenterFlow

![](/PlanATabs/t2_image3.png)

:::

:::caption

AI workloads can be split into research and development (the process of building new AIs) and inference (the use of the existing AIs). In our proposal, research is almost entirely transparent, while inference is still private. For more detail on how this could work, see our [Transparency supplement](/supplements/transparency-plan).

::: 

Transparency offers many benefits. First, when each company can see what the others are doing, the expertise of governments is less load-bearing. If a company starts doing something dangerous, rival companies, third-party auditors, etc., can notice and raise the alarm. This both massively increases the amount of brainpower devoted to making the frontier AIs safe, and also prevents a situation where the only participants in the technical conversation are biased AI company employees and overworked, outnumbered regulators. Also, increased visibility simplifies the problem of verifying compliance with regulations, especially in grey-area cases.

Second, total research transparency makes it nearly impossible for secret loyalties, biases, or agendas to be intentionally trained into AIs. Everyone can see exactly how each frontier AI is trained. More generally the transparency makes it easier for groups that don’t directly control frontier AIs to notice and prevent abuses of power by those who do.

Third, there’s no longer as much incentive to race to discover new AI paradigms and more powerful algorithms, because companies wouldn’t be able to hoard such discoveries and profit greatly from them. This buys the world time.

:::::xl

::::details

Diagram of the benefits of transparency

We write more about our transparency proposal [here,](https://www.ai-2040.com/supplements/transparency-plan) and [explain](https://www.ai-2040.com/supplements/transparency-plan#total-research-transparency-upsides) this diagram:

:::TransparencyBenefits

![](/PlanATabs/t2_image4.png)

:::

  
::::

:::::

:::details

How the incentives change under Total Research Transparency

Due to Total Research Transparency, frontier AI companies are now much more rewarded for selling products than improving the models.

Before, a frontier AI company's future depended on how fast it could discover the next ideas, algorithms, paradigms, and implement them at scale. Now, such discoveries are immediately published and therefore shared with competitors. If you figure out ‘true’ online learning, for example, the benefits (e.g., more capable models) and costs (e.g., harder to align) will be almost instantly shared across all the competing companies. If you figure out a way to make AIs more interpretable, by contrast, even if it makes training and inference cost twice as much, you’ll win prizes and governments will start talking about whether it should be mandated as industry-wide best practice.

This kind of competitive environment is similar to the pre-AI software industry. Consider, for example, startups competing to develop calendar management apps: while competitors can’t literally copy your code, they can interact with your app and see what features it has and then make their own version with basically the same features. Another comparison would be to the car industry: competitors can teardown each other’s cars and see exactly how they are made; they are legally blocked from making exact replicas but they aren’t blocked from adopting the best ideas into their own designs.[^77]

Artificial intelligence is becoming a commodity—a more competitive market, with margins trending downwards. Fundamental algorithms research still happens, but not nearly as much. CEOs massively redirect resources toward building up the business. Bigger datacenters, bigger models, lower prices. Shipping products. Signing deals for enterprise plans. Guessing what the market wants better than competitors.

:::

**Principle 3: Diffuse AI Broadly**

This principle is largely achieved by the interaction of the previous two:[^78] Because algorithmic secrets are made public and the pace of progress isn’t accelerating, other companies will catch up to the frontier. The result will be a competitive market for AI, in which consumers of AI services have many options to choose from and excellent visibility into what they are buying. Because frontier model training is totally transparent, people can verify that the published Spec accurately describes the goals and values being trained into a model.

This is very important for preventing extreme concentrations of power. But it also helps accelerate the use of AI to solve the world’s most pressing problems. It helps with loss of control risks by accelerating AI alignment and control research. It helps accelerate the development of new and improved verification technology, and it helps to accelerate the necessary institutional reforms to stabilize the deal and prepare for superhuman AI.

It’s the polar opposite of the nightmare scenario feared in the 2020s: One to three AI projects racing each other in secrecy, keeping their best models internal-only and using them to automate AI research before using them for anything else. In that scenario, the wider world is in the dark about how powerful AIs are becoming, and AIs are deployed in the riskiest domain (AI R&D) before they are deployed anywhere else. Now it’s the other way around.

**Principle 4: Reversibility** 

In the past, companies have trained bigger and better AIs using *both* compute scaling (bigger training runs) and software progress (advances in AI algorithms—new paradigms, better training recipes, better data, etc.). Now, the Consortium tries to steer things so that the majority of improvement comes from increasing training compute.[^79]

:::details

Building more datacenters is usually bad, but good in this particular situation

We think that building more datacenters is normally bad, because it accelerates AI capabilities progress and concentrates power.[^80] However, in the specific context of Plan A, with guardrails slowing the pace of AI software progress and competently preventing unsafe AI, we think building transparent datacenters is good.

In the context of Plan A, adding compute means that (1) capabilities progress can be done more safely, i.e., without much additional algorithmic progress, and (2) additional compute can be spent on alignment research and to pay safety taxes, i.e., using more training compute than is necessary to reach a given level of capability in order to make the resulting AI safer.

There are still major downsides to scaling compute in this scenario. If the agreement breaks down and the compute isn’t destroyed, the resulting intelligence explosion would go much faster, and it puts more pressure on the regulation and verification to be correct. However, building more compute gives the Consortium more options: they can always destroy the compute later if need be. We discuss these tradeoffs more [here](/supplements/plan-a-assumptions#massive-datacenter-buildout).

:::

Algorithms are information; it’s inherently difficult to stop them from proliferating, and the total research transparency means we aren’t even trying.[^81] Once a new paradigm is discovered, it’ll go straight to the hypothetical covert projects and there’s no way to undo that. By contrast, if giant new datacenters are constructed to train giant new AI models, that helps the legal projects without helping the covert projects, and if it turns out the giant new models are dangerous they can be shut down.[^82]

That said, compute scaling also poses threats: if the deal were to dissolve, these datacenters could be used to race to superintelligence even faster than the pre-deal infrastructure would have allowed. This is especially scary because deal dissolution could cause (or be caused by) a US-China war. A war in which both sides had vast amounts of compute would be terrifying—they’d probably be under lots of pressure to race to superintelligence and integrate it into the military as aggressively as possible, and they’d be able to do so extremely quickly.

The US and China agree on the importance of ensuring that the compute is destroyed in the case of deal dissolution. To accomplish this, they agree to build the datacenters in the third-party countries *least* secure against their rival’s military intervention: China’s new datacenters will be in Canada, and America’s in Mongolia, with both hosts compensated via monetary payments, jobs, and a share in the new AI economy. If the deal dissolves, they reason, America and Canada will immediately move to take control of China’s datacenters in Canada, and China will self-destruct their compute rather than let it fall into American hands (and vice versa). Thus the idea of “Mutually Assured Compute Destruction” is born.[^83] 

:::details

Other plans that are competitive with Plan A

<table><tbody><tr><td colspan="1" rowspan="1"><p><strong>Summary</strong></p></td><td colspan="1" rowspan="1"><p><strong>Advantages (relative to A)</strong></p></td><td colspan="1" rowspan="1"><p><strong>Disadvantages (relative to A)</strong></p></td></tr><tr><td colspan="1" rowspan="1"><p><strong>Plan S:</strong>&nbsp;<strong>Indefinite halt. </strong>A halt on all frontier AI capabilities progress, intended to last at least a few years. Different variants of Plan S have different conditions for resumption of AI progress; for example it could be alignment progress, lie detectors, human uploads, or intelligence enhancement.[^84]</p></td><td colspan="1" rowspan="1"><p>A longer expected slowdown and more margin for error regarding scaling too fast. Potentially simpler.</p></td><td colspan="1" rowspan="1"><p>Scaling to controllable AIs within the human range is helpful for accelerating alignment/control, epistemics, verification, and general understanding of AI.</p></td></tr><tr><td colspan="1" rowspan="1"><p><strong>Domestic-first Plan A. </strong>Regulate AI domestically enough to reduce AI takeover risk to acceptable levels, which will require a long slowdown. It’s possible other countries will also regulate domestically and something like Plan A won’t be needed; otherwise, transition to Plan A later.</p></td><td colspan="1" rowspan="1"><p>Initial steps are achievable by the US and very helpful even if the international stage isn’t viable because it massively extends the timeline.</p></td><td colspan="1" rowspan="1"><p>Worse for covert projects and setting up verification than negotiating Plan A at the same time. May not be politically feasible due to race dynamics.</p></td></tr><tr><td colspan="1" rowspan="1"><p><strong>GPU arms control. </strong>International agreements for countries to limit their GPU stock or flow, analogous to historical arms reduction agreements.[^85]</p></td><td colspan="1" rowspan="1"><p>Much simpler to enforce, and more historical precedent. Can achieve substantial slowdown.</p></td><td colspan="1" rowspan="1"><p>Less slowdown, less ability to pay safety taxes, ongoing race dynamics mean no ability to coordinate towards safer paths through the tech tree.</p></td></tr><tr><td colspan="1" rowspan="1"><p><strong>CERN for AI. An international project to develop frontier AI,</strong>&nbsp;with all other projects regulated to be substantially behind in capabilities.</p></td><td colspan="1" rowspan="1"><p>Easier to defend against algorithmic leakage and distillation to covert projects. Less actors at the frontier might make it easier to enforce.</p></td><td colspan="1" rowspan="1"><p>Worse decisions (including worse decisions on technical safety) due to less transparency and less broad deployment.[^86]&nbsp;More concentration of power risk.</p></td></tr></tbody></table>

:::
