import { FiSmile } from "react-icons/fi";
import { Button } from "@/components";
import LinkButton from "./LinkButton";

interface Props {
    className?: string;
    primary?: "brand" | "dark";
}

function HelpButton({ className = "", primary = "brand" }: Props) {
    return (
        <div className={`flex flex-wrap gap-3 ${className}`}>
            <LinkButton
                to="/contact-us"
                variant={primary}
                size="hero"
                glow={primary === "dark"}
                roll
                arrow>
                Book A Call
            </LinkButton>

            <Button
                href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL}`}
                variant="outline"
                size="hero"
                roll
                className="bg-white"
                icon={<FiSmile />}>
                Talk to Our Team
            </Button>
        </div>
    );
}

export default HelpButton;