import './styles.css'
import * as d3 from 'd3'

const fisherColor = '#e87722'
const otherColor  = '#aaa'

// 1. ACCESS DATA
const data = await d3.csv('data/wall_contracts.csv', d => ({
  fy: +d.fy,
  era: d.era,
  vendor: d.vendor,
  amount_millions: +d.amount_millions,
  fisher: d.fisher === 'true',
  description: d.description
}))

// 2. DRAW CANVAS
const margin = { top: 90, right: 40, bottom: 60, left: 70 }
const width  = 960 - margin.left - margin.right
const height = 600 - margin.top  - margin.bottom

const svg = d3.select('svg')
  .attr('width',  width  + margin.left + margin.right)
  .attr('height', height + margin.top  + margin.bottom)

const chart = svg.append('g')
  .attr('transform', `translate(${margin.left}, ${margin.top})`)

// 3. X AXIS
const xScale = d3.scaleLinear()
  .domain([2016.5, 2025.8])
  .range([0, width])

chart.append('g')
  .attr('transform', `translate(0, ${height})`)
  .call(d3.axisBottom(xScale).tickFormat(d => `FY${d}`).ticks(8))
  .call(g => g.select('.domain').remove())
  .call(g => g.selectAll('text').attr('font-family', 'Inter').attr('font-size', '0.88em'))

// 4. Y AXIS
const yMax = d3.max(data, d => d.amount_millions)
const yScale = d3.scaleLinear()
  .domain([0, yMax * 1.15])
  .range([height, 0])

chart.append('g')
  .call(d3.axisLeft(yScale).tickFormat(d => {
    if (d === 0) return '$0'
    if (d >= 1000) return `$${d / 1000}B`
    return `$${d}M`
  }).ticks(6))
  .call(g => g.select('.domain').remove())
  .call(g => g.selectAll('text').attr('font-family', 'Inter').attr('font-size', '0.88em'))

// unit note — pinned to top-left inside chart area
chart.append('text')
  .attr('x', 2)
  .attr('y', 14)
  .attr('text-anchor', 'start')
  .attr('font-family', 'Inter')
  .attr('font-size', '0.72em')
  .attr('fill', '#bbb')
  .text('↑ value of contract award')

// gridlines
chart.append('g')
  .call(d3.axisLeft(yScale).ticks(6).tickSize(-width).tickFormat(''))
  .call(g => g.select('.domain').remove())
  .call(g => g.selectAll('line').attr('stroke', 'rgba(42,37,32,0.07)'))

// 5. ERA PORTRAITS
const defs = svg.append('defs')


const bR = 30
defs.append('clipPath').attr('id', 'clip-bust')
  .append('circle').attr('r', bR)

const eraRegions = [
  { label: 'TRUMP 1', midX: (xScale(2016.5) + xScale(2021.5)) / 2, img: 'trump1', scale: 1   },
  { label: 'BIDEN',   midX: (xScale(2021.5) + xScale(2024.5)) / 2, img: 'biden',  scale: 1   },
  { label: 'TRUMP 2', midX: (xScale(2024.5) + xScale(2025.8)) / 2, img: 'trump2', scale: 1   },
]

eraRegions.forEach(({ label, midX, img, scale }) => {
  const gx = margin.left + midX
  const gy = margin.top - 46
  const g = svg.append('g').attr('transform', `translate(${gx}, ${gy})`)
  const s = bR * scale

  g.append('image')
    .attr('href', `./images/${img}.jpg`)
    .attr('x', -s).attr('y', -s)
    .attr('width', s * 2).attr('height', s * 2)
    .attr('clip-path', 'url(#clip-bust)')
    .attr('preserveAspectRatio', 'xMidYMid slice')

  g.append('circle').attr('r', bR)
    .attr('fill', 'none')
    .attr('stroke', 'rgba(42,37,32,0.18)')
    .attr('stroke-width', 1)

  g.append('text')
    .attr('y', bR + 13)
    .attr('text-anchor', 'middle')
    .attr('font-family', 'Inter')
    .attr('font-size', '0.62em')
    .attr('letter-spacing', '0.1em')
    .attr('fill', '#9a8878')
    .text(label)
})

// Era dividers
;[2021.5, 2024.5].forEach(x => {
  chart.append('line')
    .attr('x1', xScale(x)).attr('x2', xScale(x))
    .attr('y1', 0).attr('y2', height)
    .attr('stroke', 'rgba(42,37,32,0.18)')
    .attr('stroke-width', 1)
    .attr('stroke-dasharray', '4 3')
})

