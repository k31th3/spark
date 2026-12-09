import { useLenis } from "lenis/react";
import { FiArrowDown } from "react-icons/fi";

import { Grid, Image, Text, Section, Wrapper, Reveal, Roll } from "@/components";
import { HeroGraphics } from "@/assets/CloudSolutions";

import { SectionLabel, CtaButtons } from "@/pages/CloudSolutions/Shared";
import FeatureHighlights from "../FeatureHighlights";
import styles from "./Hero.module.css";

function Hero() {
    const lenis = useLenis();

    const scrollDown = () => {
        const target = document.getElementById("what-we-offer");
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
                            <h1 className={styles.title}>Cloud Solutions</h1>
                        </Reveal>

                        <Reveal variant="fade" delay={200}>
                            <Text variant="bodySmall" color="muted" className={styles.subtitle}>
                                Scalable. Secure. Reliable. Our cloud solutions help you innovate faster,
                                reduce costs, and stay ahead, wherever your business takes you.
                            </Text>
                        </Reveal>

                        <Reveal variant="fade" delay={300}>
                            <CtaButtons tone="brand" className="justify-center" />
                        </Reveal>
                    </Grid.VStack>

                    <Reveal variant="slide" delay={350}>
                        <Image
                            src={HeroGraphics}
                            alt="Spark logo rising above a cloud"
                            loading="eager"
                            fetchPriority="high"
                            wrapperClassName={styles.graphic}
                            className={styles.graphicImage} />
                    </Reveal>

                    <FeatureHighlights />
                </Grid.VStack>
            </Wrapper.Body>
        </Section>
    );
}

export default Hero;