"use client";

import { Wrapper, StructuredData, HomeHero, Projects } from "@/components";
import type { Project } from "@/components";
import { aboutUsSchema } from "@/config";

import HomeAbout from "@/components/HomeAbout/HomeAbout";
import HomeServices from "@/components/HomeServices/HomeServices";
import type { HomeServiceItem } from "@/components/HomeServices/HomeServices.types";

import HomeWhyUs from "@/components/HomeWhyUs/HomeWhyUs";
import type { HomeWhyUsItem } from "@/components/HomeWhyUs/HomeWhyUs.types";
import {
	HUMAN_TIMING,
	TEXT_BEFORE_GOOGLE_TIMING,
	MORE_THAN_MAINTENANCE_TIMING,
	KEEP_IT_SIMPLE_TIMING,
} from "@/components/HomeWhyUs/whyUs.timings";

import HomeFAQ from "@/components/HomeFaq/HomeFaq";
import type { HomeFAQItem } from "@/components/HomeFaq/HomeFaq.types";

import {
	SitAnimation, Cahel, Logo, WebDevelopment, ItServices, Hardware, Cloud, SystemIntegration,
	SupportMaintenance, Ubas, QSystem, AboutVideo, TextBeforeGoogle, Human, WeKeepItSimple,
	MoreThanMaintenance, FaqImg, TextBeforeGoogleAudio,
	MoreThanMaintenanceAudio, WeKeepItSimpleAudio,
	HumanAudio,
} from "@/assets";



/* =========================================================
   PLACEHOLDER LINK (NO WORK PAGES EXIST YET)
========================================================= */

const WORK_PAGE = "/404";

/* =========================================================
   HERO CONTENT
========================================================= */

const HERO = {
	eyebrow: "Web & App Development Studio",
	headline: "Spark Info-Tech",
	subtitle:
		"Whether you need a modern web presence, a mobile app, or a scalable digital product, we've got you covered. Simple, effective, and built to grow with you.",
	ctaLabel: "Let's Get Started",
	ctaHref: "/contact-us",
	scrollTargetId: "work",
	wordmarkImage: Logo,
	video: { src: SitAnimation },
};

/* =========================================================
   WORK CONTENT
========================================================= */

const PROJECTS: Project[] = [
	{
		id: "work-1",
		title: "Cahel",
		category: "Accounting",
		year: "2024",
		image: Cahel,
		href: "/contact-us",
		description:
			"Simplify financial operations with an integrated system that manages accounting records, tracks investor contributions, monitors returns, and generates financial reports, all in one centralized platform.",
	},
	{
		id: "work-3",
		title: "Ubas",
		category: "HR and Payroll",
		year: "2026",
		image: Ubas,
		href: "/contact-us",
		description:
			"Smarter employee management, easier attendance tracking, and hassle-free leave and overtime requests.",
	},
	{
		id: "work-4",
		title: "QSystem",
		category: "Customer Queue",
		year: "2022",
		image: QSystem,
		href: "/contact-us",
		description:
			"Enhance customer flow through organized queue management, real-time monitoring, and efficient service processing for a smoother overall experience.",
	},
];

/* =========================================================
   ABOUT CONTENT
========================================================= */

const ABOUT = {
	eyebrow: "About Us",
	label: "Spark Info-Tech Enterprise",
	paragraphs: [
		[
			"We combine clean engineering, thoughtful design, and a deep understanding of modern web technology to help your business stand out.",
		],
		[
			'Every IT company says they "provide solutions." We\'d rather start things.',
		],
		[
			"Because that's what a spark is.",
			"Not a fire.",
			"The beginning of one.",
			"A tiny moment that starts something bigger.",
			"A business.",
			"A crazy idea.",
			"A conversation.",
			"Confidence.",
			"Friendships.",
			"Possibilities.",
		],
	],
	video: { src: AboutVideo, label: "Play the Spark Info-Tech video" },
};

/* =========================================================
   SERVICES CONTENT
========================================================= */

const SERVICES: { items: HomeServiceItem[] } = {
	items: [
		{
			id: "web-development",
			title: "Web Development",
			image: WebDevelopment,
			description:
				"Fast, modern websites and web apps built around how your business actually works.",
			href: "/web-development",
			tags: ["Websites", "Web apps", "E-commerce"],
		},
		{
			id: "it-services",
			title: "IT Services",
			image: ItServices,
			description:
				"Dependable IT for your team, from setup to security, so technology stays out of the way.",
			href: "/it-services",
			tags: ["Infrastructure", "Networking", "Security"],
		},
		{
			id: "hardware",
			title: "Hardware",
			image: Hardware,
			description:
				"Reliable equipment, set up and supported, so your team spends less time on broken devices.",
			href: "/404", 
			tags: ["Devices", "Networking", "Setup"],
		},
		{
			id: "cloud-solutions",
			title: "Cloud Solutions",
			image: Cloud,
			description:
				"Move to the cloud with a plan that keeps your data safe, your systems available and your costs in check.",
			href: "/cloud-solutions",
			tags: ["Migration", "Hosting", "Backup"],
		},
		{
			id: "system-integration",
			title: "System Integration",
			image: SystemIntegration,
			description:
				"Connect the tools you already use so data flows between them and your team stops re-entering it.",
			href: "/system-integration",
			tags: ["APIs", "Automation", "Data sync"],
		},
		{
			id: "support-maintenance",
			title: "Support & Maintenance",
			image: SupportMaintenance,
			description:
				"Ongoing monitoring, updates and quick fixes, so small issues never become downtime.",
			href: "/support-and-maintenance",
			tags: ["Monitoring", "Updates", "Helpdesk"],
		},
	],
};

