import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Reveal from "./Reveal";
import NotebookPage from "./NotebookPage";
import {
  FaGithub,
  FaCode,
  FaBook,
  FaLinkedin,
  FaPinterest,
  FaInstagram,
  FaDiscord,
} from "react-icons/fa";
import { SiChessdotcom } from "react-icons/si";
import { BiMovie } from "react-icons/bi";
import { BsTwitterX } from "react-icons/bs";
import { FaDumbbell } from "react-icons/fa6";
import StrollingDoodle from "../assets/StrollingDoodle.svg";
import balloon from "../assets/balloon.svg";
import { skills, tools } from "../lib/techData";
const About = () => {
  const [nicheRevealed, setnicheRevealed] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const interests = [
    { text: "Coding", icon: <FaCode color="#4B5563" /> },
    { text: "Watching Movies", icon: <BiMovie color="#E11D48" /> },
    { text: "Playing Chess", icon: <SiChessdotcom color="#7FA650" /> },
    {
      text: "Reading Book (rarely, but it happens)",
      icon: <FaBook color="#2563EB" />,
    },
    {
      text: "and yeah i like to hit the gym too",
      icon: <FaDumbbell color="#DC2626" />,
    },
  ];
  const socials = [
    {
      label: "Github",
      icon: <FaGithub color="#181717" />,
      href: "https://github.com/subhanali07",
    },
    {
      label: "LinkedIn",
      icon: <FaLinkedin color="#0A66C2" />,
      href: "https://www.linkedin.com/in/muhammad-subhan-ali-931636278/",
    },
    {
      label: "Pinterest",
      icon: <FaPinterest color="#BD081C" />,
      href: "https://www.pinterest.com/subhanali200823/",
    },
    {
      label: "Instagram",
      icon: <FaInstagram color="#E4405F" />,
      href: "https://www.instagram.com/thesubhantergeist/",
    },
    {
      label: "Twitter",
      icon: <BsTwitterX color="#000000" />,
      href: "https://x.com/subhanali070",
    },
    {
      label: "Chess",
      icon: <SiChessdotcom color="#7FA650" />,
      href: "https://www.chess.com/member/msubhan_ali",
    },
    {
      label: "Discord",
      icon: <FaDiscord color="#5865F2" />,
      href: "https://discord.com/users/1180081229819809822",
    },
  ];

  return (
    <>
      <section
        id="about"
        className="min-h-screen px-6 py-2 lg:px-8 lg:py-8 scroll-mt-20"
      >
        <div className="relative inline-block mb-12" data-m-parallax="0.5">
          <h1 className="font-hand font-bold text-ink text-6xl lg:text-7xl  2xl:text-8xl md:text-7xl">
            About me
          </h1>
          <svg
            className="about-heading-squiggle absolute -bottom-2 left-0 w-full"
            viewBox="0 0 300 16"
            preserveAspectRatio="none"
            fill="none"
          >
            <motion.path
              d="M5 10 Q60 2 120 10 Q180 18 240 6 Q270 2 295 10"
              stroke="#FF9F5A"
              strokeWidth="12"
              strokeLinecap="round"
              initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-10 lg:mb-16">
          <div className="md:col-span- flex justify-start">
            <div className="relative  border-[3px] border-ink rounded-lg shadow-[6px_6px_0px_0px_#1a1a1a] size-70 lg:size-110  2xl:mt-10 flex items-center justify-center text-6xl -rotate-3deg">
              <img
                src={StrollingDoodle}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <NotebookPage className="about-intro-paper font-mono md:col-span-2 text-xl 2xl:text-xl 2xl:mt-10 leading-relaxed text-ink w-full">
            <p>
              Hey, I'm{" "}
              <span className="notebook-page__name font-hand font-bold text-ink lg:text-4xl  2xl:text-5xl">
                Subhan
              </span>
              {" – 18 y/o, based in Karachi, Pakistan, I build things on the web and "}
              mess around in Figma wayyy more than I probably should.
            </p>
            <p>
              I'm self-taught and still figuring a lot of this out, but I like
              shipping things that look a little weird and work properly. When
              I'm not coding, I'm probably watching a movie, lifting something
              heavy, or pretending I'm going to finish the book I started two
              months ago.
            </p>
          </NotebookPage>
        </div>
        <div className="mb-16">
          <h3 data-m-parallax="-0.35" className="font-bold font-hand text-5xl 2xl:text-7xl  mb-6 text-ink">
            {" "}
            What I work with
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 2xl:gap-9">
            {skills.map((skill, index) => (
              <Reveal
                key={skill.name}
                variant="sticker"
                className="h-full"
                delay={index * 0.045}
                whileTap={shouldReduceMotion ? undefined : { rotate: 2 }}
              >
                <div data-m-parallax={index % 2 === 0 ? "0.22" : "-0.22"} className="h-full">
                  <div
                    style={{ rotate: skill.rotate }}
                    className="group h-full press-jitter bg-paper border-[3px] border-ink 2xl:rounded-xl 2xl:border-[4px] 2xl:shadow-[6px_6px_0px_0px_#1a1a1a] rounded-lg px-4 py-5 shadow-[5px_5px_0px_0px_#1a1a1a] transition-all duration-150 ease-in-out cursor-default 2xl:hover:translate-x-1 2xl:hover:translate-y-1 hover:translate-x-0.75 hover:translate-y-0.75 2xl:hover:[shadow-2px_2px_0px_0px_#1a1a1a] hover:shadow-[2px_2px_0px_0px_#1a1a1a] hover:bg-[#FFE9A8]"
                  >
                    <div className="text-2xl text-ink mb-5 2xl:text-5xl 2xl:mb-4">
                      <skill.Icon color={skill.color} />
                    </div>
                    <p className="font-mono font-bold text-xl 2xl:text-3xl text-ink">
                      {skill.name}
                    </p>
                    <p className="font-mono text-xs text-ink/60 mt-1 2xl:text-[16px] group-hover:text-ink/80">
                      {skill.Level}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="mb-16">
          <h3 data-m-parallax="0.3" className="font-hand  font-bold text-5xl 2xl:text-7xl text-ink mb-6">
            Tools &amp; Tech
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {tools.map((tool, index) => (
              <Reveal
                key={tool.name}
                variant="sticker"
                className="h-full"
                delay={index * 0.045}
                whileTap={shouldReduceMotion ? undefined : { rotate: -2 }}
              >
                <div data-m-parallax={index % 2 === 0 ? "-0.2" : "0.2"} className="h-full">
                  <div
                    style={{ rotate: tool.rotate }}
                    className="group h-full press-jitter bg-paper border-[3px] border-ink 2xl:rounded-xl 2xl:border-[4px] 2xl:shadow-[6px_6px_0px_0px_#1a1a1a] 2xl:hover:translate-x-1 2xl:hover:translate-y-1 2xl:hover:[shadow-2px_2px_0px_0px_#1a1a1a] rounded-lg px-4 py-5 shadow-[5px_5px_0px_0px_#1a1a1a] transition-all duration-150 ease-in-out cursor-default hover:translate-x-0.75 hover:translate-y-0.75 hover:shadow-[2px_2px_0px_0px_#1a1a1a] hover:bg-[#8FCBE8]"
                  >
                    <div className="text-3xl text-ink 2xl:text-5xl mb-2">
                      <tool.Icon color={tool.color} />
                    </div>
                    <p className="font-mono font-bold text-xl 2xl:text-3xl text-ink">
                      {tool.name}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="mb-16">
          <h3 data-m-parallax="-0.3" className="font-hand 2xl:text-7xl  font-bold text-5xl text-ink mb-6">
            Outside the screen
          </h3>
          <div className="flex flex-wrap gap-4">
            {interests.map((interest, i) => (
              <Reveal key={interest.text} variant="sticker" delay={i * 0.08} whileTap={shouldReduceMotion ? undefined : { rotate: 2 }}>
                <div data-m-parallax={i % 2 === 0 ? "0.18" : "-0.18"}>
                  <span
                    style={{ rotate: `${i % 2 === 0 ? "-1deg" : "1deg"}` }}
                    className="press-jitter font-mono font-bold text-lg 2xl:text-2xl border-2 2xl:border-3 border-ink rounded-full px-5 py-2 bg-paper hover:bg-[#FF9F5A] hover:-translate-y-1 hover:rotate-1 active:rotate-2 transition-all duration-150 cursor-default flex items-center gap-2 2xl:shadow-[3px_3px_0px_0px_#1a1a1a] shadow-[2px_2px_0px_0px_#1a1a1a]"
                  >
                    <span className="flex items-center text-xl">
                      {interest.icon}
                    </span>
                    {interest.text}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <div>
          <h3 data-m-parallax="0.28" className="font-hand font-bold text-5xl 2xl:text-7xl  text-ink mb-6">
            Find me elsewhere
            <p className="text-xs lg:text-xl 2xl:text-2xl">
              (if u wanna check what i do)
            </p>
          </h3>
          <div className="flex flex-wrap gap-4">
            {socials.map((social, index) => (
              <Reveal key={social.label} variant="sticker" delay={index * 0.07} whileTap={shouldReduceMotion ? undefined : { rotate: -2 }}>
                <div data-m-parallax={index % 2 === 0 ? "-0.18" : "0.18"}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press-jitter flex items-center gap-2 2xl:rounded-xl 2xl:border-[4px] 2xl:shadow-[6px_6px_0px_0px_#1a1a1a] 2xl:hover:translate-x-1 2xl:hover:translate-y-1 2xl:hover:[shadow-2px_2px_0px_0px_#1a1a1a] font-mono font-bold text-lg border-[3px] border-ink rounded-lg px-5 py-2.5 bg-[#FF9F5A] shadow-[4px_4px_0px_0px_#1a1a1a] transition-all duration-150 ease-in-out hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#1a1a1a] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink"
                  >
                    <span className="text-xl 2xl:text-3xl">{social.icon}</span>
                    {social.label}
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-16 flex justify-end">
          <button
            onClick={() => setnicheRevealed(!nicheRevealed)}
            className="relative text-xl font-mono text-ink/30 hover:text-ink/60 transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink"
            aria-label="secret"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={nicheRevealed ? "revealed" : "secret"}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {nicheRevealed ? "okay fine, I'm not THAT niche." : "psst →"}
              </motion.span>
            </AnimatePresence>
            <AnimatePresence>
              {nicheRevealed && (
                <motion.img
                  key="balloon"
                  src={balloon}
                  alt=""
                  aria-hidden="true"
                  className="absolute -top-14 right-0 w-10"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ type: "spring", stiffness: 280, damping: 17 }}
                />
              )}
            </AnimatePresence>
          </button>
        </div>
      </section>
    </>
  );
};

export default About;
