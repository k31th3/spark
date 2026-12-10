import { FiArrowRight } from "react-icons/fi";
import { BiMessageSquareDots } from "react-icons/bi";

import { Button, Icon } from "@/components";

function HelpButton() {
    return (
        <>
            <Button
                href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL}`}
                variant="gradient"
                size="sm"
                className="gap-1 justify-center">
                Book a Demo
                <Icon icon={FiArrowRight} size="sm" variant="light" />
            </Button>

            <Button
                href="/company-portfolio"
                variant="outline"
                size="sm"
                className="gap-1 justify-center bg-white">
                See Our Work
                <Icon icon={BiMessageSquareDots} size="sm" />
            </Button>
        </>
    );
}

export default HelpButton;