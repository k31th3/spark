import type { ReactNode } from "react";
import { LuCalendar } from "react-icons/lu";

import { Grid, Reveal, Section, Text, Wrapper } from "@/components";

import { Contents, LAST_UPDATED } from "../Contents";
import styles from "./Policy.module.css";

const EMAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

function linkEmails(text: string): ReactNode[] {
    return text.split(EMAIL).map((part, index) =>
        index % 2 === 1
            ? <a key={index} href={`mailto:${part}`} className={styles.link}>{part}</a>
            : part
    );
}

function Policy() {
    return (
        <Section id="policy" spacing="none" className={styles.section}>
            <Wrapper.Body className={styles.container}>
                <div className={styles.content}>
                    <Grid.VStack gap={8}>

                        <Reveal variant="fade">
                            <p className={styles.updated}>
                                <LuCalendar size={20} aria-hidden="true" />
                                Last updated: {LAST_UPDATED}
                            </p>
                        </Reveal>

                        {Contents.map(({ title, text }, index) => (
                            <Reveal key={title} variant="slide" delay={Math.min(index, 3) * 80}>
                                <section>
                                    <Grid.VStack gap={3}>
                                        <h2 className={styles.title}>{index + 1}. {title}</h2>
                                        <Text variant="body" color="muted">{linkEmails(text)}</Text>
                                    </Grid.VStack>
                                </section>
                            </Reveal>
                        ))}
                    </Grid.VStack>
                </div>
            </Wrapper.Body>
        </Section>
    );
}

export default Policy;