// Keep the point aimed at the speaker and shift the attachment along the bubble edge.
export function drawSpeechTail(frame, tipX, tipY, baseY, halfWidth, leanDirection) {
  const baseX = tipX - leanDirection * (tipY - baseY) * 0.45;
  frame.fillTriangle(baseX - halfWidth, baseY, baseX + halfWidth, baseY, tipX, tipY);
  frame.strokeTriangle(baseX - halfWidth, baseY, baseX + halfWidth, baseY, tipX, tipY);
}
