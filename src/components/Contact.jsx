import { motion, useReducedMotion } from "motion/react";
import Reveal from "./Reveal";
import { FaDiscord } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa";
import { SiGmail } from "react-icons/si";



const Contact = () => {
  const shouldReduceMotion = useReducedMotion();
  const socials = [
    { name: "Discord" , icon: <FaDiscord color="#5865F2"/>, href:"https://discord.com/users/1180081229819809822" },
    { name: "Instagram", icon:<FaInstagram color="#E4405F" />, href: "https://www.instagram.com/thesubhantergeist/"},
    { name: "Gmail", icon:<SiGmail  color="#D14836" />, href:"mailto:subhanali200823@gmail.com"}


  ]
  return (
    <>
      <section id="contact" className=" min-h-fit lg:min-h-screen w-auto px-6 lg:px-8 pt-4 pb-2 lg:py-8 leading-tight scroll-mt-28 ">
        <div className="relative inline-block mb-6 lg:mb-12" data-m-parallax="-0.4">
          <h1 className="font-hand text-6xl 2xl:text-8xl text-ink font-bold">
            Wanna talk???
          </h1>
          <div className="contact-heading-subtitle font-mono mt-4 text-ink/70 2xl:text-2xl 2xl:mt-9 text-sm ml-3">
            always down to chat about projects,
            <br /> ideas or just random stuff :)
          </div>
          <svg
            className="contact-heading-squiggle absolute bottom-2 2xl:w-150 2xl:top-22 lg:top-22.3 sm:top-9.2 w-full"
            viewBox="0 0 365 40"
            preserveAspectRatio="none"
            fill="none"
          >
            <motion.path
              d="M5 10 Q60 2 120 10 Q180 18 240 6 Q270 2 295 10"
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
        <div className="w-auto h-auto lg:w-200 bg-paper border-4 rounded-xl shadow-[6px_6px_0px_0px_#1a1a1a] 2xl:w-200 pb-4 ">
          <p className="mt-3 ml-6 mr-6 text-ink/70 text-sm lg:text-xl 2xl:text-2xl font-mono">there u go these are my mail address and some socials im chronically active on</p>
          <div>{socials.map((social, index) => (
            <Reveal key={social.name} variant="sticker" className="mx-3" delay={index * 0.1}>
              <a href={social.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 2xl:rounded-xl 2xl:border-[6px] my-3 w-auto h-18 2xl:shadow-[6px_6px_0px_0px_#1a1a1a] 2xl:hover:translate-x-1 2xl:hover:translate-y-1 2xl:hover:[shadow-2px_2px_0px_0px_#1a1a1a] font-mono font-bold text-lg border-[3px] border-ink rounded-lg bg-[#FF9F5A] shadow-[4px_4px_0px_0px_#1a1a1a] active:shadow-none transition-all duration-150 ease-in-out hover:translate-x-0.5 hover:translate-y-0.5 hover:rotate-1 hover:shadow-[2px_2px_0px_0px_#1a1a1a] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink press-jitter">
                <span className="text-xl 2xl:text-3xl">{social.icon}</span>
                {social.name}
              </a>
            </Reveal>
          ))}</div>
        </div>
      </section>
    </>
  );
};

export default Contact;
