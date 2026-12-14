import { FaCss3, FaFigma, FaGitAlt, FaGithub, FaHtml5, FaLinux, FaMarkdown, FaNodeJs, FaPython, FaReact } from "react-icons/fa";
import { DiMongodb } from "react-icons/di";
import { BiLogoVisualStudio } from "react-icons/bi";
import { BsClaude, BsTypescript } from "react-icons/bs";
import { IoLogoJavascript, IoLogoVercel } from "react-icons/io5";
import { RiTailwindCssFill } from "react-icons/ri";
import { SiClaudecode, SiExpress, SiGnubash, SiGooglegemini, SiHermes, SiOpencode } from "react-icons/si";

export const skills = [
  { name: "HTML", Level: "Comfortable", Icon: FaHtml5, color: "#E34F26", rotate: "-1deg" },
  { name: "CSS", Level: "Comfortable", Icon: FaCss3, color: "#1572B6", rotate: "0.5deg" },
  { name: "Tailwind CSS", Level: "Love It", Icon: RiTailwindCssFill, color: "#06B6D4", rotate: "0.8deg" },
  { name: "Javascript", Level: "Comfortable", Icon: IoLogoJavascript, color: "#F7DF1E", rotate: "-0.6deg" },
  { name: "Typescript", Level: "Getting things started up", Icon: BsTypescript, color: "#3178C6", rotate: "-0.8deg" },
  { name: "React JS", Level: "Love It", Icon: FaReact, color: "#61DAFB", rotate: "1deg" },
  { name: "Node JS", Level: "Learning", Icon: FaNodeJs, color: "#339933", rotate: "0.4deg" },
  { name: "Express JS", Level: "Learning", Icon: SiExpress, color: "#000000", rotate: "-0.4deg" },
  { name: "Mongo DB", Level: "Learning", Icon: DiMongodb, color: "#47A248", rotate: "0.6deg" },
  { name: "Python", Level: "Kinda Good", Icon: FaPython, color: "#3776AB", rotate: "-1deg" },
  { name: "Figma", Level: "Love It", Icon: FaFigma, color: "#F24E1E", rotate: "0.2deg" },
];

export const tools = [
  { name: "Visual Studio Code", Icon: BiLogoVisualStudio, color: "#007ACC", rotate: "-1deg" },
  { name: "Zsh/Bash", Icon: SiGnubash, color: "#000000", rotate: "0.3deg" },
  { name: "Git", Icon: FaGitAlt, color: "#F05032", rotate: "0.8deg" },
  { name: "Github", Icon: FaGithub, color: "#181717", rotate: "-0.8deg" },
  { name: "Claude", Icon: BsClaude, color: "#C15F3C", rotate: "1deg" },
  { name: "Gemini", Icon: SiGooglegemini, color: "#1A73E8", rotate: "-0.8deg" },
  { name: "Opencode", Icon: SiOpencode, color: "#000000", rotate: "-1deg" },
  { name: "Claude Code", Icon: SiClaudecode, color: "#D97757", rotate: "-0.3deg" },
  { name: "Hermes", Icon: SiHermes, color: "#FF2E63", rotate: "-0.9deg" },
  { name: "Linux", Icon: FaLinux, color: "#000000", rotate: "0.8deg" },
  { name: "Vercel", Icon: IoLogoVercel, color: "#000000", rotate: "-0.2deg" },
  { name: "Markdown", Icon: FaMarkdown, color: "#000000", rotate: "1deg" },
];

export const techRings = [
  skills.slice(0, 6),
  skills.slice(6),
  tools,
];
