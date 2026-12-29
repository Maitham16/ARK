# ARK

Launch a three-ring generation ship with 480 people. Track the water, follow one family and see who gets off 1,000 years later.

[Full source](https://github.com/Maitham16/ARK/archive/refs/heads/main.zip) · [Starter from the film](https://github.com/Maitham16/ARK/archive/refs/tags/starter.zip)

## Start a voyage

Unzip the full source and open index.html in a WebGL 2 browser. No server, account or install is needed. The starter includes a styled shell and a local Three.js build. The working version is on main.

Use Node.js 20 or newer to run `node --test tests.cjs`. For the terminal experiments, run `node check.js 419`, `node check.js 420` and `node check.js 420 open`. Supply a whole year from 0 to 1000 and optionally open to connect the tanks from year 420.

## Experiments on Flight 17

1. Drag the ship to orbit, scroll to zoom, or select a ring. Windows show one light per occupied bed. The display is schematic. The rings rotate even with the simulation clock paused.
2. Select Before impact and advance a year. A leak drains 84% of Vale’s tank. Select First shortage for Vale. With the default filter and closed pipes, everyone is initially supplied. The first shortfall arrives in year 434.
3. At Arrival, choose Approach. Open the pipes and compare the totals. Changing a setting repeats the voyage at the same date. The new policy takes effect immediately after the accident.
4. In Vale select Trace family, then Founder. The longest surviving line here leads from passenger 189, a ten-year-old at launch, to passenger 6209, aged 19 at arrival. Both were assigned to the pump room.
5. Try 99.3% return, then 98.5%. Select Compare flights for both policies or Water ledger for the current year. Export CSV records 1,001 dates. Select the flight number to try a different initial crew.

| Nominal filter return | Arrivals with closed pipes | Arrivals with shared water |
| --- | ---: | ---: |
| 99.5% | 327 | 478 |
| 99.3% | 320 | 170 |
| 98.5% | 0 | 0 |

## Inside the model

Each ring has 160 beds, a tank and a greenhouse. One unit of water or food supports one passenger for a year. Population determines demand, and the full annual water draw must fit in the tank before the filter can return anything. Too few technicians lower the effective return. Growers, lighting and water determine harvests. Stewards reduce the extra risk of an early death under shortages. Crew age, retire and have children when beds are available. Each child records a single parent for tracing a line.

With sharing enabled the crew redistributes water in proportion to each ring’s population every year from the rupture onward. All other supplies stay local. The percentage served uses pre-birth, pre-death demand. Storage and transfers are rounded on screen. The ledger uses full precision. Random draws use the flight number, year, passenger or ring key and event type. Each ring has its own sequence of passenger keys. A changed birth history can change who receives a given draw.

The numbers describe fictional rules. Flight and the destination are automatic. No propulsion, energy, genetics or engineering feasibility is simulated. The presentation is an interactive model of scarcity and cooperation.

## Files

- voyage.js contains the model, ancestry and water budget.
- ship.js builds the ship and planet in Three.js.
- studio.js connects the instruments and controls.
- check.js and tests.cjs reproduce the experiments.

MIT. The bundled Three.js license is in assets.
