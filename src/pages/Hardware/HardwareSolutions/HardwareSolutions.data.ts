import type { IconType } from "react-icons";
import { LuWrench, LuCpu, LuMonitor, LuActivity } from "react-icons/lu";

import { Assembly, Infrastructure, Peripherals, HardwareMaintenance } from "@/assets/Hardware";

export type ServiceTone = "photo" | "dark" | "slate" | "light";

export type ServiceMedia = "cover" | "top" | "center" | "corner" | "none";

export interface Service {
    id: string;
    number: string;
    title: string;
    description: string;
    tone: ServiceTone;
    media: ServiceMedia;

    span: 4 | 8;
    image?: string;

    icon?: IconType;

    tiles?: IconType[];

    textOnTop?: boolean;

    learnMore?: boolean;
}

export const Services: Service[] = [
    {
        id: "assembly",
        number: "01",
        title: "Computer Assembly",
        description: "Build and configure computer systems tailored to your needs.",
        tone: "photo",
        media: "cover",
        span: 8,
        image: Assembly,
        tiles: [LuWrench, LuCpu, LuMonitor],
        learnMore: true
    },
    {
        id: "diagnostics",
        number: "02",
        title: "Hardware Diagnostics",
        description: "We help identify potential issues before they become bigger problems.",
        tone: "slate",
        media: "none",
        span: 4,
        icon: LuActivity,
        learnMore: true
    },
    {
        id: "network",
        number: "03",
        title: "Network Infrastructure",
        description: "Set up networks, install cables, and organize connections.",
        tone: "light",
        media: "top",
        span: 4,
        image: Infrastructure
    },
    {
        id: "peripherals",
        number: "04",
        title: "Peripheral Management",
        description: "Install, configure, and maintain printers and devices.",
        tone: "dark",
        media: "corner",
        span: 4,
        image: Peripherals,
        textOnTop: true,
        learnMore: true
    },
    {
        id: "maintenance",
        number: "05",
        title: "Hardware Maintenance",
        description: "Keep devices clean, cool, and running efficiently.",
        tone: "light",
        media: "center",
        span: 4,
        image: HardwareMaintenance
    }
];