// Årtals- och årskursspann ("965–1225", "4–6") får inte delas vid tankstrecket (#5346). Spannet läggs i ett eget element med
// white-space: nowrap; texten (textContent) är oförändrad, så sök, prov och uppläsning påverkas inte.
export function setSpanText(el, text) {
  const parts = String(text).split(/(\d+\s?–\s?\d+)/);
  el.replaceChildren(...parts.map((part, i) => {
    if (i % 2 === 0) return document.createTextNode(part);
    const span = el.ownerDocument.createElement('span');
    span.className = 'nowrap';
    span.textContent = part;
    return span;
  }));
}
