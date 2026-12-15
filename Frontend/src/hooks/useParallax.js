import { useRef } from "react";

export const useParallax = () => {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const card = ref.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = -(y - centerY) / 18;
    const rotateY = (x - centerX) / 18;

    card.style.transform = `
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      translateZ(20px)
    `;
  };

  const handleMouseLeave = () => {
    const card = ref.current;
    if (!card) return;

    card.style.transform = `
      rotateX(0deg)
      rotateY(0deg)
      translateZ(0px)
    `;
  };

  return { ref, handleMouseMove, handleMouseLeave };
};
