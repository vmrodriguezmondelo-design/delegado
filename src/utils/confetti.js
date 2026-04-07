/**
 * Simple confetti animation generator
 * Creates falling confetti elements without external dependencies
 */

export function triggerConfetti(elementRef) {
  if (!elementRef) return;

  const confettiPieces = 30;
  const emojis = ['⚽', '🎉', '✨', '🌟', '💫', '🎊'];

  for (let i = 0; i < confettiPieces; i++) {
    const confetti = document.createElement('div');
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    const startX = Math.random() * window.innerWidth;
    const delay = Math.random() * 0.3;
    const duration = 1.5 + Math.random() * 1;
    const rotation = Math.random() * 360;

    confetti.textContent = emoji;
    confetti.style.position = 'fixed';
    confetti.style.left = startX + 'px';
    confetti.style.top = '50%';
    confetti.style.fontSize = '24px';
    confetti.style.pointerEvents = 'none';
    confetti.style.zIndex = '9999';
    confetti.style.animation = `confetti-fall ${duration}s ease-in forwards`;
    confetti.style.animationDelay = delay + 's';
    confetti.style.transform = `rotate(${rotation}deg)`;

    document.body.appendChild(confetti);

    // Clean up after animation
    setTimeout(() => {
      confetti.remove();
    }, (duration + delay) * 1000);
  }
}

/**
 * Trigger a color flash on an element
 * @param {HTMLElement} element - Element to flash
 * @param {string} animationClass - CSS animation class name
 * @param {number} duration - Duration in ms
 */
export function triggerFlash(element, animationClass, duration = 1000) {
  if (!element) return;

  element.classList.add(animationClass);
  setTimeout(() => {
    element.classList.remove(animationClass);
  }, duration);
}

/**
 * Trigger a shake animation on an element
 * @param {HTMLElement} element - Element to shake
 * @param {number} duration - Duration in ms (default 800)
 */
export function triggerShake(element, duration = 800) {
  if (!element) return;

  element.classList.add('animate-card-shake');
  setTimeout(() => {
    element.classList.remove('animate-card-shake');
  }, duration);
}

/**
 * Trigger pulse animation on an element
 * @param {HTMLElement} element - Element to pulse
 * @param {number} duration - Duration in ms (default 3000)
 */
export function triggerPulse(element, duration = 3000) {
  if (!element) return;

  element.classList.add('animate-timeout-pulse');
  setTimeout(() => {
    element.classList.remove('animate-timeout-pulse');
  }, duration);
}
