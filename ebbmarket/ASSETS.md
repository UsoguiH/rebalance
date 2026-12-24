# Ebbmarket asset slots

Drop a file at the path shown and it replaces the built-in version on the next start. Leave a slot empty and the
game builds that object itself. File names are case-sensitive.

**Rules for every model**

- Format: binary glTF (`.glb`), PBR metallic-roughness, no Draco or KTX2 compression.
- Scale: 1 unit = 1 metre. Apply transforms before exporting.
- Facing: the front looks along **+Z**, up is **+Y**.
- Origin: on the ground, centred under the object, unless the table says otherwise.
- Supplied models receive the same sun shadows, bounce light and haze as everything else.

## Working now (Milestone 1)

### Surface textures: `public/assets/textures/`

| File | Contents |
|---|---|
| `<surface>_color.png` or `.jpg` | Colour, sRGB |
| `<surface>_nro.png` | Red and green: normal X and Y (OpenGL, green up). Blue: roughness. Alpha: occlusion |

Square and tileable, 1024 px. Each can be supplied alone. `<surface>` is one of the names below; the number is the
width in metres that one repeat covers.

| Surface | Metres | Surface | Metres | Surface | Metres |
|---|---|---|---|---|---|
| `plaster` | 3.2 | `stone` | 2.4 | `organic` | 0.6 |
| `brick` | 1.5 | `dirt` | 2.7 | `brass` | 0.7 |
| `planks` | 1.8 | `cobble` | 2.2 | `iron` | 0.9 |
| `beam` | 1.1 | `tile` (roof) | 1.8 | `glass` | 1.1 |
| `paint` | 1.7 | `rope` | 0.16 | `mud` | 5.0 |
| `corrugated` | 1.52 | `wicker` | 0.5 | `straw` | 0.7 |
| `canvas` | 0.9 | `ceramic` | 0.8 | `paintwood` | 1.1 |
| `knit` | 0.17 | `waxed` | 0.7 | | |

### Street props: `public/assets/props/`

No animations. Sizes are the built-in version's width × height × depth in metres; match them so that stacks and
tables still line up. Keep each model under about 3,000 triangles, since some are repeated more than 100 times.

