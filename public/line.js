// A small production line. Only a worker at the bottleneck makes it faster.
const START = [
  { name: 'Work', seconds: 0.8, unit: 'a draft' },
  { name: 'CI', seconds: 0.7, unit: 'a check' },
  { name: 'Review', seconds: 3.2, unit: 'a review' },
  { name: 'Merge', seconds: 1.9, unit: 'a merge' },
]
const ARRIVAL = 1.05
const STEP = 0.1
const MOST_BOXES = 24
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const root = document.getElementById('line')
const report = document.getElementById('report')
const output = document.getElementById('output')
let stations, clock, nextArrival, merges

const nodes = START.map(({ name }, i) => {
  const node = document.createElement('div')
  node.className = 'station'
  node.innerHTML = `<div class="queue" aria-hidden="true"></div><div class="belt" aria-hidden="true"></div><h3><span class="light"></span>${name}</h3><p></p><button type="button">Add a worker<span class="unseen"> to ${name}</span></button>`
  node.querySelector('button').onclick = () => addWorker(i)
  root.append(node)
  return node
})

/** The slowest station for one pull request. It sets the pace, when it is slower than the arrivals. */
const slowest = () => stations.reduce((m, s, i) => (s.seconds / s.workers > stations[m].seconds / stations[m].workers ? i : m), 0)
const isBlocked = (i) => i === slowest() && stations[i].seconds / stations[i].workers > ARRIVAL

function reset() {
  stations = START.map((s) => ({ ...s, workers: 1, queue: 0, busy: [] }))
  clock = 0
  nextArrival = 0
  merges = []
  // Start in the middle of a normal day, with a queue that a visitor can see.
  for (let t = 0; t < 40; t += STEP) tick()
  report.textContent = 'Review is the bottleneck. Its queue grows, and the other stations wait.'
  draw()
}

function addWorker(i) {
  const before = slowest()
  const wasBlocked = isBlocked(before)
  stations[i].workers++
  if (!wasBlocked) report.textContent = 'The line already keeps up. One more worker changes nothing.'
  else if (i !== before) report.textContent = `Nothing got faster. ${stations[before].name} still blocks the line.`
  else {
    const now = slowest()
    if (!isBlocked(now)) report.textContent = 'The line keeps up with the arrivals now. The queues become empty.'
    else if (now === i) report.textContent = `${stations[i].name} is faster, but it still blocks the line.`
    else report.textContent = `${stations[i].name} is faster. Now the bottleneck is at ${stations[now].name}. This is normal: it always moves to the next station.`
  }
  draw()
}

function tick() {
  clock += STEP
  if (clock >= nextArrival) {
    stations[0].queue++
    nextArrival += ARRIVAL
  }
  stations.forEach((s, i) => {
    s.busy = s.busy.filter((end) => {
      if (end > clock) return true
      if (stations[i + 1]) stations[i + 1].queue++
      else merges.push(clock)
      return false
    })
    while (s.queue > 0 && s.busy.length < s.workers) {
      s.queue--
      s.busy.push(clock + s.seconds)
    }
  })
  merges = merges.filter((t) => t > clock - 20)
}

function draw() {
  stations.forEach((s, i) => {
    const queue = nodes[i].querySelector('.queue')
    const count = Math.min(MOST_BOXES, s.queue + s.busy.length)
    while (queue.children.length > count) queue.lastChild.remove()
    while (queue.children.length < count) {
      const box = queue.appendChild(document.createElement('div'))
      box.className = 'box'
      if (!still) box.animate([{ transform: 'translateX(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' })
    }
    nodes[i].classList.toggle('blocked', isBlocked(i))
    nodes[i].querySelector('p').textContent = `${s.queue} waiting, ${s.workers} worker${s.workers > 1 ? 's' : ''}`
  })
  output.textContent = Math.round(merges.length * 3)
}

document.getElementById('reset').onclick = reset
reset()

// Run only while a visitor can see the line.
let timer
new IntersectionObserver(([entry]) => {
  clearInterval(timer)
  root.classList.toggle('moves', entry.isIntersecting)
  if (entry.isIntersecting) timer = setInterval(() => { tick(); tick(); draw() }, 200)
}).observe(root)
