// Register only exported, decoded and visually checked videos.
export const exerciseMedia = {
  'Handstand al muro': {
    male: {
      src: '/exercises/handstand-wall/male-lime.mp4',
      poster: '/exercises/handstand-wall/male-lime.webp',
      duration: 6,
      label: 'Tenuta isometrica',
      credits: '/exercises/credits.txt',
    },
  },
};
export function getExerciseMedia(name, variant = 'male') {
  return exerciseMedia[name]?.[variant] ?? null;
}
