import type { ReactNode } from "react";
import { Text } from "@/components";

export function SectionLabel({ children }: { children: ReactNode }) {
    return (
        <Text as="span" variant="label" color="muted">
            ({children})
        </Text>
    );
}