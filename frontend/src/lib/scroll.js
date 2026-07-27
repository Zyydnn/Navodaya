export const scrollToSection = (id) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
    return true;
  }
  return false;
};

export const scrollToSectionAfter = (id, delay = 100) => {
  setTimeout(() => scrollToSection(id), delay);
};
