import type { IconType } from "react-icons";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  FaCode,
  FaDatabase,
  FaGithub,
  FaHtml5,
  FaJs,
  FaLinux,
  FaNodeJs,
  FaPython,
  FaReact,
  FaSitemap,
} from "react-icons/fa";
import { SiC, SiCplusplus } from "react-icons/si";
import { projects } from "@/lib/projects";
import ChatLauncher from "./chat-launcher";
import { ChatProvider } from "./chat-provider";
import CopyAddress from "./copy-address";

/** The public address of the site's MCP server (app/api/mcp). */
const MCP_ADDRESS = "https://portfolio-ofir-avivi.vercel.app/api/mcp";

const skills: { name: string; icon: IconType }[] = [
  { name: "HTML", icon: FaHtml5 },
  { name: "JavaScript", icon: FaJs },
  { name: "React", icon: FaReact },
  { name: "Node.js", icon: FaNodeJs },
  { name: "Python", icon: FaPython },
  { name: "C", icon: SiC },
  { name: "C++", icon: SiCplusplus },
  { name: "SQL", icon: FaDatabase },
  { name: "Linux", icon: FaLinux },
  { name: "GitHub", icon: FaGithub },
  { name: "VS Code", icon: FaCode },
  { name: "Networking", icon: FaSitemap },
];

const contacts: { label: string; href: string; primary?: boolean }[] = [
  {
    label: "ofiravivi1@gmail.com",
    href: "mailto:ofiravivi1@gmail.com",
    primary: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ofir-avivi-843171280/",
  },
  { label: "GitHub", href: "https://github.com/ofiravivi1" },
];