| File | Size (m) | Origin |
|---|---|---|
| `barrel.glb` | 0.68 × 0.92 × 0.68 | stands on the origin |
| `barrelOpen.glb` | 0.66 × 0.87 × 0.66 | stands on the origin |
| `tub.glb` | 0.74 × 0.42 × 0.74 | stands on the origin |
| `crate.glb` | 0.66 × 0.48 × 0.50 | stands on the origin |
| `crateLong.glb` | 1.09 × 0.36 × 0.46 | stands on the origin |
| `crateTall.glb` | 0.64 × 0.84 × 0.64 | stands on the origin |
| `crateProduce.glb` | 0.66 × 0.28 × 0.46 | stands on the origin |
| `crateGourd.glb` | 0.74 × 0.35 × 0.50 | stands on the origin |
| `crateBottles.glb` | 0.56 × 0.35 × 0.40 | stands on the origin |
| `crateBroken.glb` | 1.42 × 0.52 × 1.28 | stands on the origin |
| `basket.glb` | 0.60 × 0.38 × 0.59 | stands on the origin |
| `basketTall.glb` | 0.50 × 0.86 × 0.49 | stands on the origin |
| `basketProduce.glb` | 0.64 × 0.42 × 0.63 | stands on the origin |
| `basketFish.glb` | 0.74 × 0.17 × 0.73 | stands on the origin |
| `eelTrap.glb` | 0.80 × 0.43 × 0.38 | stands on the origin |
| `crabPot.glb` | 0.66 × 0.38 × 0.46 | stands on the origin |
| `amphora.glb` | 0.42 × 0.75 × 0.39 | stands on the origin |
| `jarSquat.glb` | 0.42 × 0.35 × 0.41 | stands on the origin |
| `jarTall.glb` | 0.50 × 0.85 × 0.49 | stands on the origin |
| `potStack.glb` | 0.60 × 0.38 × 0.35 | stands on the origin |
| `bottles.glb` | 0.68 × 0.34 × 0.15 | stands on the origin |
| `sack.glb` | 0.56 × 0.72 × 0.43 | stands on the origin |
| `sackOpen.glb` | 0.61 × 0.50 × 0.46 | stands on the origin |
| `sackPile.glb` | 1.38 × 0.62 × 0.95 | stands on the origin |
| `clothRolls.glb` | 0.72 × 0.38 × 0.98 | stands on the origin |
| `clothBolts.glb` | 0.57 × 0.34 × 0.34 | stands on the origin |
| `ropeCoil.glb` | 0.88 × 0.26 × 0.54 | stands on the origin |
| `netHeap.glb` | 1.16 × 0.44 × 0.81 | stands on the origin |
| `floats.glb` | 0.29 × 1.50 × 0.18 | stands on the origin |
| `lantern.glb` | 0.18 × 0.37 × 0.18 | stands on the origin |
| `lanternDead.glb` | 0.18 × 0.37 × 0.18 | stands on the origin |
| `lampPost.glb` | 0.82 × 3.30 × 0.29 | stands on the origin |
| `tableLamp.glb` | 0.17 × 0.42 × 0.17 | stands on the origin |
| `balance.glb` | 0.65 × 0.50 × 0.20 | stands on the origin |
| `stool.glb` | 0.36 × 0.46 × 0.36 | stands on the origin |
| `bench.glb` | 1.40 × 0.44 × 0.34 | stands on the origin |
| `chair.glb` | 0.42 × 0.95 × 0.46 | stands on the origin |
| `table.glb` | 1.62 × 0.80 × 0.78 | stands on the origin |
| `trestle.glb` | 2.08 × 0.83 × 0.72 | stands on the origin |
| `handcart.glb` | 2.17 × 0.88 × 1.13 | stands on the origin |
| `wheel.glb` | 0.80 × 0.79 × 0.26 | stands on the origin |
| `ladder.glb` | 0.49 × 3.00 × 0.06 | stands on the origin |
| `broom.glb` | 0.24 × 1.45 × 0.10 | stands on the origin |
| `oars.glb` | 0.43 × 2.50 × 0.27 | stands on the origin |
| `anchor.glb` | 0.94 × 1.14 × 0.32 | stands on the origin |
| `bell.glb` | 0.78 × 1.02 × 0.44 | stands on the origin |
| `bucket.glb` | 0.30 × 0.38 × 0.28 | stands on the origin |
| `ledgers.glb` | 0.31 × 0.27 × 0.25 | stands on the origin |
| `fishRack.glb` | 2.10 × 1.76 × 0.74 | stands on the origin |
| `chest.glb` | 0.71 × 0.49 × 0.45 | stands on the origin |
| `cage.glb` | 0.40 × 0.61 × 0.40 | stands on the origin |
| `buoy.glb` | 0.66 × 1.26 × 0.65 | stands on the origin |
| `washbasin.glb` | 0.48 × 0.85 × 0.48 | stands on the origin |
| `tileStack.glb` | 0.52 × 0.28 × 0.32 | stands on the origin |
| `pipes.glb` | 1.90 × 0.39 × 0.43 | stands on the origin |
| `bollard.glb` | 0.98 × 0.65 × 0.48 | stands on the origin |
| `tankSmall.glb` | 1.29 × 1.79 × 1.20 | stands on the origin |
| `planter.glb` | 0.73 × 0.98 × 0.73 | stands on the origin |
| `boat.glb` | 3.80 × 0.64 × 1.29 | stands on the origin |
| `aFrame.glb` | 0.57 × 0.94 × 0.37 | stands on the origin |
| `drum.glb` | 0.58 × 0.86 × 0.58 | stands on the origin |
| `drumBlue.glb` | 0.58 × 0.86 × 0.58 | stands on the origin |
| `brazier.glb` | 0.49 × 0.68 × 0.47 | stands on the origin |
| `salvage.glb` | 0.73 × 0.36 × 0.27 | stands on the origin |
| `helmet.glb` | 0.50 × 0.48 × 0.50 | stands on the origin |
| `sluiceValve.glb` | 0.46 × 0.80 × 0.46 | stands on the origin |
| `hangingCoat.glb` | 1.00 × 1.14 × 0.19 | hangs from the origin |
| `pansHanging.glb` | 1.20 × 0.48 × 0.07 | hangs from the origin |
| `pebble.glb` | 0.10 × 0.05 × 0.08 | stands on the origin |
| `straw.glb` | 0.39 × 0.02 × 0.51 | stands on the origin |
| `scrap.glb` | 0.22 × 0.05 × 0.15 | stands on the origin |
| `chip.glb` | 0.19 × 0.01 × 0.12 | stands on the origin |
| `shell.glb` | 0.10 × 0.03 × 0.08 | stands on the origin |
| `cobbleLoose.glb` | 0.18 × 0.12 × 0.13 | stands on the origin |