// 6. DRAW DOTS — gray first, Fisher on top
chart.selectAll('.dot-bg')
  .data(data.filter(d => !d.fisher))
  .join('circle')
  .classed('dot-bg', true)
  .attr('cx', d => xScale(d.fy))
  .attr('cy', d => yScale(d.amount_millions))
  .attr('r', 6)
  .attr('fill', otherColor)
  .attr('opacity', 0.55)
  .attr('stroke', 'rgba(255,255,255,0.8)')
  .attr('stroke-width', 1)

chart.selectAll('.dot-fisher')
  .data(data.filter(d => d.fisher))
  .join('circle')
  .classed('dot-fisher', true)
  .attr('cx', d => xScale(d.fy))
  .attr('cy', d => yScale(d.amount_millions))
  .attr('r', 9)
  .attr('fill', fisherColor)
  .attr('stroke', 'rgba(255,255,255,0.9)')
  .attr('stroke-width', 2)

// Biden gap annotation
const bidenMidX = (xScale(2021.5) + xScale(2024.5)) / 2
const bidenG = chart.append('g')
  .attr('transform', `translate(${bidenMidX}, ${height * 0.65})`)

bidenG.append('text')
  .attr('text-anchor', 'middle')
  .attr('font-family', 'Inter')
  .attr('font-weight', '600')
  .attr('font-size', '0.75em')
  .attr('fill', '#aaa')
  .text('Freeze')

bidenG.append('text')
  .attr('text-anchor', 'middle')
  .attr('font-family', 'Inter')
  .attr('font-size', '0.68em')
  .attr('fill', '#bbb')
  .attr('dy', '1.4em')
  .text('Biden halts new awards on day one *')

bidenG.append('text')
  .attr('text-anchor', 'middle')
  .attr('font-family', 'Inter')
  .attr('font-size', '0.65em')
  .attr('fill', '#ccc')
  .attr('dy', '2.7em')
  .text('No Fisher contracts, FY2022–2024')


// 7. ANNOTATIONS — headline + subheadline
const fisherLabels = [
  {
    fy: 2020, amount: 962.9,
    headline: '$963 million',
    sub1: '42 miles of primary barrier',
    sub2: 'Peak of Trump 1 — Tucson, AZ',
    anchor: 'end', dx: -16, dy: -18
  },
  {
    fy: 2025, amount: 1225.3,
    headline: '$1.23 billion',
    sub1: "Fisher's biggest single award",
    sub2: 'Fisher returns — El Centro, CA',
    anchor: 'end', dx: -16, dy: -18
  },
]

fisherLabels.forEach(({ fy, amount, headline, sub1, sub2, anchor, dx, dy }) => {
  const cx = xScale(fy)
  const cy = yScale(amount)

  chart.append('line')
    .attr('x1', cx - 9).attr('y1', cy - 5)
    .attr('x2', cx + dx).attr('y2', cy + dy + 10)
    .attr('stroke', fisherColor)
    .attr('stroke-width', 0.75)
    .attr('opacity', 0.4)

  const g = chart.append('g')
    .attr('transform', `translate(${cx + dx}, ${cy + dy})`)

  g.append('text')
    .attr('text-anchor', anchor)
    .attr('font-family', 'Inter')
    .attr('font-weight', '700')
    .attr('font-size', '0.82em')
    .attr('fill', fisherColor)
    .text(headline)

  g.append('text')
    .attr('text-anchor', anchor)
    .attr('font-family', 'Inter')
    .attr('font-size', '0.68em')
    .attr('fill', '#666')
    .attr('dy', '1.3em')
    .text(sub1)

  g.append('text')
    .attr('text-anchor', anchor)
    .attr('font-family', 'Inter')
    .attr('font-size', '0.68em')
    .attr('fill', '#999')
    .attr('dy', '2.5em')
    .text(sub2)
})

// 8. LEGEND
const legendItems = [
  { label: 'FISHER SAND & GRAVEL', color: fisherColor, r: 6 },
  { label: 'OTHER CONTRACTOR',     color: otherColor,  r: 4 },
]

const legend = svg.append('g')
  .attr('transform', `translate(${margin.left + width - 320}, ${margin.top + height + 46})`)

legendItems.forEach((item, i) => {
  const g = legend.append('g').attr('transform', `translate(${i * 170}, 0)`)
  g.append('circle').attr('r', item.r).attr('fill', item.color)
  g.append('text')
    .attr('x', 11).attr('y', 4)
    .attr('font-family', 'Inter').attr('font-size', '0.62em')
    .attr('letter-spacing', '0.05em').attr('fill', '#555')
    .text(item.label)
})

