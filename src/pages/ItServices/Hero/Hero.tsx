import { useLenis } from "lenis/react";
import { FiArrowDown } from "react-icons/fi";
import { LuActivity, LuZap, LuShieldCheck } from "react-icons/lu";

import { Image, Text, Section, Wrapper, Reveal, Roll } from "@/components";
import { HeroGraphics } from "@/assets/ItServices";

import { SectionLabel, IconTile, HelpButton, SECTION_FIRST, CONTAINER } from "../Shared";

const features = [
    { title: "Proactive Monitoring", text: "We catch issues before they slow your team down.", icon: LuActivity },
    { title: "Fast Response", text: "Real people on your ticket, fast.", icon: LuZap },
    { title: "Secure by Design", text: "Security built into every system we run.", icon: LuShieldCheck }
];

function Hero() {
    const lenis = useLenis();

    const scrollDown = () => {
        const target = document.getElementById("core-services");
        if (!target) return;

        if (lenis) {
            lenis.scrollTo(target);
            return;
        }

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    };

    return (
        <Section spacing="none" className={SECTION_FIRST}>
            <Wrapper.Body className={CONTAINER}>
                <div className="vstack gap-8">

                    <Reveal variant="fade">
                        <div className="flex w-full items-center justify-between">
                            <SectionLabel>Services</SectionLabel>

                            <button
                                type="button"
                                data-roll
                                onClick={scrollDown}
                                className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted transition-colors hover:text-foreground">
                                <Roll>(Scroll down)</Roll>
                                <FiArrowDown aria-hidden="true" />
                            </button>
                        </div>
                    </Reveal>

                    <div className="vstack gap-5 text-center">
                        <Reveal variant="slide" delay={100}>
                            <h1 className="text-5xl font-medium leading-[1.05] sm:text-7xl lg:text-8xl tracking-[-0.035em] text-foreground">
                                Info-Tech Services
                            </h1>
                        </Reveal>

                        <Reveal variant="fade" delay={200}>
                            <Text variant="bodySmall" color="muted" className="mx-auto max-w-xl sm:text-base">
                                Reliable, secure, and scalable IT services that keep your business
                                running smoothly, so you can focus on what matters.
                            </Text>
                        </Reveal>

                        <Reveal variant="fade" delay={300}>
                            <HelpButton className="justify-center" primary="brand" />
                        </Reveal>
                    </div>

                    <Reveal variant="slide" delay={350}>
                        <Image
                            src={HeroGraphics}
                            alt="Technician installing a network card into a server rack"
                            loading="eager"
                            fetchPriority="high"
                            wrapperClassName="w-full aspect-[4/3] sm:aspect-[16/9] overflow-hidden rounded-3xl"
                            className="h-full w-full object-cover" />
                    </Reveal>

                    <ul className="grid w-full grid-cols-1 gap-8 pt-2 sm:grid-cols-3">
                        {features.map(({ title, text, icon }, index) => (
                            <li key={title}>
                                <Reveal variant="slide" delay={index * 100}>
                                    <div className="vstack items-center gap-2 text-center">
                                        <IconTile icon={icon} />
                                        <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">{title}</h3>
                                        <Text variant="body" color="muted" className="max-w-[280px]">{text}</Text>
                                    </div>
                                </Reveal>
                            </li>
                        ))}
                    </ul>

                </div>
            </Wrapper.Body>
        </Section>
    );
}

export default Hero;