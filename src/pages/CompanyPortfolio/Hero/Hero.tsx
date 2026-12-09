import { useLenis } from "lenis/react";
import { FiArrowDown } from "react-icons/fi";

import { Button, Grid, Section, Text, Wrapper, Reveal, Roll } from "@/components";

import { SectionLabel } from "../Shared";
import styles from "./Hero.module.css";

interface Props {
    tabs: readonly string[];
    active: string;
    onChange: (tab: string) => void;
}

function Hero({ tabs, active, onChange }: Props) {
    const lenis = useLenis();

    const scrollDown = () => {
        const target = document.getElementById("work");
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
                            <SectionLabel>Company Portfolio</SectionLabel>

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
                            <h1 className={styles.title}>Company Portfolio</h1>
                        </Reveal>

                        <Reveal variant="fade" delay={200}>
                            <Text variant="bodySmall" color="muted" className={styles.subtitle}>
                                Real challenges, Smart solutions,<br />Measurable results.
                            </Text>
                        </Reveal>
                    </Grid.VStack>

                    {/* Categories */}
                    <Grid.HStack gap={3} justify="center" className={styles.chips}>
                        {tabs.map((tab, index) => (
                            <Reveal key={tab} variant="slide" delay={300 + index * 60}>
                                <Button
                                    variant={tab === active ? "dark" : "outline"}
                                    size="nav"
                                    aria-pressed={tab === active}
                                    className={tab === active ? undefined : "bg-white"}
                                    onClick={() => onChange(tab)}>
                                    {tab}
                                </Button>
                            </Reveal>
                        ))}
                    </Grid.HStack>
                </Grid.VStack>
            </Wrapper.Body>
        </Section>
    );
}

export default Hero;