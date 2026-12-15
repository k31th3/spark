import {
    HardwareProcess1,
    HardwareProcess2,
    HardwareProcess3,
    HardwareProcess4
} from "@/assets/Hardware";

export interface ProcessStep {
    title: string;
    info: string;
    image: string;
}

export const Steps: ProcessStep[] = [
    {
        title: "Initial Assessment",
        image: HardwareProcess1,
        info: "We assess your hardware, equipment, and on-site requirements."
    },
    {
        title: "On-Site Deployment",
        image: HardwareProcess2,
        info: "Our hardware specialist visits your company to perform the necessary setup and services."
    },
    {
        title: "Setup & Maintenance",
        image: HardwareProcess3,
        info: "We install, configure, clean, and troubleshoot your hardware."
    },
    {
        title: "Testing & Turnover",
        image: HardwareProcess4,
        info: "We test all equipment, verify functionality, and ensure everything is ready to use."
    }
];