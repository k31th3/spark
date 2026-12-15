"use client";

import { Wrapper } from "@/components";
import { Hero, HardwareSolutions, OurHardwareProcess } from "./";

function Hardware() {
    return (
        <Wrapper title="Hardware" path="hardware">
            <Hero />
            <HardwareSolutions />
            <OurHardwareProcess />
        </Wrapper>
    );
}

export default Hardware;