### Townspeople: `public/assets/characters/`

`townsfolk_01.glb` to `townsfolk_08.glb`, connected since Milestone 3. Each file present takes the place of every eighth
person (file 01 the 1st, 9th, 17th and so on); the rest stay as built. 1.5 to 1.85 m tall, humanoid skeleton as below, one
material and at most 6,000 triangles each, since up to six copies are drawn.

| Clip | | Played when |
|---|---|---|
| `idle` | required, loop | standing, and in place of any clip a model lacks |
| `walk` | required, loop, 1.3 m/s | walking; its speed follows the ground |
| `carry` | loop, 1.3 m/s | walking with a load |
| `talk`, `haggle`, `sweep`, `lean`, `sit`, `hang_washing`, `look_at_goods` | loop | at that trade. `sit` also serves dice, nets and the washtub |
| `step_aside` | once | giving way to Oda |

Where each person goes, whom they avoid and what they carry is still decided by the game. Loads are drawn at the built-in
hands, so a `carry` clip should hold them near the chest.

### Sounds: `public/assets/audio/`

`<name>.ogg` (or `.mp3`, `.wav`) replaces the built-in noise of that name. Mono, peaks near -2 dB, no silence at the start.
Numbered names are variations picked at random; replace any or all.

| Loops | |
|---|---|
| `wind`, `windB` | 4 to 20 s, seamless; the game adds the gusts |
| `murmur`, `murmurB` | a crowd at a distance, no clear words |
| `talk0` to `talk3` | one person talking, with pauses |
| `water`, `fire`, `lamp` | against the quay, coals, a lamp's hiss |

| Single noises | |
|---|---|
| `cobble_1` to `_5`, `dirt_1` to `_5`, `wet_1` to `_5`, `flags_1` to `_5` | one footstep on each ground |
| `cloth_1` to `_4`, `broom_1` to `_3`, `tap_1` to `_3`, `clink_1` to `_3`, `dice_1` to `_2`, `splash_1` to `_3` | work and clothes |
| `call_1` to `_6`, `laugh_1` to `_4` | voices; odd numbers are deep, even ones higher |
| `gull_1` to `_5`, `flap_1` to `_3`, `creak_1` to `_3`, `bell_1`, `buoy_1` | harbour |

## Reserved for later milestones

These names are fixed now so that models can be prepared, but **nothing reads them yet**. Each is connected in the
milestone shown. Animation names are exact, lower case. Clips marked *loop* must loop cleanly, and movement clips are
made in place (no root motion). `r` in the last column means the clip is required; the rest fall back to procedural motion.

### Characters: `public/assets/characters/`

Humanoid skeleton, bone names as in Mixamo without the prefix (`Hips`, `Spine`, `Spine1`, `Spine2`, `Neck`, `Head`,
`LeftShoulder`, `LeftArm`, `LeftForeArm`, `LeftHand`, `LeftUpLeg`, `LeftLeg`, `LeftFoot`, `LeftToeBase`, and the same for `Right`).

