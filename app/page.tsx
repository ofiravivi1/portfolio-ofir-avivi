import type { IconType } from "react-icons";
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
import Chat from "./chat";
import ChatErrorBoundary from "./chat-error-boundary";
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

export default function Home() {
  return (
    <ChatProvider>
      <main className="flex flex-1 flex-col bg-white font-sans dark:bg-black">
        <section
          id="home"
          className="flex min-h-[80svh] flex-col items-center justify-center gap-4 px-6 text-center"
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

        <section id="chat" className="mx-auto w-full max-w-2xl px-6 pb-24">
          <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            Ask About Me
          </h2>
          <p className="mt-6 mb-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Questions about my studies, skills or projects? Ask the AI
            assistant. It answers from information I wrote, and it can make
            mistakes.
          </p>
          <ChatErrorBoundary>
            <Chat />
          </ChatErrorBoundary>
        </section>
      </main>
      <ChatLauncher sectionId="chat" />
    </ChatProvider>
  );
}
