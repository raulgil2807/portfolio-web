export const site = {
  name: 'José Raúl Gil Jiménez',
  email: 'raulgil98@gmail.com',
  github: 'https://github.com/raulgil2807',
  linkedin: 'https://www.linkedin.com/in/jos%C3%A9-ra%C3%BAl-gil-jim%C3%A9nez-068019123/',
  cv: '/CV_Jose_Raul_Gil_ATS.pdf',
} as const;

export const navLinks = [
  { label: 'Proyectos', href: '#proyectos' },
  { label: 'Perfil', href: '#perfil' },
  { label: 'Experiencia', href: '#experiencia' },
  { label: 'Contacto', href: '#contacto' },
] as const;

export const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) =>
  a.data.order - b.data.order;
