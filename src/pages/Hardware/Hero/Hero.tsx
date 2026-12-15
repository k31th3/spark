import { useLenis } from "lenis/react";
import { FiArrowDown } from "react-icons/fi";

import { Grid, Image, Text, Section, Wrapper, Reveal, Roll } from "@/components";
import { HardwareHero } from "@/assets/Hardware";

import { SectionLabel, HelpButton } from "../Shared";
import styles from "./Hero.module.css";

function Hero() {
    const lenis = useLenis();

    const scrollDown = () => {
        const target = document.getElementById("hardware-solutions");
        if (!target) return;

        if (lenis) {
            lenis.scrollTo(target);
            return;
        }

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    };

    return (
        <Section spacing="none" className={styles.section}>
            <Wrapper.Body className={styles.container}>
                <Grid.VStack gap={8}>

                    <Reveal variant="fade">
                        <Grid.HStack justify="between" align="center" className={styles.topRow}>
                            <SectionLabel>Services</SectionLabel>

                            <button
                                type="button"
                                data-roll
                                onClick={scrollDown}
                                className={styles.scrollHint}>
                                <Roll>(Scroll down)</Roll>
                                <FiArrowDown aria-hidden="true" />
                            </button>
                        </Grid.HStack>
                    </Reveal>

                    <Grid.VStack gap={5} className={styles.heading}>
                        <Reveal variant="slide" delay={100}>
                            <h1 className={styles.title}>Hardware</h1>
                        </Reveal>

                        <Reveal variant="fade" delay={200}>
                            <Text variant="bodySmall" color="muted" className={styles.subtitle}>
                                Computer assembly, repair, maintenance, and network setup to keep
                                your devices and connections running smoothly.
                            </Text>
                        </Reveal>

                        <Reveal variant="fade" delay={300}>
                            <HelpButton primary="brand" className="justify-center" />
                        </Reveal>
                    </Grid.VStack>

                    <div className={styles.graphic}>
                        <Reveal variant="slide" delay={350}>
                            <Image
                                src={HardwareHero}
                                alt="A laptop taken apart to show its screen, mainboard, fan, battery, and keyboard"
                                loading="eager"
                                fetchPriority="high"
                                wrapperClassName="w-full"
                                className={styles.graphicImage} />
                        </Reveal>
                    </div>

                </Grid.VStack>
            </Wrapper.Body>
        </Section>
    );
}

export default Hero;