/* =========================================================
   WHY US CONTENT
========================================================= */

const WHY_US: { items: HomeWhyUsItem[] } = {
	items: [
		{
			id: "speak-human",
			title: "We Speak Human.",
			image: Human,
			audio: HumanAudio,
			timing: HUMAN_TIMING,
			lines: [
				{ text: "Technology should feel like talking to your smartest friend…\n…not reading an instruction manual.", tone: "strong" },
				"If you don't know what RAM, DNS, VLAN, or RAID means...",
				"Good.",
				"That's what we're here for.",
				"We'll explain Wi-Fi in a way that actually makes sense.",
				'We\'ll answer your "stupid questions" because we don\'t believe they exist.',
				"We'll sketch ideas on tissue paper if that's what makes it click.",
				"Because understanding technology shouldn't require learning another language. Around here...",
				{ text: "We don't speak IT.\nWe speak people.", tone: "strong" },
			],
		},
		{
			id: "text-before-google",
			title: "We're Who You'll Text Before You Google.",
			image: TextBeforeGoogle,
			audio: TextBeforeGoogleAudio,
			timing: TEXT_BEFORE_GOOGLE_TIMING,
			lines: [
				{ text: "The people who get excited about your next move…\nand remind you to back up your files because... let's be honest...\nyou probably forgot.", tone: "strong" },
				"We're not here to make technology less scary.",
				"We're here to make it feel easy.",
				"Maybe even a little fun.",
			],
		},
		{
			id: "more-than-maintenance",
			title: "More Than Maintenance",
			image: MoreThanMaintenance,
			audio: MoreThanMaintenanceAudio,
			timing: MORE_THAN_MAINTENANCE_TIMING,
			lines: [
				"We weren't built to be a silent supplier.",
				"You deserve more than hearing from us only when something breaks.",
				"We don't Deploy. We Set You Up.",
				"We don't do Maintenance. We Check In.",
				"We don't close tickets. We keep conversations going.",
				"Because you're more than a ticket number.\nAnd yes...",
				{ text: "We'll probably become friends.", tone: "accent" },
			],
		},
		{
			id: "keep-it-simple",
			title: "We Keep It Simple.",
			image: WeKeepItSimple,
			audio: WeKeepItSimpleAudio,
			timing: KEEP_IT_SIMPLE_TIMING,
			lines: [
				"Technology doesn't have to be complicated.",
				"People do a pretty good job of that already.",
				"Technology shouldn't make people feel stupid.",
				"It shouldn't require a translator.",
				"It shouldn't be intimidating.",
				"It shouldn't get in the way of what you're building.",
				"Life's already complicated.",
				{ text: "Technology should feel like a teammate.", tone: "strong" },
				"Not another problem.",
				"It should help you move faster.\nBuild better.",
				{ text: "Dream bigger.", tone: "accent" },
			],
		},
	],
};

	/* =========================================================
	FAQ CONTENT
	========================================================= */

	const FAQ_PAGE = "/frequently-asked-questions";

	const FAQS: HomeFAQItem[] = [
		{
			id: "services",
			question: "What services do you offer?",
			answer:
				"We offer web development, mobile app development, branding, and UI/UX design services tailored to your business needs.",
		},
		{
			id: "timeline",
			question: "How long does a typical project take?",
			answer:
				"Timelines vary by scope, but most projects range from 4 to 12 weeks from kickoff to launch.",
		},
		{
			id: "support",
			question: "Do you offer ongoing support after launch?",
			answer:
				"Yes, we offer maintenance and support packages to keep your product running smoothly after launch.",
		},
		{
			id: "cost",
			question: "How much does a project cost?",
			answer:
				"It depends on scope and complexity. After a short discovery call we send a clear, itemized quote with no hidden fees.",
		},
		{
			id: "ownership",
			question: "Do I own the code and designs?",
			answer:
				"Yes. Once the project is paid for, all source code, designs and assets are fully yours.",
		},
		{
			id: "hardware",
			question: "Can you work on hardware projects too?",
			answer:
				"Yes. We handle software and hardware projects, including system integration and device-connected apps.",
		},
	];

function Home()
	{
	  	return (
		    <>
                <Wrapper title="Spark Info-Tech Enterprise" path="">

                    {/* ===== HERO (FULL WIDTH, OUTSIDE THE BODY CONTAINER) ===== */}

                    <HomeHero {...HERO} />

                    {/* ===== WORK (ANCHOR: #work) ===== */}

                    <Projects
                        id="work"
                        eyebrow="Work"
                        title="Selected work"
                        projects={PROJECTS}
                        viewAllHref="company-portfolio"
                    />

                    {/* ===== ABOUT (ANCHOR: #about) ===== */}

                    <HomeAbout id="about" {...ABOUT} />

                    {/* ===== SERVICES (ANCHOR: #services) ===== */}

                    <HomeServices
                        id="services"
                        title="Hardware, software, security and applications: everything your business runs on."
                        {...SERVICES}
                    />

                    {/* ===== WHY US (ANCHOR: #why-us) ===== */}

                    <HomeWhyUs id="why-us" {...WHY_US} />

                    {/* ===== FAQ (ANCHOR: #faq) ===== */}

                    <HomeFAQ
                        id="faq"
                        items={FAQS}
                        image={FaqImg}
                        ctaTitle="Still have questions?"
                        ctaLabel="See all FAQs"
                        ctaHref={FAQ_PAGE}
                    />

                    <StructuredData data={aboutUsSchema} />
                </Wrapper>
		    </>
	    );
	}

export default Home;