/** A small four-petal flower between two thin lines. */
function Ornament({
  lineClass = "w-12 bg-frame",
  className = "",
}: {
  lineClass?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3.5 text-ornament ${className}`}
    >
      <span className={`h-px ${lineClass}`} />
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <path d="M12 3c2 4 2 6 0 9-2-3-2-5 0-9zM12 21c-2-4-2-6 0-9 2 3 2 5 0 9zM3 12c4-2 6-2 9 0-3 2-5 2-9 0zM21 12c-4 2-6 2-9 0 3-2 5-2 9 0z" />
      </svg>
      <span className={`h-px ${lineClass}`} />
    </div>
  );
}

function SectionHeading({
  id,
  children,
  accent = "[&_em]:text-accent",
  lineClass,
}: {
  id: string;
  children: ReactNode;
  accent?: string;
  lineClass?: string;
}) {
  return (
    <div>
      <h2
        id={id}
        className={`text-center font-serif text-5xl leading-[1.05] font-medium sm:text-[64px] ${accent}`}
      >
        {children}
      </h2>
      <Ornament className="mt-4" lineClass={lineClass} />
    </div>
  );
}

export default function Home() {
  return (
    <ChatProvider>
      <main className="flex flex-1 flex-col">
        <section
          id="home"
          className="mx-auto flex w-full max-w-[1120px] scroll-mt-28 flex-wrap items-center justify-between gap-x-16 gap-y-14 px-6 pt-16 pb-24 sm:scroll-mt-24 sm:px-8 sm:pt-22 sm:pb-28"
        >
          <div className="min-w-0 flex-[999_1_520px]">
            <p className="rise text-sm tracking-[0.2em] text-accent uppercase">
              <span>Computer Science Student</span> · <span>Ness Ziona</span>
            </p>
            <h1 className="mt-6 -ms-[0.1em] font-serif text-5xl leading-[1.05] font-medium tracking-tight sm:text-[80px]">
              {/* The padding keeps the writing animation from clipping the
                  letters; the negative margins take it back out of the gap,
                  so the two words are one space apart. */}
              <em className="write -me-[0.14em] inline-block py-[0.06em] ps-[0.1em] pe-[0.14em]">
                Ofir
              </em>{" "}
              <span className="write -ms-[0.1em] inline-block px-[0.1em] py-[0.06em] text-accent [animation-delay:1.1s]">
                Avivi
              </span>
            </h1>
            <p className="rise mt-7 max-w-[500px] text-lg leading-[1.7] font-light text-body [animation-delay:1.7s] sm:text-[19px]">
              I turn ideas into websites and apps that feel smooth, intuitive
              and genuinely fun to use, with a growing curiosity for what
              happens behind the scenes.
            </p>
            <div className="rise mt-10 flex flex-wrap gap-4 text-sm tracking-[0.1em] uppercase [animation-delay:1.9s]">
              <a
                href="#projects"
                className="rounded-full bg-ink px-7 py-4 text-page transition-opacity hover:opacity-85"
              >
                View my work
              </a>
              <a
                href="#contact"
                className="rounded-full border border-ink px-7 py-[15px] transition-colors hover:border-accent hover:text-accent"
              >
                Get in touch
              </a>
            </div>
          </div>
          <div className="rise relative mx-auto shrink-0 [animation-delay:0.2s] lg:mr-20 lg:ml-0">
            <div
              aria-hidden="true"
              className="absolute -top-3 right-3 bottom-3 -left-3 rounded-t-[200px] rounded-b-xl border border-frame"
            />
            <Image
              src="/ofir-portrait.webp"
              alt="Ofir Avivi"
              width={220}
              height={280}
              priority
              className="relative h-[280px] w-[220px] rounded-t-[200px] rounded-b-xl object-cover object-top"
            />
          </div>
        </section>

        <Ornament lineClass="w-[120px] bg-line" />

        <section
          id="about"
          aria-labelledby="about-heading"
          className="mx-auto w-full max-w-[820px] scroll-mt-28 px-6 pt-20 pb-24 text-center sm:scroll-mt-24 sm:px-8"
        >
          <SectionHeading id="about-heading">
            About <em>me</em>
          </SectionHeading>
          <p className="mt-9 text-lg leading-[1.85] font-light text-body">
            I am a third-year Computer Science student at HIT who loves building
            for the web. I enjoy turning ideas into websites and apps that feel
            smooth, intuitive and genuinely fun to use. My studies gave me a
            solid foundation in operating systems, networking and databases, and
            I have worked with Python, SQL, C and C++. I am also curious about
            what happens behind the scenes, from cloud infrastructure to keeping
            systems running reliably. Right now I am working on my first
            personal projects, and this website is one of them.
          </p>
        </section>

        <section
          id="skills"
          aria-labelledby="skills-heading"
          className="w-full scroll-mt-28 bg-band px-6 pt-22 pb-24 sm:scroll-mt-24 sm:px-8"
        >
          <SectionHeading id="skills-heading">
            Skills &amp; <em>tools</em>
          </SectionHeading>
          <ul className="mx-auto mt-16 flex max-w-[760px] flex-wrap justify-center gap-x-10 gap-y-14 sm:gap-x-[52px]">
            {skills.map(({ name, icon: Icon }) => (
              <li key={name}>
                <span
                  tabIndex={0}
                  className="group relative flex rounded-md text-ink transition-colors duration-200 outline-none hover:text-accent focus:text-accent focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-11 transition-transform duration-200 group-hover:scale-110 group-focus:scale-110"
                  />
                  <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-ink px-2.5 py-1 text-xs font-medium tracking-wide whitespace-nowrap text-page opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100">
                    {name}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="mx-auto w-full max-w-[1120px] scroll-mt-28 px-6 pt-26 pb-28 sm:scroll-mt-24 sm:px-8"
        >
          <SectionHeading id="projects-heading">Projects</SectionHeading>
          <ul className="mt-14 grid gap-7 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.title} className="flex">
                <article className="card-glow group flex w-full flex-col gap-3.5 rounded-2xl border border-card-line bg-card p-8 transition duration-300 hover:-translate-y-1.5 hover:border-card-hover motion-reduce:hover:translate-y-0 sm:p-10">
                  {project.inProgress && (
                    <span className="self-start rounded-full bg-badge px-3 py-1 text-xs tracking-[0.08em] whitespace-nowrap text-badge-text uppercase">
                      In development
                    </span>
                  )}
                  <h3 className="font-serif text-[30px] leading-[1.15] font-semibold">
                    {project.title}
                  </h3>
                  <p className="leading-[1.75] font-light text-body">
                    {project.description}
                  </p>
                  <ul
                    aria-label="Technologies"
                    className="mt-1 flex flex-wrap gap-2"
                  >
                    {project.tech.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-pill-line bg-pill px-3 py-1 text-[13px] text-pill-text"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap gap-x-8">
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} on GitHub`}
                      className="underline-grow pt-3 pb-1 text-sm tracking-[0.1em] uppercase outline-none hover:text-accent focus-visible:text-accent"
                    >
                      View on GitHub
                      <span
                        aria-hidden="true"
                        className="ms-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </a>
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Link to the ${project.title} demo`}
                        className="underline-grow pt-3 pb-1 text-sm tracking-[0.1em] uppercase outline-none hover:text-accent focus-visible:text-accent"
                      >
                        Link
                        <span
                          aria-hidden="true"
                          className="ms-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </a>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="ask-your-ai"
          aria-labelledby="ask-your-ai-heading"
          className="w-full scroll-mt-28 bg-band px-6 pt-22 pb-24 text-center sm:scroll-mt-24 sm:px-8"
        >
          <SectionHeading id="ask-your-ai-heading">
            Ask your <em>AI</em>
          </SectionHeading>
          <div className="mx-auto max-w-[720px]">
            <p className="mt-9 mb-9 text-lg leading-[1.7] font-light text-body">
              I built an MCP server for this site, so AI assistants like Claude
              can get information straight from it. Connect yours with this
              address:
            </p>
            <CopyAddress address={MCP_ADDRESS} />
            <p className="mt-8 leading-[1.75] font-light text-body">
              In Claude, open{" "}
              <a
                href="https://claude.ai/settings/connectors"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connectors (opens in a new tab)"
                className="text-accent underline underline-offset-4 outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent"
              >
                Connectors
              </a>
              , add a custom connector and paste the address. Then ask away, for
              example: “What has Ofir built?”
            </p>
          </div>
        </section>

        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="w-full scroll-mt-28 border-t border-transparent bg-contact text-contact-text sm:scroll-mt-24 dark:border-card-line"
        >
          <div className="mx-auto max-w-[820px] px-6 pt-26 pb-28 text-center sm:px-8">
            <SectionHeading
              id="contact-heading"
              accent="[&_em]:text-contact-accent"
              lineClass="w-12 bg-contact-line"
            >
              Contact <em>me</em>
            </SectionHeading>
            <p className="mt-7 text-lg leading-[1.7] font-light text-contact-body">
              I am looking for a student position in automation or backend
              development.
              <br />
              Feel free to reach out by email or on LinkedIn!
            </p>
            <ul className="mt-11 flex flex-wrap justify-center gap-3.5">
              {contacts.map(({ label, href, primary }) => {
                const external = href.startsWith("http");
                return (
                  <li key={href}>
                    <a
                      href={href}
                      {...(external && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                        "aria-label": `${label} (opens in a new tab)`,
                      })}
                      className={`inline-flex rounded-full px-7 py-[15px] text-[15px] outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-contact-accent ${
                        primary
                          ? "bg-contact-button text-contact-button-text"
                          : "border border-contact-text text-contact-text"
                      }`}
                    >
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>
      <ChatLauncher />
    </ChatProvider>
  );
}
