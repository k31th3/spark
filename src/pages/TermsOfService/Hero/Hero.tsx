import { useLenis } from "lenis/react";
import { FiArrowDown } from "react-icons/fi";

import { Grid, Image, Section, Text, Wrapper, Reveal, Roll } from "@/components";
import { TosHero } from "@/assets/TOS";

import { SectionLabel } from "../Shared";
import styles from "./Hero.module.css";

function Hero() {
    const lenis = useLenis();

    const scrollDown = () => {
        const target = document.getElementById("terms");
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
                            <SectionLabel>Legal</SectionLabel>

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
                            <h1 className={styles.title}>Terms of Service</h1>
                        </Reveal>

                        <Reveal variant="fade" delay={200}>
                            <Text variant="body" color="muted" className={styles.subtitle}>
                                These Terms of Service outline the rules, responsibilities, and guidelines for using
                                SIT website, services, and digital products. By using our services, you agree to these terms.
                            </Text>
                        </Reveal>
                    </Grid.VStack>

                    <Reveal variant="slide" delay={300}>
                        <Image
                            src={TosHero}
                            alt="Gradient document icon"
                            loading="eager"
                            fetchPriority="high"
                            wrapperClassName={styles.graphic}
                            className={styles.graphicImage} />
                    </Reveal>
                </Grid.VStack>
            </Wrapper.Body>
        </Section>
    );
}

export default Hero;