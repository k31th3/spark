import { Fragment } from "react";

import { Grid, Image, Reveal, Section, Text, Wrapper } from "@/components";
import { cn } from "@/lib/utils";

import { SectionLabel, LinkButton } from "../Shared";
import { Services } from "./HardwareSolutions.data";
import type { Service } from "./HardwareSolutions.data";
import styles from "./HardwareSolutions.module.css";

const TONE_CLASS = {
    photo: styles.photo,
    dark: styles.dark,
    slate: styles.slate,
    light: styles.light
} as const;

const MEDIA_CLASS = {
    cover: styles.mediaCover,
    top: styles.mediaTop,
    center: styles.mediaCenter,
    corner: styles.mediaCorner,
    none: ""
} as const;

function ServiceCard({ service }: { service: Service }) {
    const {
        number, title, description, tone, media, image, span,
        icon: CardIcon, tiles, textOnTop, learnMore
    } = service;

    const wide = span === 8;

    const text = (
        <div className={styles.text}>
            <h3 className={styles.name}>{title}</h3>
            <Text
                variant="bodySmall"
                color={tone === "light" ? "muted" : "white"}
                className={cn(styles.description, tone !== "light" && styles.descriptionOnDark)}>
                {description}
            </Text>
        </div>
    );

    const action = learnMore && (
        <div className={styles.action}>
            <LinkButton to="/contact-us" variant="light" size="md" roll className="px-7">
                Learn More
            </LinkButton>
        </div>
    );

    return (
        <article
            className={cn(
                styles.card,
                TONE_CLASS[tone],
                wide && styles.wide,
                textOnTop && styles.stack
            )}>

            {image && media !== "none" && (
                <Image
                    src={image}
                    alt=""
                    wrapperClassName={cn(styles.media, MEDIA_CLASS[media])}
                    className={styles.mediaImage} />
            )}

            {tiles && (
                <div className={styles.tiles} aria-hidden="true">
                    {tiles.map((TileIcon, index) => (
                        <Fragment key={index}>
                            {index > 0 && <span className={styles.tileLink} />}
                            <span className={styles.tile}><TileIcon /></span>
                        </Fragment>
                    ))}
                </div>
            )}

            <span className={styles.number}>({number})</span>

            {CardIcon && (
                <span className={styles.iconTile} aria-hidden="true">
                    <CardIcon />
                </span>
            )}

            {wide ? (
                <div className={styles.row}>
                    {text}
                    {action}
                </div>
            ) : (
                <>
                    {text}
                    {action}
                </>
            )}
        </article>
    );
}

function HardwareSolutions() {
    return (
        <Section id="hardware-solutions" spacing="none" className={styles.section}>
            <Wrapper.Body className={styles.container}>

                <Grid cols={{ base: 1, md: 12 }} gap={8} className={styles.header}>
                    <Grid.Item span={{ base: 1, md: 8 }}>
                        <Grid.VStack gap={5}>
                            <Reveal variant="fade">
                                <SectionLabel>Reliable Hardware</SectionLabel>
                            </Reveal>

                            <Reveal variant="slide" delay={100}>
                                <h2 className={styles.title}>
                                    Hardware Solutions<br />That Deliver.
                                </h2>
                            </Reveal>

                            <Reveal variant="slide" delay={200}>
                                <Text variant="body" color="muted" className={styles.lead}>
                                    From computer assembly to network infrastructure, we deliver
                                    dependable hardware solutions that keep your technology running
                                    at its best.
                                </Text>
                            </Reveal>
                        </Grid.VStack>
                    </Grid.Item>

                    <Grid.Item span={{ base: 1, md: 4 }} className={styles.actions}>
                        <Reveal variant="fade" delay={300}>
                            <LinkButton to="/contact-us" variant="dark" size="sm" glow roll>
                                Book a Call
                            </LinkButton>
                        </Reveal>
                    </Grid.Item>
                </Grid>

                <Grid cols={{ base: 1, md: 12 }} gap={4}>
                    {Services.map((service, index) => (
                        <Grid.Item
                            key={service.id}
                            span={{ base: 1, md: service.span }}>
                            <Reveal
                                variant="slide"
                                delay={(index % 3) * 100}
                                className="h-full">
                                <ServiceCard service={service} />
                            </Reveal>
                        </Grid.Item>
                    ))}
                </Grid>

            </Wrapper.Body>
        </Section>
    );
}

export default HardwareSolutions;