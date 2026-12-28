// Seats around the table, and the pointer that turns to whoever plays next.
// You always sit at the bottom. The others follow clockwise in turn order.
export function seatStyle(index, me, count) {
  const angle = Math.PI / 2 + ((index - Math.max(me, 0) + count) % count) * (2 * Math.PI / count);
  return `--x:${Math.cos(angle).toFixed(3)};--y:${Math.sin(angle).toFixed(3)}`;
}

export const pointer = document.createElement('div');
pointer.className = 'pointer';
pointer.setAttribute('aria-hidden', 'true');
pointer.innerHTML = '<svg viewBox="0 0 40 30"><path d="M20 28L3 5Q20 12 37 5Z"/></svg>';

let turned = null; // degrees, growing clockwise so that the pointer never swings back

// Call after the table has been drawn.
export function aim() {
  const seat = pointer.parentElement?.querySelector('.players .turn');
  if (!pointer.isConnected || !seat?.offsetWidth) return;
  const table = pointer.parentElement.getBoundingClientRect();
  // offsetLeft ignores running animations; the seat is centred on that point.
  const x = seat.offsetLeft - table.width / 2;
  const y = seat.offsetTop - table.height / 2;
  const target = Math.atan2(y, x) * 180 / Math.PI - 90; // the arrow is drawn pointing down
  if (turned === null) turned = target;
  else {
    const ahead = (((target - turned) % 360) + 360) % 360;
    turned += ahead > 340 ? ahead - 360 : ahead;
  }
  pointer.style.transform = `rotate(${turned.toFixed(1)}deg)`;
}
addEventListener('resize', aim);