| File | Milestone | Size | Animations |
|---|---|---|---|
| `oda.glb` | 2 | 1.68 m tall | `idle` r loop, `walk` r loop (1.6 m/s), `jog` r loop (3.8), `sprint` r loop (6.2), `start`, `stop`, `turn_left`, `turn_right`, `adjust_strap`, `glance`, `attack_light_1` r, `attack_light_2`, `attack_heavy` r, `dodge` r, `hit` r, `fall` r, `pick_up`, `sled_ride` loop, `shop_place`, `shop_weigh` |
| `oda_pack.glb` | 2 | 0.45 × 0.6 × 0.3 m, origin at the shoulder straps | shape key `fill` from 0 empty to 1 full |
| `customer_01.glb` to `customer_06.glb` | 7 | 1.5 to 1.85 m tall | `idle` r loop, `walk` r loop, `browse` loop, `inspect`, `offer` r, `hesitate`, `accept` r, `refuse` r |

`oda.glb` and `oda_pack.glb` are connected now. She faces +Z and stands on y=0. The game reads `idle`, `walk`, `jog`, `sprint` and `dodge`;
`attack_light_1`, `attack_light_2`, `attack_heavy`, `hit` and `fall` are played in the bathhouse; the rest are used from the milestones that need them. The pack hangs from `Spine2`.
The two weapon files and `tileback.glb` are connected too. A supplied Tileback is only the picture: the built one still decides, moves and is hit underneath, so blows land where the built body is.
The Chimer and the Drain Keeper are in the game with built-in models; their slots are not read yet.

### Creatures: `public/assets/creatures/`

| File | Milestone | Size | Animations |
|---|---|---|---|
| `tileback.glb` | 4 | 1.4 m wide, about 2 m tall standing, back flush with y=0.04 when hidden | `hidden` r loop, `reveal` r, `walk` r loop, `attack_claw` r, `attack_slam`, `hit` r, `stagger`, `die` r |
| `chimer.glb` | 10 | 2.6 m long, body along Z | `swim` r loop, `listen` r loop, `ring` r, `lunge` r, `hit` r, `die` r |
| `drain_keeper.glb` | 10 | 4.5 m tall | `idle` r loop, `walk` r loop, `swing_chain` r, `slam` r, `open_valve` r, `close_valve` r, `hit`, `stagger` r, `die` r |

### Equipment, sled and shop

| File | Milestone | Size and origin | Animations |
|---|---|---|---|
| `weapons/salvage_pole.glb` | 4 | 1.9 m long along +Y, origin at the rear hand | none |
| `weapons/pry_blade.glb` | 4 | 0.55 m long along +Y, origin at the grip | none |
| `sled/sled.glb` | 6 | 3.4 × 1.0 × 2.2 m, three runners touching y=0; nodes `runner_front`, `runner_left`, `runner_right`, `mast`, `seat`, `cargo` | none, moved by physics |
| `sled/sail.glb` | 6 | 3.2 m tall, origin at the foot of the mast | shape key `belly` from 0 slack to 1 full |
| `shop/scales.glb` | 7 | 0.5 m tall; nodes `beam`, `pan_left`, `pan_right` | none, tilted by the game |
| `items/item_01.glb` to `items/item_16.glb` | 7 | Real size, 0.1 to 0.7 m | none |
| `dungeon/<room>_<nn>.glb` | 4, 5 | Doorways 2.4 m wide at the edges of a 4 m grid | none |

## Pictures in front of the game

`board`, `board-mask` and `chart` in `src/front/art` were made for this project by the programs in `tools/chart`: a traced board and a drawn sheet. `still-tall` and `still-wide` are the game's own street, taken with `sh tools/still.sh`; they stand in while it loads. Take them again whenever the street or the signpost changes. No stock pictures, samples or recordings.
Type: the titles and figures on screen are our own, drawn by `tools/glyph/cut.py`. Saira Semi Condensed, Reenie Beanie on the harbour map, and Almendra and Grenze on the painted signs are under the SIL Open Font License, from the `@fontsource` packages. All icons are drawn for this project in `src/ui/icons.ts`.
