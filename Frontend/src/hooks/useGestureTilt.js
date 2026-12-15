import { useRef } from "react";

export const useGestureTilt = () => {
  const start = useRef({ x: 0, y: 0 });

  const handleTouchMove = (e) => {
    const card = e.currentTarget;
    const touch = e.touches[0];

    if (!start.current.x) {
      start.current = { x: touch.clientX, y: touch.clientY };
    }

    const dx = touch.clientX - start.current.x;
    const dy = touch.clientY - start.current.y;

    card.style.transform = `
      rotateX(${dy * -0.15}deg)
      rotateY(${dx * 0.15}deg)
      translateZ(20px)
    `;
  };

  const handleTouchEnd = (e) => {
    const card = e.currentTarget;
    start.current = { x: 0, y: 0 };

    card.style.transform = `
      rotateX(0deg)
      rotateY(0deg)
      translateZ(0px)
    `;
  };

  return { handleTouchMove, handleTouchEnd };
};
