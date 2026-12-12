# Ashfall full-game design plan

## The playable starting point

The repeater demo ends when the landing beacon receives a reply. It establishes how one person, one gate and one local weather change can make a decision legible. The two field reports resolve that mission.

The demo stores a versioned checkpoint and an ordered history. Each record contains an event type, a stable ID within the opening map, its value and elapsed play time. The journal, route gate and weather read the saved engineer decision. Crossings, first engagements, supply pickups, breaker repairs and completed objectives have their own records. A checkpoint also captures health, ammunition and hostile state. Restart creates a fresh record.

## Proposed campaign rules

Carry the opening history across chapters. Give map content globally stable IDs before adding new maps. Preserve the sequence of irreversible decisions and first encounters. Count repeated actions once per encounter so a player cannot manufacture trust by farming the same enemy. Save history and the active world together at each checkpoint. Migrate older schemas explicitly as new chapters introduce state.

| Evidence accumulated during play | Later, observable response |
|---|---|
| People rescued and promises kept | Named allies return, staff gates, repair bridges or offer an evacuation escort. |
| Infrastructure repaired and routes actually crossed | Restored stations light nearby streets. Supply crews use open crossings. A neglected crossing can become a hostile checkpoint. |
| First contact across several independent encounters | Repeated surprise attacks can draw patrols and tighten ambush formations. Open confrontations can draw reinforcements into exposed lanes. |
| Local restoration, aid and sustained hostility | Gradually blend sky, precipitation and ambient sound by district. Communicate important changes through movement, sound and text as well as color. |

Track relationships, infrastructure and enemy alert separately. A district can have loyal allies and dangerous patrols at the same time. A signal from an NPC, an opening gate or a visible patrol should reveal a consequence before a summary screen explains it.

## Finale design

The final instruction selects an operation. Prior events determine who can answer it, which infrastructure works and what the player must do. Derive objectives and lasting world outcomes from those facts. Give each outcome its own playable resolution and epilogue.

For a paired acceptance test, issue the same evacuation order twice with identical equipment. In the first run, a rescued engineer and a powered crossing allow a convoy escort. In the second, the bridge remains shut and isolated groups need a hazardous recovery operation. Verify different allies, traversal, survival outcomes and epilogues. Add mixed-history runs so helping one character never settles the entire campaign.

## Implementation sequence

1. Playtest the opening on desktop and Android. Measure time to the engineer, route comprehension, deaths, checkpoint recovery and total duration.
2. Prototype a second district against the same history records. Test each consequence near its cause and again after a save and reload.
3. Author cumulative encounter and relationship rules, then test conflicting and borderline histories.
4. Build and test finale operations after midgame consequences are readable. Run paired histories with the same final command, check deterministic reloads and verify that restart removes every prior consequence.
