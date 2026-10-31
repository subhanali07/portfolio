
import { useState } from "react";
import portfolioss from "../assets/portfolioss.png";
import screenshot from "../assets/screenshot.png";
import image from "../assets/image.png"
import img1 from "../assets/img1.png"
import daniportfolio from "../assets/daniportfolio.png"
import webos from "../assets/webos.png"

const Projects = () => {
  const [activeProject, setActiveProject] = useState(null);

  const projects = [
    {
      id:1,
      title:"Shawty(URL shortener)",
      description:"A URL shortener(takes a long link and converts it to short link)",
      stack:["Python","FastAPI","Pydantic","React","Tailwind CSS"],
      repolink:"https://github.com/subhanali07/shawty",
      demo:"https://shawty-peach.vercel.app"

    },
    {
      id:2,
      title:"Kn1ghtmere Portfolio",
      description:"A portfolio that i contributed a big chunk to. Theme is based on chrome dino game and consists of horizontal scrolling and a custom dino game on 404 page if u accidently land on it lol",
      stack: ["React", "Tailwind CSS", "Javascript", "GSAP", "Lenis"],
      screenshot: daniportfolio,
      repolink:"https://github.com/Kn1ghtmere/portfolio-site",
      demo:"https://kn1ghtmere.vercel.app"
    },
     {
      id:3,
      title:"LarpOS",
      description:"A linux DE Gnome themed webos, for people that want to experience little bit of linux UI without installing it",
      screenshot: webos,
      stack:["React", "Tailwind CSS", "Typescript" , "Claude"],
      repolink:"https://github.com/Kn1ghtmere/Web-OS",
      demo:"https://web-os-seven-beige.vercel.app/"
    },
    {
      id: 4,
      title: "Ping Pong",
      description:
        "A local 2-player arcade Ping Pong game built in Python using [Turtle / Pygame]. This project highlights core software concepts including object rendering, keyboard listener events, custom coordinate logic, and real-time collision mechanics.",
      stack: ["Python", "Pygame"],
      screenshot: screenshot,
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
      demo:"https://subhanali.xyz"

    },
    {
      id: 6,
      title: "Megurilife",
      description:
        "Corporate landing page for MEGURILIFE Co., Ltd. (Miharu City). A static Japanese-language site showcasing the company's waste management and collection services. Features custom illustrations, on-site photography, a service carousel, and scroll-reveal animations..",
      stack: ["HTML", "CSS", "JavaScript"],
      screenshot: image,
      repolink: "https://github.com/subhanali07/megurilife",
      demo:"https://megurilife.vercel.app"
    },
    {
      id: 7,
      title: "Launchit!",
      description:
        "Full-featured agency showcase built for custom web development, e-commerce, and SEO services. Focuses on minimalist UI design, high performance, and effortless cross-device usability.",
      stack: ["Typescript", "Tailwind CSS", "React TS"],
      screenshot: img1,
      repolink: "https://github.com/launchitstudio/launchit",
      demo:"https://launchitweb.com"
    }
  ];
  return (
    
      <section id="projects" className="min-h-screen max-w-9xl px-6 py-6 lg:px-8 scroll-mt-20">
        <div className="relative inline-block mb-6 lg:mb-8">
          <h1 className="font-hand 2xl:text-8xl text-ink font-bold text-6xl">
            {" "}
            Some Projects...
          </h1>
          <svg
            className="absolute bottom-0 2xl:w-150 2xl:top-22 top-14 w-100 "
            viewBox="0 0 365 40"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M5 10 Q60 2 120 10 Q180 18 240 6 Q270 2 295 10"
              stroke="#FF9F5A"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>

          <p className="text-sm lg:text-lg text-ink/60 2xl:text-2xl 2xl:mt-3 font-mono pt-5 pl-3">
            here is some stuff I've made.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 mt-6 lg:mt-8 relative  ">
          {projects.map((project) => {
            const isSelected = activeProject?.id === project.id;
            const isAnySelected = activeProject !== null;
            return (
              <div
                key={project.id}
                onClick={() => setActiveProject(project)}
                className={`cursor-pointer rounded-lg bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none hover:translate-x-1 hover:translate-y-1 active:translate-x-1 active:translate-y-1 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all duration-300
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
                      className=" border-2 border-black bg-[#FF9F5A] px-2 py-0.5 text-sm font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm font-mono text-gray-700">
                  Click for details
                </p>
              </div>
            );
          })}
        </div>
                {activeProject && (
          <div
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setActiveProject(null)}
          >
            <div
              className="bg-white border-4 border-black max-w-2xl w-full max-h-[90vh] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveProject(null)}
                className="absolute -top-4 -right-4 bg-[#FF5A5A] border-4 border-black w-12 h-12 font-bold text-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all z-50"
              >
                ✕
              </button>

              <div className="p-8 overflow-y-auto">
                <h3 className="text-4xl font-black font-mono rounded-lg mb-4 bg-[#FF9F5A] inline-block px-4 py-1 border-2 border-black">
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
                      className="w-full h-auto object-cover block"
                    />
                  </div>
                )}

                <p className="font-mono text-base mb-8 leading-relaxed text-gray-800">
                  {activeProject.description}
                </p>

                <a
                  href={activeProject.repolink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-lg bg-[#ff9f5a] text-white font-mono font-bold px-6 py-3 border-2 border-black hover:translate-x-1 hover:translate-y-1 active:shadow-none active:translate-x-2 active:translate-y-2 shadow-[5px_5px_0px_0px_#1a1a1a]  hover:shadow-[3px_3px_0px_0px_#1a1a1a] transition-all"
                >
                View Code Repository ↗
              </a>
              <a
                  href={activeProject.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-lg ml-3 bg-[#ff9f5a] text-white font-mono font-bold px-6 py-3 border-2 hover:translate-x-1 hover:translate-y-1 active:shadow-none active:translate-x-2 active:translate-y-2 border-black shadow-[5px_5px_0px_0px_#1a1a1a] hover:shadow-[3px_3px_0px_0px_#1a1a1a] transition-all"
                >
                Site
              </a>
            </div>
          </div>
          </div>
          )}
      </section>
  );
};

export default Projects;
