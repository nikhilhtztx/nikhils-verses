import React, { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const followerRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    function onMouseMove(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform = `translate(${mouseX - 6}px, ${mouseY - 6}px)`;
    }

    function animate() {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      follower.style.transform = `translate(${followerX - 16}px, ${followerY - 16}px)`;
      requestAnimationFrame(animate);
    }

    document.addEventListener('mousemove', onMouseMove);
    animate();

    // Hover effects
    function onMouseEnterInteractive() {
      cursor.style.transform += ' scale(1.5)';
      follower.style.transform += ' scale(1.5)';
      follower.style.opacity = '0.8';
    }
    function onMouseLeaveInteractive() {
      follower.style.opacity = '0.4';
    }

    const interactives = document.querySelectorAll('button, a, input, textarea, [role="button"]');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', onMouseEnterInteractive);
      el.addEventListener('mouseleave', onMouseLeaveInteractive);
    });

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="cursor" />
      <div ref={followerRef} className="cursor-follower" />
    </>
  );
}
