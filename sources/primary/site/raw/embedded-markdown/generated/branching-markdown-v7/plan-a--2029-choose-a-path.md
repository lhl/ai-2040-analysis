*“Trust, but verify” – Ronald Reagan*

**The President announces that the US will pursue international cooperation to avoid an imminent intelligence explosion.**

“This mad race toward superintelligence must end. For too long, we have been pursuing lesser-evils and least-bad solutions. We need a Plan A. We can still proceed with AI development, but we must do it *more cautiously, more transparently,* and involving *many more countries and companies*.”

To the surprise of many in DC, China proves receptive. They had been debating the same issues—social destabilization, job loss, rogue superintelligence - on their side of the Pacific. They had been looking forward to “[The Chinese Century](https://en.wikipedia.org/wiki/Chinese_Century)” and thought that AI might disrupt their plans. And they had one extra reason to come to the table: the US continues to have more compute, more datacenters, and better models. They were worried about the things the US might do to them if it got to superintelligence first.[^48]

:::details

Why would China be interested in a deal? Why would anyone?

We aren’t confident, but we expect that a deal along the lines of Plan A (described below) would be incentive-compatible for almost everyone, including China. For more on why we think this, read the rest of 2029 and 2030, which explains both what the deal is and who it benefits, and perhaps also read [this supplement.](https://www.ai-2040.com/supplements/how-plan-a-solves-our-5-biggest-problems)

In short, the answer is that anyone concerned about loss of control should think Plan A is an improvement, along with anyone concerned about concentration of power—*except* for the people in whom the power would concentrate by default.

For these reasons, we expect strong opposition to Plan A from the leading AI companies. We expect them to rationalize arguments for why the deal is bad and why instead what’s best for America and humanity is a different strategy that just so happens to allow them to continue accumulating massive amounts of power. 

China, by contrast, is an example of an actor in whom power would *not* concentrate by default. In 2029 in this scenario, the US has a significant lead in AI capabilities over China and a significant advantage in compute which will compound the lead. The more powerful AI gets, the scarier it will be to fall behind, as [AI 2027](https://ai-2027.com) and the later years in this scenario illustrate. 
:::

The US and China don’t trust each other. Fortunately, they don’t have to: Plan A includes provisions for verifying compliance. But setting it up will take time.

So for now, they start with something crude. For the rest of 2029, they put a temporary halt to AI training, because that's relatively easy to verify. In 2030, they’ll have the infrastructure in place to proceed with Plan A.

:::dateMarker
2029-07-01
2029
:::

:::twoBoxes2029and2030

:::

The stock market is gyrating wildly up and down in response to news and commentary about the momentous actions being taken. Everybody is screaming about how it’s going too far or not far enough. The market will calm down by the end of the year, but the screaming will continue.[^49]

**Step 1: Compute Declaration**

Neither country wants to halt their own AI training unless they can see that the other side is halting too.

Fortunately, training AIs requires large numbers of AI chips. Most AI chips are in giant datacenters.[^50] AI datacenters are typically big enough to be visible from space, and power-hungry enough to require conspicuous infrastructure. New AI chips can only be manufactured at a handful of fabrication plants (fabs), located mostly in Taiwan, South Korea, the US, and China.

![](/PlanATabs/t2_image2.png)

:::caption

*Left: OpenAI’s [Stargate datacenter](https://epoch.ai/blog/openai-stargate-where-the-us-sites-stand). Right: An [Extreme Ultraviolet Lithography (EUV) machine](https://en.wikipedia.org/wiki/Extreme_ultraviolet_lithography), arguably the most complicated machine ever created by mankind. EUV machines are essential for producing frontier AI chips, and are produced by a single Dutch company, ASML.*

:::

The US and China negotiate with the countries that have a major role in the chip supply chain, and they require each major datacenter owner (and their upstream suppliers, including chip fabs) to publicly declare their major purchases and sales.[^51] Analysts from numerous countries and institutions may pore over the list, ask questions, and challenge anomalies. The rival powers also send inspectors to each other’s infrastructure, reassuring themselves that the stated numbers are accurate. By the end of the year, each side is confident that the other isn’t hiding more than about 1% of AI compute, and that all potential sources of new compute are monitored and accounted for.[^52]

**Step 2: Pause Training**

Distinguishing dangerous AIs from safe ones will require more time and understanding, so for now they go with a simple solution: a temporary pause on all new training runs.[^53] 

Both sides can still use datacenters for running AIs that already exist (i.e. inference), but they will retrofit each other’s datacenters with devices to verify that they aren’t being used for new training runs.[^54]

The US and China are able to rapidly source enough of these verification devices to retrofit almost every major datacenter.[^55] 

:::details

What if they didn’t have inference-only verification ready?

The inference-only verification solution we propose involves installing simple network taps and verification servers (that perform partial recomputation) in AI datacenters, but even better solutions may be possible and preferable.

Building these devices in advance, in a way that each side trusts sufficiently ([at least unilaterally](https://nacicankaya.substack.com/p/catching-misreporting-about-ml-hardware-bd2)) and that is robust to security vulnerabilities, will be hard and will require early effort. In our scenario, we assume a viable but imperfect version of the devices is ready in advance, and that both sides supplement them early on with enough defense-in-depth measures (e.g., tamper detection) while sprinting to improve their security and robustness.

We therefore recommend early investment in verification R&D to improve the options on the table. Ideally, there would be a range of stress-tested solutions ready in advance; and we think it would be extremely cheap relative to total AI investment for such devices to be prepared in advance (i.e., on the order of 0.1% of AI investment, so single digit billions).

Even in a situation that is more pessimistic than our scenario, where basically no verification R&D progress has been made since 2026, we still recommend the US and China cooperate to navigate the intelligence explosion slowly and safely. However, in this case, the early period of a deal would have to be more imperfect (i.e., some combination of being harder to verify that the other is complying, or more economically costly, by requiring more AI compute and services to be shut down for a while).

The main alternatives to ready-to-go inference-only-devices available are:

1. Rely on intelligence (e.g., spies, satellite monitoring, cyber) to tell if the other side is complying.
2. Implement a temporary software-only version quickly (that relies on pre-existing hardware), that will be less secure but may be sufficient until they upgrade to a better solution.
3. Buy up and install any available off-the-shelf devices as network taps last minute. Without producing more secure ones, this will probably be better than the software-only version but still not very secure.
4. Shut down some fraction of AI compute (e.g., 90%) until better inference-only verification is ready. This would slow R&D substantially but is less painful than it sounds on the inference side: because models are distilled so quickly, roughly 10% of compute suffices to serve the best model from a year earlier. At worst, most users temporarily fall back to year-old AI capabilities.
5. Don’t pause AI capabilities progress, and let it continue for the months it takes to quickly build an inference-only solution and eat the added risk from not slowing down yet.

:::

Inspectors from both countries sign off on the installation of the verification devices. Only datacenters that the US and China agree have functioning verification are allowed to provide continuing AI services. Meanwhile, both governments sprint towards more fine-grained verification options that could allow training to restart while keeping both sides confident the other isn’t racing ahead.

:::TimelineLine

:::

**Step 3: Get Worldwide Buy-in**

Though other countries were consulted from the start, especially those owning parts of the AI supply chain, Plan A began as a bilateral deal between the US and China. Now that it’s taking firmer shape, negotiations go multilateral. Carrots and sticks are waved about.

Many countries outside the US and China are happy about the deal, because they were worried about a future in which a handful of US and Chinese AI companies recursively self-improve, pull farther and farther ahead, and then… Well, what happens next depends on who you ask, but answers range over possibilities such as “take our jobs,” “cement hegemony forever” and “get everyone killed.” So they want the US and China to proceed more slowly and transparently. This will allay their fears and also allow their own AI projects to catch up to the frontier.

So it’s surprisingly easy for the US and China to get buy-in.[^56] By the end of the year, most of the world has joined what is now called the Consortium.

::::branchpoint

:::branchSummary

## China attempts a covert AGI project

In our main scenario, neither side attempts to defect from the deal. In this branch, China aggressively cheats. Our forecast is that if Plan A were implemented, they would not acquire enough compute to overtake the consortium. This timeline showcases how that would likely play out.

:::

*The following is essentially the worst case scenario from the US’ perspective: China agrees to Plan A but secretly and aggressively defects.*[^57] *We think this is unlikely in practice because attempts small enough to not get caught would also be too small to confer a significant advantage*[^58]*—to understand why, read on!*

*For our overall analysis of covert projects, you can also read our [Covert Project Supplement](https://www.ai-2040.com/supplements/covert-ai-projects).*

## 2028: Chip Diversion

The CCP correctly notices that AI is going to be the dominant input to geopolitical power, and that the US might strongly push for a compute-based verification regime which could limit AI progress. They are interested in agreeing to such a deal because they want to limit the US in AI as much as possible, but do not want themselves to be limited.

The Politburo Standing Committee decides to quietly stockpile hard-to-track chips.[^59] Chinese intelligence services purchase ~17% of the $50B of cutting-edge Nvidia servers that smugglers bring into China that year.[^60] These chips are stored in a secure warehouse for now, gathering dust until they might be useful. 

## 2029: Slowdown Agreement

The CCP agrees to Plan A: Chinese compute vendors declare their sales, and China allows in-person inspections from US auditors into their datacenters and semiconductor supply chain.

The PRC does not declare its hidden stockpile of $8B smuggled chips. They consider various other diversion pathways, but decide no others have acceptable risk vs reward.[^61] 

Furthermore, [MSS](https://en.wikipedia.org/wiki/Ministry_of_State_Security_\(China\)&sa=D&source=editors&ust=1783739755157460&usg=AOvVaw2DMGacYuKAcNkmB7W25BVq) cyber operations exfiltrate model weights from several frontier Western AI companies, without being detected. They are also able to maintain persistent access to several frontier AI companies' internal research repositories and have compromised most of the major RL environment companies. They consider attempting to break the inference-only verification scheme as well, which could allow them to train on the clusters which are required to only do inference, but they decide against it. First, there’s a good chance that China would get caught, if not now, then maybe later, and getting caught would be disastrous. Second, even if they can break the verification, it’ll be a nearly impossible engineering problem to get large scale AI training and experiments working on a cluster that’s being actively audited to prevent such a thing from happening.[^62] 

## 2030: Covert Project Construction

China begins construction of their covert project. It’ll be a single datacenter built in the adjacent tunnels to the [Medog Hydropower Station](https://en.wikipedia.org/wiki/Medog_Hydropower_Station). This massive hydroelectric dam will produce 60 gigawatts (three times the power of Three Gorges Dam) upon completion, but it’s not scheduled to finish construction until 2033. This is actually helpful to the PLA; the huge amount of ongoing legitimate construction makes a small amount of covert construction less likely to be noticed.[^63]

As an alternative, they consider building a site in the [underground Great Wall of China](https://en.wikipedia.org/wiki/Underground_Great_Wall_of_China), the giant network of tunnels China builds and maintains to guarantee its nuclear second strike capability. This would use several 125MWe ACP100 [Small Modular Reactors](https://en.wikipedia.org/wiki/Small_modular_reactor) for power and would dissipate heat into a nearby river. However, this is judged to be less desirable, because the Medog Hydropower Station’s location allows the heat dissipation to happen in an underground tunnel, where it’s harder to detect.

![](/PlanATabs/t2_image8.png)

:::caption

The Medog Hydropower station is a promising location for a Chinese covert project in part because it resolves the heat dissipation problem. The heat can be dissipated into the underground tunnel, making it much harder to be detected via IR satellites.

:::

To minimize leak risk, the covert datacenter will be built with as few humans in the loop as possible.[^64] They will heavily rely on robot labor; there are about 24M robots in China at this point. ~10k of them are diverted to work on the covert datacenter.[^65]

The AI researchers live and work in a separate PLA compound and communicate to the cluster via a secure channel.

However, the US has noticed signs that the chip accounting has been less effective than expected.

![](/PlanATabs/t2_image1.png)

The US knows that 3M H100-equivalents of chips were smuggled into China during 2028 because of the declarations from Nvidia, TSMC, and others in the Western supply chain. 2M of these are traced to their end location in China by sales records through various southeast Asian intermediaries, leaving 1M unaccounted for, more than the US would expect if China was being honest.[^66] 

The US now has circumstantial evidence that China is doing a covert project. This causes a difficult choice: does the US pull out of the deal and go back to racing? Or do we continue within Plan A, and try to add additional safeguards against covert projects?

The US chooses the latter. The additional safeguards they attempt are:

* They negotiate a significant reduction in the amount of exempt-from-verification military compute, down to 10K H100e, which is a negligible amount from the perspective of building better AIs.
* They step up intelligence gathering in China. The US tries to get spies in relevant parts of governments and relevant companies, they use cyber capabilities to hack into China, and they increase satellite monitoring of the relevant sites.
* They initiate a chip buy back program, which tracks down the 400k of the 1M H100e missing chips.[^67] 

## 2031: Training Begins

Construction finishes and covert training and R&D begins. The dam itself won’t finish construction for another few years, so in the meantime, the covert project will need another power source; they’ll use a mixture of [Small Modular Reactors](https://en.wikipedia.org/wiki/Small_modular_reactor) and gas turbines.

They start with weights and algorithms from before the deal, and continue to exfiltrate algorithms (but not weights) from the legal projects.

Because the covert project is working with extremely limited compute and researcher talent, they focus on the basics. The Chinese scientists can see most of the algorithms from the legal projects because of Total Research Transparency. They reimplement the algorithms on their cluster, and gather data from the legal projects’ models to use as part of the training process for their models.[^68] 

## How fast does this go? Will it get detected?

US intelligence efforts haven’t yielded much evidence (beyond the initial missing quantity of chips) as to whether China is defecting from the deal. Planners consider the worst case—that virtually all of the missing compute has been consolidated into a Chinese crash program racing to AGI.

* They are still uncertain about the dynamics of recursive self-improvement, but have managed to narrow the error bars on many of the key parameters.[^69] 
* They consider the effect of the Consortium’s scaling strategy, which currently is on track to reach [Top-Expert-Dominating AI (TED-AI)](https://www.aifuturesmodel.com) by 2035. Under Total Research Transparency, virtually all of the algorithmic insights discovered along the way will be visible to the covert projects.[^70] 
* They consider that some of the safety research might have unavoidable capabilities externalities. The covert project might also be willing to incur more risk, pursuing research avenues that the Consortium deemed too dangerous.[^71]

The result is the following forecast of the covert project’s capabilities progress, if it were able to continue operating undetected:

![](/PlanATabs/t2_image5.png)

:::caption

Assuming it could remain undetected, analysts project that a covert project in this scenario would reach TED-AI in 2043 (80% CI: [2036, 2055]).

:::

Analysts also estimate how likely the project is to be detected. Considering red-team analyses of the best covert project strategies, American intelligence collection capabilities in China, and potential verification game changers such as robust lie detection, the analysts produce a detection-adjusted forecast that looks something like this:[^72]

![](/PlanATabs/t2_image6.png)

:::caption 
In this scenario, the US intelligence community estimates that the chance of a covert project reaching TED-AI undetected will remain below 10% until 2043.

:::

The risk due to the covert project is still uncomfortably high in absolute terms, but low compared to the risk of the deal breaking down. So at least for the first few years under the deal, they can continue with the default capability scaling strategy.[^73] 

This continues until one of three possible end states:

* **Covert project is too slow.** The covert project is unable to reach dangerous capabilities, the deal doesn’t break down, and the US and China are able to develop aligned superintelligences before the covert project. 
* **Covert project is detected.** In this case, there would be uproar and the international community would try to get China to shut it down and submit to stronger verification to provide a stronger guarantee that they are following the rules, and otherwise punish them for cheating. Quite plausibly the deal would break down and everyone would go back to racing again, which would result in the US building up an AI lead over China again.
* **Covert project victory.** If the covert project is able to scale quickly and avoid detection, there are several scary possibilities. The covert project might (i) attempt to undermine MAD, (ii) lose control of its own AIs, or (iii) do a further intelligence explosion.

*To achieve victory, a covert project must stay undetected and make fast enough progress, which we think is less than 10% in this particular scenario. This means that the covert project strategy would not be worth taking in the first place. We analyze this risk in much more detail in our [Covert AI Projects](/supplements/covert-ai-projects) supplement.*

::::
