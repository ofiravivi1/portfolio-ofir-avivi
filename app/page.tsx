import type { IconType } from "react-icons";
import {
  FaCode,
  FaDatabase,
  FaEnvelope,
  FaGithub,
  FaHtml5,
  FaJs,
  FaLinkedin,
  FaLinux,
  FaNodeJs,
  FaPython,
  FaReact,
  FaSitemap,
} from "react-icons/fa";
import { SiC, SiCplusplus } from "react-icons/si";
import ChatLauncher from "./chat-launcher";
import { ChatProvider } from "./chat-provider";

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

const projects: {
  title: string;
  description: string;
  tech: string[];
  repo: string;
}[] = [
  {
    title: "Smart Parking System",
    description:
      "My final-year Computer Science project, still in progress: a full-stack web app for finding, reserving and managing parking spots in real time.",
    tech: ["Full-stack", "Web app", "Final project"],
    repo: "https://github.com/Smart-Parking-CS-Project/smart-parking-system",
  },
  {
    title: "Cost Manager",
    description:
      "A personal frontend project, still in progress: a simple app for tracking everyday expenses by category and seeing where the money goes.",
    tech: ["React", "JavaScript", "Frontend"],
    repo: "https://github.com/ofiravivi1/cost-manager-project",
  },
  {
    title: "TCP Chat App",
    description:
      "A chat server for up to five users with private messages, a terminal client and a NiceGUI web interface, plus Wireshark captures analyzing the HTTP and TCP traffic.",
    tech: ["Python", "TCP sockets", "NiceGUI", "Wireshark"],
    repo: "https://github.com/ofiravivi1/client-server-project-",
  },
  {
    title: "Fashion MNIST Classifier",
    description:
      "A neural network built from scratch with NumPy only, with hand-written forward and backpropagation, tuned with grid search and 5-fold cross-validation. Reaches about 76% accuracy on the test set.",
    tech: ["Python", "NumPy", "Jupyter"],
    repo: "https://github.com/ofiravivi1/Machine_Learning_Project",
  },
];

const contacts: { label: string; href: string; icon: IconType }[] = [
  {
    label: "ofiravivi1@gmail.com",
    href: "mailto:ofiravivi1@gmail.com",
    icon: FaEnvelope,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ofir-avivi-843171280/",
    icon: FaLinkedin,
  },
  { label: "GitHub", href: "https://github.com/ofiravivi1", icon: FaGithub },
];

export default function Home() {
  return (
    <ChatProvider>
      <main className="flex flex-1 flex-col bg-white font-sans dark:bg-black">
        <section
          id="home"
          className="flex min-h-[55svh] pt-16 flex-col items-center justify-center gap-4 px-6 text-center"
        >
          <h1 className="text-5xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Ofir Avivi
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400">
            Computer Science Student
          </p>
        </section>

        <section id="about" className="mx-auto w-full max-w-2xl px-6 pb-24">
          <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            About Me
          </h2>
          <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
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

        <section id="skills" className="mx-auto w-full max-w-2xl px-6 pb-24">
          <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Skills
          </h2>
          <ul className="mt-12 grid grid-cols-4 gap-x-8 gap-y-12 sm:grid-cols-6">
            {skills.map(({ name, icon: Icon }) => (
              <li
                key={name}
                tabIndex={0}
                className="group relative flex justify-center text-zinc-800 outline-none dark:text-zinc-100"
              >
                <Icon
                  size={48}
                  aria-hidden="true"
                  className="transition-transform group-hover:scale-110 group-focus:scale-110"
                />
                <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100 dark:bg-zinc-100 dark:text-zinc-900">
                  {name}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="projects" className="mx-auto w-full max-w-2xl px-6 pb-24">
          <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Projects
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {projects.map((project) => (
              <li
                key={project.title}
                className="flex flex-col rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
              >
                <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {project.title}
                  </a>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {project.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex gap-4 text-sm font-medium">
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} on GitHub`}
                    className="flex items-center gap-1.5 text-zinc-700 hover:text-black dark:text-zinc-300 dark:hover:text-white"
                  >
                    <FaGithub aria-hidden="true" /> Code
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="mx-auto w-full max-w-2xl px-6 pb-32">
          <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Contact
          </h2>
          <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            I am looking for a student position in automation or backend
            development. Feel free to reach out by email or on LinkedIn.
          </p>
          <ul className="mt-8 flex flex-col gap-4 sm:flex-row sm:gap-8">
            {contacts.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  {...(href.startsWith("http") && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  className="flex items-center gap-2 font-medium text-zinc-700 transition-colors hover:text-black dark:text-zinc-300 dark:hover:text-white"
                >
                  <Icon aria-hidden="true" size={20} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <ChatLauncher />
    </ChatProvider>
  );
}
