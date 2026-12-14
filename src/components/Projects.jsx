import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Reveal from "./Reveal";
import useLockBodyScroll from "../lib/useLockBodyScroll";
import portfolioss from "../assets/portfolioss.webp";
import screenshot from "../assets/screenshot.webp";
import image from "../assets/image.webp";
import img1 from "../assets/img1.webp";
import daniportfolio from "../assets/daniportfolio.webp";
import webos from "../assets/webos.webp";

const dispatchProjectHover = (id) => {
  window.dispatchEvent(
    new CustomEvent("project-hover", {
      detail: id === null ? null : { id },
    }),
  );
};

const Projects = () => {
  const [activeProject, setActiveProject] = useState(null);
  const closeButtonRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  useLockBodyScroll(Boolean(activeProject));

  const projects = [
    {
      id: 1,
      title: "Shawty(URL shortener)",
      description: "A URL shortener(takes a long link and converts it to short link)",
      stack: ["Python", "FastAPI", "Pydantic", "React", "Tailwind CSS"],
      repolink: "https://github.com/subhanali07/shawty",
      demo: "https://shawtyyyyy.vercel.app",
    },
    {
      id: 2,
      title: "Kn1ghtmere Portfolio",
      description:
        "A portfolio that i contributed a big chunk to. Theme is based on chrome dino game and consists of horizontal scrolling and a custom dino game on 404 page if u accidently land on it lol",
      stack: ["React", "Tailwind CSS", "Javascript", "GSAP", "Lenis"],
      screenshot: daniportfolio,
      repolink: "https://github.com/Kn1ghtmere/portfolio-site",
      demo: "https://kn1ghtmere.vercel.app",
    },
    {
      id: 3,
      title: "LarpOS",
      description:
        "A linux DE Gnome themed webos, for people that want to experience little bit of linux UI without installing it",
      screenshot: webos,
      stack: ["React", "Tailwind CSS", "Typescript", "Claude"],
      repolink: "https://github.com/Kn1ghtmere/Web-OS",
      demo: "https://web-os-seven-beige.vercel.app/",
    },
    {
      id: 4,
      title: "Ping Pong",
      description:
        "A local 2-player arcade Ping Pong game built in Python using [Turtle / Pygame]. This project highlights core software concepts including object rendering, keyboard listener events, custom coordinate logic, and real-time collision mechanics.",
      stack: ["Python", "Pygame"],
      screenshot,
      repolink: "https://github.com/subhanali07/Ping-Pong-Game",
    },
    {
      id: 5,
      title: "My Portfolio",
      description:
        "A neo-brutalist digital playground built using custom doodles, high-contrast borders, and clean code to showcase my creative engineering skills.",
      stack: ["React", "Tailwind CSS", "JavaScript"],
      screenshot: portfolioss,
      repolink: "https://github.com/subhanali07/portfolio",
      demo: "https://subhanali.xyz",
    },
    {
      id: 6,
      title: "Megurilife",
      description:
        "Corporate landing page for MEGURILIFE Co., Ltd. (Miharu City). A static Japanese-language site showcasing the company's waste management and collection services. Features custom illustrations, on-site photography, a service carousel, and scroll-reveal animations..",
      stack: ["HTML", "CSS", "JavaScript"],
      screenshot: image,
      repolink: "https://github.com/subhanali07/megurilife",
      demo: "https://megurilife.vercel.app",
    },
    {
      id: 7,
      title: "Launchit!",
      description:
        "Full-featured agency showcase built for custom web development, e-commerce, and SEO services. Focuses on minimalist UI design, high performance, and effortless cross-device usability.",
      stack: ["Typescript", "Tailwind CSS", "React TS"],
      screenshot: img1,
      repolink: "https://github.com/launchitstudio/launchit",
      demo: "https://launchitweb.com",
    },
  ];

  useEffect(() => {
    if (!activeProject) return undefined;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setActiveProject(null);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [activeProject]);

  const openProject = (project) => {
    previouslyFocusedRef.current = document.activeElement;
    setActiveProject(project);
  };

  const titlePath = "M5 10 Q60 2 120 10 Q180 18 240 6 Q270 2 295 10";

  return (
    <section id="projects" className="min-h-screen max-w-9xl px-6 py-6 lg:px-8 scroll-mt-20">
      <div className="relative inline-block mb-6 lg:mb-8" data-m-parallax="0.45">
        <h1 className="font-hand 2xl:text-8xl text-ink font-bold text-6xl">
          Some Projects...
        </h1>
        <p className="text-sm lg:text-lg text-ink/60 2xl:text-2xl 2xl:mt-3 font-mono pt-5 pl-3">
          here is some stuff I've made.
        </p>
        <svg
          className="projects-heading-squiggle absolute bottom-0 2xl:w-150 2xl:top-22 top-14 w-full"
          viewBox="0 0 365 40"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <motion.path
            d={titlePath}
            stroke="#FF9F5A"
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 mt-6 lg:mt-8 relative">
        {projects.map((project, index) => {
          const isSelected = activeProject?.id === project.id;
          const isAnySelected = activeProject !== null;

          return (
            <Reveal key={project.id} variant="sticker" className="h-full" delay={index * 0.06}>
              <div
                data-m-parallax={
                  `${index % 2 === 0 ? "" : "-"}${(index + 1) * 0.06}`
                }
                className="h-full"
              >
                <div
                  onClick={() => openProject(project)}
                  onPointerEnter={() => dispatchProjectHover(project.id)}
                  onPointerLeave={() => dispatchProjectHover(null)}
                  onFocus={() => dispatchProjectHover(project.id)}
                  onBlur={() => dispatchProjectHover(null)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openProject(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${project.title}`}
                  className={`cursor-pointer rounded-lg bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none hover:translate-x-1 hover:translate-y-1 active:translate-x-1 active:translate-y-1 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink
                    ${isAnySelected && !isSelected ? "scale-95 opacity-50 md:-translate-x-4" : "scale-100 opacity-100"}
                  `}
                >
                  <h2 className="text-3xl font-black font-mono mb-2">
                    {project.title}
                  </h2>
                  <div className="flex gap-2 flex-wrap">
                    {project.stack.map((tech, i) => (
                      <span
                        key={i}
                        className="border-2 border-black bg-[#FF9F5A] px-2 py-0.5 text-sm font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm font-mono text-gray-700">
                    <span className="[@media(hover:none)]:hidden">Click for details</span>
                    <span className="hidden [@media(hover:none)]:inline">Tap for details</span>
                  </p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <AnimatePresence>
        {activeProject && (
          <motion.div
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setActiveProject(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-dialog-title"
              className="bg-white border-4 border-black max-w-2xl w-full max-h-[90vh] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative flex flex-col"
              onClick={(event) => event.stopPropagation()}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88, rotate: -3 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.92, rotate: 2 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 280, damping: 24 }
              }
            >
              <button
                ref={closeButtonRef}
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="absolute top-3 right-3 bg-[#FF5A5A] border-4 border-black w-12 h-12 font-bold text-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all z-10 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                ✕
              </button>
              <div className="p-5 pt-20 sm:p-8 sm:pt-20 overflow-y-auto">
                <h3
                  id="project-dialog-title"
                  className="text-3xl sm:text-4xl font-black font-mono rounded-lg mb-4 bg-[#FF9F5A] inline-block px-4 py-1 border-2 border-black"
                >
                  {activeProject.title}
                </h3>
                <div className="flex gap-2 flex-wrap mb-6">
                  {activeProject.stack.map((tech, i) => (
                    <span
                      key={i}
                      className="border-2 border-black bg-yellow-300 px-3 py-1 font-mono font-bold text-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {activeProject.screenshot && (
                  <div className="border-4 border-black rounded-lg bg-gray-100 mb-6 overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <img
                      src={activeProject.screenshot}
                      alt={`${activeProject.title} preview`}
                      loading="lazy"
                      className="w-full h-auto object-cover block"
                    />
                  </div>
                )}
                <p className="font-mono text-base mb-8 leading-relaxed text-gray-800">
                  {activeProject.description}
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={activeProject.repolink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block rounded-lg bg-[#ff9f5a] text-white font-mono font-bold px-6 py-3 border-2 border-black hover:translate-x-1 hover:translate-y-1 active:shadow-none active:translate-x-2 active:translate-y-2 shadow-[5px_5px_0px_0px_#1a1a1a] hover:shadow-[3px_3px_0px_0px_#1a1a1a] transition-all focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink"
                  >
                    View Code Repository ↗
                  </a>
                  {activeProject.demo && (
                    <a
                      href={activeProject.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block rounded-lg bg-[#ff9f5a] text-white font-mono font-bold px-6 py-3 border-2 border-black hover:translate-x-1 hover:translate-y-1 active:shadow-none active:translate-x-2 active:translate-y-2 shadow-[5px_5px_0px_0px_#1a1a1a] hover:shadow-[3px_3px_0px_0px_#1a1a1a] transition-all focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink"
                    >
                      Site
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
