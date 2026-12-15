import { useState } from "react";

import { Grid, Image, Section, Text, Wrapper, Reveal } from "@/components";
import { cn } from "@/lib/utils";

import { SectionLabel } from "../Shared";
import { Steps } from "./OurHardwareProcess.data";
import styles from "./OurHardwareProcess.module.css";

function OurHardwareProcess() {
    const [active, setActive] = useState(0);

    return (
        <Section spacing="none" className={styles.section}>
            <Wrapper.Body className={styles.container}>
                <Grid cols={{ base: 1, md: 12 }} gap={{ base: 10, md: 12 }}>

                    <Grid.Item span={{ base: 1, md: 5 }} order={{ md: 2 }}>
                        <Grid.VStack gap={5} className={styles.header}>
                            <Reveal variant="fade">
                                <SectionLabel>Process</SectionLabel>
                            </Reveal>

                            <Reveal variant="slide" delay={100}>
                                <h2 className={styles.title}>
                                    Our Hardware<br />Service Process
                                </h2>
                            </Reveal>
                        </Grid.VStack>

                        <Grid.VStack gap={2}>
                            {Steps.map(({ title, info }, index) => (
                                <Reveal key={title} variant="slide" delay={150 + index * 100}>
                                    <button
                                        type="button"
                                        aria-current={index === active ? "step" : undefined}
                                        onClick={() => setActive(index)}
                                        className={cn(styles.step, index === active && styles.active)}>
                                        <span className={styles.number}>{index + 1}</span>
                                        <span className={styles.stepText}>
                                            <span className={styles.stepTitle}>{title}</span>
                                            <Text variant="bodySmall" color="muted">{info}</Text>
                                        </span>
                                    </button>
                                </Reveal>
                            ))}
                        </Grid.VStack>
                    </Grid.Item>

                    <Grid.Item span={{ base: 1, md: 7 }} order={{ md: 1 }}>
                        <Reveal variant="slide" delay={200} className="h-full">
                            <div className={styles.photo}>
                                {Steps.map(({ title, image }, index) => (
                                    <Image
                                        key={title}
                                        src={image}
                                        alt={index === active ? title : ""}
                                        wrapperClassName={cn(styles.layer, index === active && styles.layerActive)}
                                        className={styles.layerImage} />
                                ))}
                            </div>
                        </Reveal>
                    </Grid.Item>

                </Grid>
            </Wrapper.Body>
        </Section>
    );
}

export default OurHardwareProcess;