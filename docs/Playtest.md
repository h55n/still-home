# First-night playtest

The opening call used to end with “daily call in kitchen”. From the doorway the player could see several roads and had no way to tell which led to the water pump. The journal now lets the player trace a walkable route to an available job. At a junction, the marks point along the next few steps. The camera can turn without changing their destination.

## Three ways to play

1. **Stay home.** Finish the radio call. Choose the exchange tray in J and give up a ration for a fitting. Finish the repair at the workbench before 20:00. This protects the house but leaves less food.
2. **Go for water.** Walk with the lamp off. Keep away from the watcher, then decide when to start the pump. Once the can is in hand, running for Flour Row is an option. Set it down with Q on open ground to free your hands. Recover it from an adjacent tile with Q.
3. **Keep a reserve.** Bring the can to the cistern with only one slot free. Two portions remain. Drink one with Q facing the sink, or put the can down and come back for it later.

## What the reference helped identify

Around 5–13 seconds, the forecourt, shop and road remain recognisable as the cutaway changes. Around 42–50 seconds, the green pool around the pumps and the straight railway corridor give the player clear landmarks. In Still Home the key landmark on the return trip is the porch light at Wren. Its location matters because the player cannot hold the torch and a full can together.

## Evidence and remaining work

The [Chrome run](../tests/play.mjs) uses a stepped clock. It includes a live watcher checkpoint for the loss and a separate checkpoint with the watcher already gone for the return trip. The [30-day driver](../tests/journey.mjs) traverses real tiles and handles the watcher before continuing the water route. It accelerates time between decisions.

The journal now starts the walk and stops before the interaction. The shortwave, tray and repair each require just one confirmation. The close camera shows the cottage interior, and the roof returns when the player walks outside on the near side. Permanent signs through Flour Row would help players who travel without a route. Forecourt performance on integrated graphics needs further work.
