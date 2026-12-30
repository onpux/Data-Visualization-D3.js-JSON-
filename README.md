# Data Visualization (D3.js + JSON)

This project demonstrates modern data visualization techniques using D3.js and JSON data sources. It is designed for building interactive, animated, and insightful visualizations for educational and professional purposes.

## Capabilities
- Create interactive charts (bar, scatter, maps, trees)
- Work with JSON data and APIs
- Animations and transitions with SVG

## Suggested Projects
- **Global Temperature Line Chart**: Visualize the evolution of global temperature over time with an interactive line chart.
- **Time Usage Heatmap**: Build a heatmap to display activity or usage by hour and day, similar to GitHub's contribution graph.
- **World Population or GDP Visualization**: Show the distribution of world population or GDP per capita by country using maps or other visual encodings.

---

Perfect for learning, teaching, and demonstrating data visualization concepts with D3.js. You can adapt and expand these projects to fit your own datasets and creative ideas.

## Security and verification

D3 is loaded as version `7.9.0` with SRI; the meta CSP permits that script,
same-origin assets, and the remote CSV host used by the demo. There are no
inline scripts. The page requests
`https://raw.githubusercontent.com/plotly/datasets/master/2011_us_ag_exports.csv`
(the `master` branch); the fetched rows are currently not used for the chart,
which uses illustrative local values instead. The remote host can observe
visits, and the demo is not a validated data product.

Run the static HTML security checks with:

```bash
python -m unittest discover -s tests -v
```

These checks validate markup and CSP attributes; they do not exercise D3
rendering or browser-enforced policy behavior.
