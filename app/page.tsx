import Image from "next/image";

export default function HomePage() {
  const skills = [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "NestJS",
    "Node.js",
    "PostgreSQL",
    "Prisma",
    "Docker",
    "Git",
    "AWS",
    "DigitalOcean",
  ];

  const projects = [
    {
      title: "Blossoms Beauty",
      description:
        "A modern beauty salon website with appointment booking and responsive design.",
    },
    {
      title: "Kothakhali",
      description:
        "A room rental platform for Nepal built using Next.js, NestJS, PostgreSQL, and Docker.",
    },
    {
      title: "Portfolio Website",
      description:
        "My personal portfolio showcasing my skills, experience, and projects.",
    },
  ];

  return (
    <main className="bg-gray-950 text-white">
      {/* ================= HERO ================= */}
      <section className="min-h-screen flex items-center">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 py-20 md:grid-cols-2">
          {/* Left */}
          <div className="flex flex-col justify-center">
            <p className="text-lg font-semibold text-blue-400">👋 Hello, I'm</p>

            <h1 className="mt-4 text-5xl font-extrabold md:text-7xl">
              Biraj <span className="text-blue-500">Shrestha</span>
            </h1>

            <h2 className="mt-4 text-2xl font-semibold text-gray-300">
              Full Stack Developer
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-400">
              I build scalable, responsive, and modern web applications using
              Next.js, React, NestJS, PostgreSQL, Docker, and cloud
              technologies.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#projects"
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-700"
              >
                View Projects
              </a>

              <a
                href="#contact"
                className="rounded-lg border border-gray-600 px-6 py-3 font-semibold transition hover:bg-white hover:text-black"
              >
                Contact Me
              </a>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center justify-center">
            <Image
              src="/images/profile.png"
              alt="Biraj Shrestha"
              width={420}
              height={420}
              priority
              className="rounded-full border-4 border-blue-500 object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section id="about" className="bg-gray-900 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="mb-8 text-center text-4xl font-bold">About Me</h2>

          <p className="text-center text-lg leading-8 text-gray-300">
            I'm a passionate Full Stack Developer who enjoys creating modern,
            fast, and scalable web applications. I love working with React,
            Next.js, NestJS, PostgreSQL, Docker, and cloud infrastructure while
            constantly learning new technologies.
          </p>
        </div>
      </section>

      {/* ================= SKILLS ================= */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-12 text-center text-4xl font-bold">Skills</h2>

          <div className="flex flex-wrap justify-center gap-4">
            {skills.map((skill) => (
              <div
                key={skill}
                className="rounded-full border border-gray-700 bg-gray-900 px-5 py-3 transition hover:border-blue-500 hover:bg-blue-600"
              >
                {skill}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PROJECTS ================= */}
      <section id="projects" className="bg-gray-900 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-12 text-center text-4xl font-bold">
            Featured Projects
          </h2>

          <div className="grid gap-8 md:grid-cols-3">
            {projects.map((project) => (
              <div
                key={project.title}
                className="rounded-xl border border-gray-800 bg-gray-950 p-8 transition hover:-translate-y-2 hover:border-blue-500"
              >
                <h3 className="mb-4 text-2xl font-bold">{project.title}</h3>

                <p className="leading-7 text-gray-400">{project.description}</p>

                <button className="mt-6 rounded-lg bg-blue-600 px-5 py-2 transition hover:bg-blue-700">
                  Learn More
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section id="contact" className="py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-4xl font-bold">Let's Work Together</h2>

          <p className="mt-6 text-lg text-gray-400">
            I'm always interested in new opportunities, freelance work, and
            exciting projects.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href="mailto:your@email.com"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
            >
              Email Me
            </a>

            <a
              href="https://github.com/yourusername"
              target="_blank"
              className="rounded-lg border border-gray-600 px-6 py-3 font-semibold hover:bg-white hover:text-black"
            >
              GitHub
            </a>

            <a
              href="https://linkedin.com/in/yourusername"
              target="_blank"
              className="rounded-lg border border-gray-600 px-6 py-3 font-semibold hover:bg-white hover:text-black"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-500">
        © {new Date().getFullYear()} Biraj Shrestha. All rights reserved.
      </footer>
    </main>
  );
}
