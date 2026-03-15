export const fadeIn = (delay = 0) => ({
  animation: 'fadeUp 0.5s ease forwards',
  animationDelay: `${delay}s`,
  opacity: 0,
})