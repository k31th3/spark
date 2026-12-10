import type { MouseEvent } from "react";
import { motion } from "motion/react";
import type { HTMLMotionProps } from "motion/react";
import { useInRouterContext, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

import type { ButtonProps } from "./Button.types";
import { getButtonClassName } from "./Button.helpers";
import { Roll } from "../Roll";

/* =========================================================
   ARROW
========================================================= */

const ARROW = {
    right: { char: "→", move: "group-hover:translate-x-1" },
    up: { char: "↑", move: "group-hover:-translate-y-1" },
    down: { char: "↓", move: "group-hover:translate-y-1" },
} as const;

/* =========================================================
   INTERNAL LINKS
========================================================= */

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

function RouterAnchor({
    href,
    onClick,
    target,
    download,
    children,
    ...rest
}: HTMLMotionProps<"a"> & { href: string }) {
    const navigate = useNavigate();

    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);

        if (
            e.defaultPrevented ||
            e.button !== 0 ||
            e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
            (target && target !== "_self") ||
            download !== undefined
        ) return;

        e.preventDefault();
        navigate(href);
    };

    return (
        <motion.a href={href} target={target} download={download} onClick={handleClick} {...rest}>
            {children}
        </motion.a>
    );
}

/* =========================================================
   BUTTON
========================================================= */

export default function Button({
    variant = "primary",
    size = "md",
    roll = false,
    arrow = false,
    glow = false,
    block = false,
    className,
    children,
    icon,
    ...props
}: ButtonProps) {
    const inRouter = useInRouterContext();

    const classes = cn(
        getButtonClassName(variant, size, className),
        "group",
        block && "w-full justify-between",
        glow && "shadow-glow"
    );

    const arrowKey = arrow === true ? "right" : arrow || null;

    const content = (
        <>
            {roll ? <Roll>{children}</Roll> : children}

            {icon && (
                <span aria-hidden="true" className="inline-flex shrink-0">
                    {icon}
                </span>
            )}

            {arrowKey && (
                <span
                    aria-hidden="true"
                    className={cn(
                        "inline-block transition-transform duration-200 motion-reduce:transition-none",
                        ARROW[arrowKey].move
                    )}
                >
                    {ARROW[arrowKey].char}
                </span>
            )}
        </>
    );

    const shared = {
        className: classes,
        whileHover: { scale: 1.03 },
        whileTap: { scale: 1.02 },
        transition: {
            type: "spring" as const,
            stiffness: 400,
            damping: 15,
        },
        ...(roll ? { "data-roll": "" } : {}),
    };

    if (props.href !== undefined) {
        const anchorProps = props as unknown as HTMLMotionProps<"a"> & { href: string };

        if (inRouter && isInternal(anchorProps.href)) {
            return (
                <RouterAnchor {...shared} {...anchorProps}>
                    {content}
                </RouterAnchor>
            );
        }

        return (
            <motion.a {...shared} {...anchorProps}>
                {content}
            </motion.a>
        );
    }

    const buttonProps = props as unknown as HTMLMotionProps<"button">;

    return (
        <motion.button type="button" {...shared} {...buttonProps}>
            {content}
        </motion.button>
    );
}