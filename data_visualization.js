(function () {
  "use strict";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function addRow(tableId, values) {
    const row = document.createElement("tr");
    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = String(value);
      row.appendChild(cell);
    });
    document.querySelector("#" + tableId + " tbody").appendChild(row);
  }

  function validateRows(rows) {
    if (!rows.length) throw new Error("Synthetic dataset is empty");
    rows.forEach((row) => {
      if (!row.country || !/^\d{4}$/.test(row.year) || !Number.isFinite(row.value)) {
        throw new Error("Invalid synthetic dataset type");
      }
    });
  }

  function renderTooltip(svg, position, text) {
    const tooltip = svg.append("g").attr("class", "keyboard-tooltip");
    tooltip.append("rect").attr("x", position.x - 65).attr("y", position.y - 35).attr("width", 130).attr("height", 28).attr("fill", "#fff").attr("stroke", "#111");
    tooltip.append("text").attr("x", position.x).attr("y", position.y - 17).attr("text-anchor", "middle").text(text);
  }

  fetch("data/illustrative_exports.csv", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Could not load local synthetic dataset");
      return response.text();
    })
    .then((text) => {
      const lines = text.trim().split(/\r?\n/);
      const headers = lines.shift().split(",");
      return lines.map((line) => {
        const values = line.split(",");
        const row = {};
        headers.forEach((header, index) => { row[header] = values[index].trim(); });
        return {
          country: row.country,
          year: row.year,
          value: Number(row.value)
        };
      });
    })
    .then((rows) => {
      validateRows(rows);

      const svg = d3.select("#wage-chart");
      const margin = { top: 30, right: 30, bottom: 45, left: 60 };
      const width = 700 - margin.left - margin.right;
      const height = 350 - margin.top - margin.bottom;
      const g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");
      const x = d3.scaleLinear().domain(d3.extent(rows, (d) => Number(d.year))).range([0, width]);
      const y = d3.scaleLinear().domain([0, d3.max(rows, (d) => d.value) * 1.15]).range([height, 0]);
      g.append("g").attr("transform", "translate(0," + height + ")").call(d3.axisBottom(x).tickFormat((d) => String(Math.round(d))));
      g.append("g").call(d3.axisLeft(y));

      const countries = Array.from(new Set(rows.map((d) => d.country)));
      const color = d3.scaleOrdinal().domain(countries).range(["#6b3fa0", "#256d85", "#1f7a5a"]);
      countries.forEach((country) => {
        const series = rows.filter((d) => d.country === country).sort((a, b) => Number(a.year) - Number(b.year));
        g.append("path").datum(series).attr("fill", "none").attr("stroke", color(country)).attr("stroke-width", 3)
          .attr("d", d3.line().x((d) => x(Number(d.year))).y((d) => y(d.value)));
      });

      g.selectAll("circle")
        .data(rows).enter().append("circle")
        .attr("cx", (d) => x(Number(d.year))).attr("cy", (d) => y(d.value)).attr("r", 7)
        .attr("fill", (d) => color(d.country)).attr("tabindex", 0).attr("role", "button")
        .attr("aria-label", (d) => d.country + ", " + d.year + ", illustrative index " + d.value)
        .on("focus mouseenter", function (event, d) {
          d3.select(this).attr("stroke", "#111").attr("stroke-width", 3);
          renderTooltip(svg, { x: x(Number(d.year)) + margin.left, y: y(d.value) + margin.top }, d.country + ": " + d.value);
        })
        .on("blur mouseleave", function () {
          d3.select(this).attr("stroke", null);
          svg.selectAll(".keyboard-tooltip").remove();
        });

      rows.forEach((d) => addRow("wage-table", [d.country, d.year, d.value]));
      renderHeatmap();
      renderBars();
    })
    .catch((error) => {
      const message = document.createElement("p");
      message.textContent = error.message;
      message.setAttribute("role", "alert");
      document.getElementById("project1").appendChild(message);
    });

  function renderHeatmap() {
    const activity = [];
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        activity.push({ day: day, hour: hour, value: (day * 3 + hour * 2) % 8 });
      }
    }
    const cell = 22;
    const margin = { top: 30, left: 60 };
    const svg = d3.select("#heatmap-container").append("svg").attr("viewBox", "0 0 650 260").attr("role", "img").attr("aria-label", "Synthetic activity heatmap");
    const color = d3.scaleSequential(d3.interpolateYlGnBu).domain([0, 7]);
    svg.selectAll("rect").data(activity).enter().append("rect")
      .attr("x", (d) => margin.left + d.hour * cell).attr("y", (d) => margin.top + d.day * cell)
      .attr("width", cell - 2).attr("height", cell - 2).attr("fill", (d) => color(d.value))
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", (d) => "Day " + d.day + ", hour " + d.hour + ", " + d.value + " actions")
      .on("focus mouseenter", function () { d3.select(this).attr("stroke", "#111").attr("stroke-width", 2); })
      .on("blur mouseleave", function () { d3.select(this).attr("stroke", null); });
    activity.forEach((d) => addRow("heatmap-table", [d.day, d.hour, d.value]));
  }

  function renderBars() {
    const data = [
      { category: "Illustrative A", value: 320 },
      { category: "Illustrative B", value: 290 },
      { category: "Illustrative C", value: 250 }
    ];
    const svg = d3.select("#food-bar-chart");
    const margin = { top: 30, right: 30, bottom: 60, left: 60 };
    const width = 700 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
    const g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");
    const x = d3.scaleBand().domain(data.map((d) => d.category)).range([0, width]).padding(0.25);
    const y = d3.scaleLinear().domain([0, d3.max(data, (d) => d.value) * 1.15]).range([height, 0]);
    g.append("g").attr("transform", "translate(0," + height + ")").call(d3.axisBottom(x));
    g.append("g").call(d3.axisLeft(y));
    g.selectAll("rect").data(data).enter().append("rect")
      .attr("x", (d) => x(d.category)).attr("y", (d) => y(d.value)).attr("width", x.bandwidth())
      .attr("height", (d) => height - y(d.value)).attr("fill", "#6b3fa0")
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", (d) => d.category + ", illustrative value " + d.value)
      .on("focus mouseenter", function () { d3.select(this).attr("stroke", "#111").attr("stroke-width", 3); })
      .on("blur mouseleave", function () { d3.select(this).attr("stroke", null); });
    data.forEach((d) => addRow("food-table", [d.category, d.value]));
  }
})();
