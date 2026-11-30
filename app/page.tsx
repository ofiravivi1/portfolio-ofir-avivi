export default function Home() {
  return (
    <main className="flex flex-1 flex-col bg-white font-sans dark:bg-black">
      <section className="flex min-h-[80svh] flex-col items-center justify-center gap-4 px-6 text-center">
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
          smooth, intuitive and genuinely fun to use. My studies gave me a solid
          foundation in operating systems, networking and databases, and I have
          worked with Python, SQL, C and C++. I am also curious about what
          happens behind the scenes, from cloud infrastructure to keeping
          systems running reliably. Right now I am working on my first personal
          projects, and this website is one of them.
        </p>
      </section>
    </main>
  );
}
