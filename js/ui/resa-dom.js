// Tidsresenären (#472): den lilla hjälpen för att bygga element, delas av rutan och småspelen.
export const node = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
};
