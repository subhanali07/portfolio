import { useEffect, useRef } from "react";
import TypewriterComponent from "typewriter-effect";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { fadeUp, staggerChildren, sticker } from "../lib/motion";
import arrowvector from "../assets/arrowvector.svg";
import logo from "../assets/logo.svg";
import stars from "../assets/stars.svg";
import wires from "../assets/wires.svg";
import cat from "../assets/cat.svg";
import donut from "../assets/donut.svg";
import bulb from "../assets/bulb.svg";
import radio from "../assets/radio.svg";
import idk from "../assets/idk.svg";
import scrolldown from "../assets/scrolldown.svg";

const Home = () => {
  const heroRef = useRef(null);
  const doodleRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollOpacity = useTransform(scrollY, [0, 200], [1, 0]);

  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    let disposed = false;
    let revert = () => {};
    const timer = window.setTimeout(async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();
        media.add(
          "(min-width:1024px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
          () => {
            if (
              document.documentElement.classList.contains("three-scene-active") ||
              !doodleRef.current
            ) {
              return;
            }
            const heroSection = doodleRef.current.closest("#home");
            gsap.utils.toArray("[data-parallax]", doodleRef.current).forEach((item) => {
              const speed = Number(item.dataset.speed);
              gsap.to(item, {
                y: () => -window.innerHeight * speed,
                ease: "none",
                scrollTrigger: {
                  trigger: heroSection,
                  start: "top top",
                  end: "bottom top",
                  scrub: 1,
                },
              });
            });
          },
        );
        media.add(
          "(max-width:1023px) and (prefers-reduced-motion:no-preference)",
          () => {
            gsap.utils.toArray("[data-m-parallax]").forEach((item) => {
              const speed = Number(item.dataset.mParallax);
              const section = item.closest("section, footer") || heroRef.current;
              gsap.to(item, {
                y: () => Math.max(-24, Math.min(24, -speed * 24)),
                x: () => Math.max(-8, Math.min(8, speed * 8)),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              });
            });
          },
        );
        revert = () => media.revert();
      } catch (error) {
        console.error("Could not start the doodle parallax.", error);
      }
    }, 400);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      revert();
    };
  }, [shouldReduceMotion]);

  const floatStyle = (duration, delay, rotate) => ({
    "--float-duration": `${duration}s`,
    "--float-delay": `${delay}s`,
    "--rotate-from": rotate,
  });

  return (
    <section
      ref={heroRef}
      className="max-w-full w-full my-6 lg:mt-2 2xl:mt-12 min-h-fit lg:min-h-screen px-6 lg:px-8 pt-22 lg:pt-28 2xl:pt-24 pb-2 lg:pb-8 flex flex-col justify-start lg:justify-center items-start"
      id="home"
    >
      <div className="mx-auto w-full grid grid-cols-1 md:grid-cols-2 items-center gap-8">
        <motion.div
          className="relative z-10 flex flex-col items-start"
          initial={shouldReduceMotion ? false : "hidden"}
          animate="visible"
          variants={staggerChildren}
        >
          <div data-m-parallax="0.35">
            <motion.div
              variants={sticker}
              className="font-hand 2xl:font-bold font-bold text-lg md:text-xl lg:text-2xl 2xl:text-3xl border-[3px] 2xl:border-[5px] 2xl:rounded-xl 2xl:p-3 rounded-lg shadow-[3px_3px_0px_0px_#1a1a1a] 2xl:shadow-[6px_6px_0px_0px_#1a1a1a] bg-paper border-ink px-4 py-1.5"
            >
              Creative Developer
            </motion.div>
          </div>
          <div data-m-parallax="-0.55">
            <motion.div variants={sticker} className="relative mt-3">
              <h1 className="font-hand font-bold text-7xl 2xl:mt-12 md:text-7xl 2xl:text-[120px] text-ink leading-none">
                Subhan Ali
              </h1>
              <svg
                className="absolute -bottom-2 left-0 w-full h-4 overflow-visible"
                viewBox="0 0 300 20"
                fill="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M5 12 Q60 2 120 12 Q180 22 240 10 Q270 4 295 12"
                  stroke="#FF9F5A"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: shouldReduceMotion ? 0 : 0.5 }}
                />
              </svg>
            </motion.div>
          </div>
          <div data-m-parallax="0.7">
            <motion.p
              variants={fadeUp}
              className="font-hand font-bold mt-8 text-ink 2xl:text-5xl 2xl:pt-8 text-2xl md:text-3xl"
            >
              I build &amp; design things.
            </motion.p>
          </div>
          <motion.div variants={fadeUp} className="relative mb-5 mt-2 max-w-full">
            <p
              className="font-mono text-sm md:text-base 2xl:text-xl pl-9 leading-relaxed opacity-0"
              aria-hidden="true"
            >
              Developer who designs, designer who codes. I make weird and
              delightful things that work. I also like to learn about AI/ML
              stuff.
            </p>
            <div className="font-mono text-sm md:text-base text-ink/80 2xl:text-xl leading-relaxed pl-4 absolute top-0 pointer-events-none left-0">
              <TypewriterComponent
                options={{
                  strings: [
                    "Developer who designs, designer who codes. I make weird and delightful things that work. I also like to learn about AI/ML stuff.",
                  ],
                  autoStart: true,
                  loop: true,
                  delay: 50,
                  deleteSpeed: 50,
                  cursor:
                    '<span class="inline-block w-3 h-[1.1em] bg-ink ml-1 animate-[pulse_0.8s_infinite]"></span>',
                }}
              />
            </div>
          </motion.div>
          <div data-m-parallax="-0.9">
          <motion.div variants={sticker} className="flex gap-4 lg:gap-6 relative z-10">
            <a href="#projects" className="focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink">
              <div className="font-hand text-xl 2xl:text-4xl bg-orange-300 2xl:rounded-2xl 2xl:border-[6px] border-[3px] border-ink px-3 py-1.5 rounded-lg shadow-[5px_5px_0px_0px_#1a1a1a] transition-all duration-200 ease-in-out hover:translate-x-0.75 hover:translate-y-0.75 hover:shadow-[2px_2px_0px_0px_#1a1a1a] cursor-pointer active:translate-x-1.25 active:translate-y-1.25 active:shadow-none">
                See my work ↓
              </div>
            </a>
            <a href="#contact" className="focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink">
              <div className="font-hand text-xl 2xl:text-4xl bg-orange-300 2xl:rounded-2xl 2xl:border-[6px] border-[3px] border-ink px-6 py-1.5 rounded-lg shadow-[5px_5px_0px_0px_#1a1a1a] transition-all duration-200 ease-in-out hover:translate-x-0.75 hover:translate-y-0.75 hover:shadow-[2px_2px_0px_0px_#1a1a1a] cursor-pointer active:translate-x-1.25 active:translate-y-1.25 active:shadow-none">
                Say Hello ╰┈➤🖂
              </div>
            </a>
          </motion.div>
          </div>
        </motion.div>

        <div
          ref={doodleRef}
          data-desktop-doodles
          className="hidden lg:flex justify-center items-center w-full h-full min-h-125"
          aria-hidden="true"
        >
          <div className="relative w-175 h-112.5 flex justify-center items-center origin-center transform 2xl:mt-18 2xl:scale-135">
            <img src={logo} alt="" className="object-contain 2xl:h-30 z-10 w-auto h-25" />
            <div data-parallax data-speed="0.025" className="absolute inset-0 flex items-center justify-center">
              <img src={stars} alt="" loading="lazy" decoding="async" className="w-16 h-16 animate-doodle-float z-0" style={floatStyle(4.6, -0.7, "2deg")} />
            </div>
            <div data-parallax data-speed="0.12" className="absolute right-120 top-60 size-35 [@media(min-width:1700px)]:size-50 2xl:top-69 [@media(min-width:1700px)]:right-150">
              <img src={wires} alt="" className="h-full w-full object-contain animate-doodle-float" style={floatStyle(5.1, -2.3, "-2deg")} />
            </div>
            <div data-parallax data-speed="0.07" className="absolute top-80 left-64 2xl:top-78 2xl:h-17 2xl:w-35 2xl:left-80 w-20 rotate-12">
              <img src={donut} alt="" loading="lazy" decoding="async" className="h-full w-full animate-doodle-float" style={floatStyle(4.2, -1.2, "3deg")} />
            </div>
            <div data-parallax data-speed="0.16" className="absolute top-16 left-12 2xl:top-25 2xl:size-28 [@media(min-width:1700px)]:size-35 size-30 rotate-12">
              <img src={idk} alt="" loading="lazy" decoding="async" className="h-full w-full animate-doodle-float" style={floatStyle(5.5, -3.1, "-4deg")} />
            </div>
            <div data-parallax data-speed="0.1" className="absolute font-bold 2xl:size-30 2xl:bottom-90 2xl:right-118 md:right-0 size-25 [@media(min-width:1700px)]:size-40 rotate-2">
              <img src={arrowvector} alt="" loading="lazy" decoding="async" className="h-full w-full animate-doodle-float" style={floatStyle(4.7, -1.8, "2deg")} />
            </div>
            <div data-parallax data-speed="0.2" className="absolute 2xl:size-40 2xl:bottom-99 md:bottom-99 [@media(min-width:1700px)]:size-60 w-30 h-30 rotate-2">
              <img src={bulb} alt="" loading="lazy" decoding="async" className="h-full w-full animate-doodle-float" style={floatStyle(5.3, -2.7, "-3deg")} />
            </div>
            <div data-parallax data-speed="0.09" className="absolute top-12 right-24 2xl:size-30 w-20 h-20 rotate-12">
              <img src={radio} alt="" loading="lazy" decoding="async" className="h-full w-full animate-doodle-float" style={floatStyle(4.3, -0.9, "4deg")} />
            </div>
            <div data-parallax data-speed="0.14" className="absolute bottom-20 right-16 2xl:size-30 [@media(min-width:1700px)]:size-36 [@media(min-width:1700px)]:bottom-0 size-20 rotate-30">
              <img src={cat} alt="" loading="lazy" decoding="async" className="h-full w-full animate-doodle-float" style={floatStyle(5.7, -3.5, "-2deg")} />
            </div>
            <motion.img
              src={scrolldown}
              alt=""
              style={{ opacity: scrollOpacity }}
              className="absolute bottom-4 right-20 2xl:w-40 2xl:h-50 2xl:top-125 2xl:right-1 origin-center w-30 h-20"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
