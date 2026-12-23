function sky(canvas) {
  const c = canvas.getContext("2d");
  canvas.width = 2000;
  canvas.height = 560;
  c.scale(2, 2);
  let seed = 73;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function gradient(g, ...colors) {
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  }
  function circle(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.fillStyle = gradient(
    c.createRadialGradient(727, 235, 0, 727, 235, 490),
    "#ffd5bc",
    "#a577db",
    "#503c99",
    "#282359",
    "#151631",
  );
  c.fillRect(0, 0, 1000, 280);
  for (let i = 0; i < 640; i++) {
    let x = rand() * 1000,
      y = rand() * 230,
      r = rand();
    circle(x, y, r, "#ffffff99");
    if (r > 0.98) {
      c.fillStyle = "#fff";
      c.fillRect(x - 4, y, 8, 0.7);
      c.fillRect(x, y - 5, 0.7, 10);
    }
  }
  c.save();
  c.translate(745, 115);
  c.rotate(-0.32);
  function ring(start) {
    for (let i = 143; i < 202; i++) {
      c.beginPath();
      c.ellipse(0, 0, i, i * 0.153, 0, start, start + Math.PI);
      c.lineWidth = 0.6;
      c.strokeStyle =
        i > 185 && i < 192
          ? "transparent"
          : rand() > 0.45
            ? "#ffe6e9bb"
            : "#d5baff66";
      c.stroke();
    }
  }
  ring(Math.PI);
  c.save();
  circle(
    0,
    0,
    89,
    gradient(
      c.createLinearGradient(-50, -70, 60, 79),
      "#fff1d5",
      "#edb0cf",
      "#b082dc",
      "#684cb6",
      "#302468",
    ),
  );
  c.clip();
  for (let i = 0; i < 130; i++) {
    c.beginPath();
    c.ellipse(0, rand() * 260 - 170, 119, 40, 0, 0, Math.PI);
    c.lineWidth = rand() * 5;
    c.strokeStyle = rand() > 0.5 ? "#fff3ce13" : "#65328712";
    c.stroke();
  }
  c.restore();
  ring(0);
  c.restore();
  circle(
    508,
    79,
    14,
    gradient(
      c.createLinearGradient(498, 69, 515, 90),
      "#fee0ff",
      "#9274db",
      "#373078",
    ),
  );
  for (let [i, color] of [
    "#8963b0",
    "#604494",
    "#392d72",
    "#231d50",
    "#100f29",
  ].entries()) {
    let y = 0;
    c.beginPath();
    c.moveTo(0, 280);
    for (let x = 0; x <= 1002; x += 2) {
      if (x % 38 === 0) y = rand() * 32;
      let h =
        196 +
        i * 18 -
        42 * Math.abs(Math.sin(x / 150 + i * 0.55)) -
        y * Math.sin((Math.PI * (x % 38)) / 38) +
        rand() * 4;
      if (i == 4)
        h =
          268 -
          48 * Math.exp(-(((x - 840) / 89) ** 2)) -
          12 * Math.sin(x / 47) +
          rand() * 3;
      c.lineTo(x, h);
    }
    c.lineTo(1002, 280);
    c.fillStyle = color;
    c.fill();
  }
  c.fillStyle = "#141128";
  c.fillRect(856, 168, 2, 75);
  c.fillStyle = "#ffb8cd";
  c.fill(new Path2D("M858 169q8 -4 16 0t15 0v15q-7 4 -15 0t-16 0Z"));
  c.fillStyle = "#15112c";
  c.fill(
    new Path2D("M817 194h15l6 19-4 2-3-9 2 22h-5l-4-13-3 13h-6l3-23-4 9-4-2Z"),
  );
  circle(824, 188, 8, "#17132d");
  c.fillStyle = gradient(
    c.createLinearGradient(0, 0, 580, 0),
    "#13142cf7",
    "#171531bb",
    "#17153100",
  );
  c.fillRect(0, 0, 580, 280);
}
