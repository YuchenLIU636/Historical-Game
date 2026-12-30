import { gameText } from './gameFont.js';

// Measure the finished lines once. Each prefix is painted against its own fixed
// left edge; adding a character or starting a new line never moves earlier ink.
export function prepareTypewriterRows(scene, lines, style) {
  const labels = lines.map(line => {
    const label = gameText(scene, 0, 0, line, { ...style, align: 'left' }).setOrigin(0);
    return label.setFixedSize(label.width, label.height).setText('');
  });
  const first = labels[0];
  const step = first.height - first.padding.top - first.padding.bottom + first.lineSpacing;
  const width = Math.max(...labels.map(label => label.width));
  const height = first.height + (labels.length - 1) * step;

  function centerAt(x, y) {
    labels.forEach((label, index) => {
      label.setPosition(x - label.width / 2, y - height / 2 + index * step);
    });
  }

  function reveal(prefix) {
    const visible = prefix.split('\n');
    labels.forEach((label, index) => label.setText(visible[index] || ''));
  }

  return { labels, width, height, centerAt, reveal };
}
