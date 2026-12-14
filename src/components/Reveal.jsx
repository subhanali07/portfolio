import { motion, useReducedMotion } from "motion/react";
import { fadeUp, sticker, staggerChildren } from "../lib/motion";

const variants = { fadeUp, sticker, staggerChildren };

const Reveal = ({
  children,
  variant = "fadeUp",
  className,
  delay = 0,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  const selectedVariant = variants[variant];
  const revealVariants = delay
    ? {
        ...selectedVariant,
        visible: {
          ...selectedVariant.visible,
          transition: {
            ...selectedVariant.visible?.transition,
            delay,
          },
        },
      }
    : selectedVariant;

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={revealVariants}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
