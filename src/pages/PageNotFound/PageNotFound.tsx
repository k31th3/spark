"use client";

import { Wrapper, Grid, Section, Text, Button, Image, Reveal } from "@/components";
import { Error404Graphic } from "@/assets/Error";
import styles from "./PageNotFound.module.css";

function PageNotFound() {
    return (
        <Wrapper title="Page Not Found" path="">

            <Section spacing="none" className={styles.section}>
                <Wrapper.Body className={styles.container}>
                    <Grid.VStack gap={10} align="center" className={styles.stack}>

                        <Reveal variant="zoom" className={styles.graphic}>
                            <Image
                                src={Error404Graphic}
                                alt=""
                                aria-hidden="true"
                                loading="eager"
                                fetchPriority="high"
                                wrapperClassName="w-full"
                                className={styles.graphicImage} />
                        </Reveal>

                        <Grid.VStack gap={3} align="center" className={styles.copy}>
                            <Reveal variant="slide" delay={100}>
                                <h1 className={styles.title}>
                                    <span className="sr-only">404. </span>
                                    Well, this is awkward
                                </h1>
                            </Reveal>

                            <Reveal variant="fade" delay={200}>
                                <Text variant="bodySmall" color="muted" className={styles.subtitle}>
                                    We couldn’t find that page. SIT tight, let’s get you back on track.
                                </Text>
                            </Reveal>
                        </Grid.VStack>

                        <Reveal variant="fade" delay={300}>
                            <Button href="/" variant="dark" size="md" glow roll arrow className="gap-2">
                                Return to Home
                            </Button>
                        </Reveal>

                    </Grid.VStack>
                </Wrapper.Body>
            </Section>

        </Wrapper>
    );
}

export default PageNotFound;