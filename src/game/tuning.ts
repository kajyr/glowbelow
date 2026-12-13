/**
 * Every tuning number in one place, so the first playtest can adjust them
 * without hunting through the code. Distances are world units (the squid is
 * about 1.3 units tall), times are seconds.
 */
export const TUNING = {
  squid: {
    topSpeed: 4.5,
    accelRate: 4.5, // how fast velocity eases toward the wanted velocity
    driftRate: 4, // how fast it glides to a stop with no input
    stopBelow: 0.12, // speed under which a drifting squid is at rest
    arriveRadius: 1.6, // slows down when this close to a touch target
    deadZone: 0.35, // hovers when the finger is this close
    radius: 0.55,
  },
  dash: {
    speed: 10, // the burst, about twice the squid's top speed
    boostTime: 0.35, // the top speed eases back down over this long
    cooldown: 1, // usable again after this (spec: about 1 s)
  },
  walls: {
    pushRate: 10, // how much of the penetration is removed per second
    slide: 0.85, // share of the into-wall velocity removed on contact
  },
  bump: {
    speedShare: 0.5, // more than half of top speed into a wall
    spinTime: 0.45,
    lockTime: 0.35, // control returns after this (spec: < 0.5 s)
    cooldown: 0.8,
    bounce: 0.45,
  },
  sparkles: {
    density: 0.02, // drifting sparkles per square unit of zone
    fallSpeed: 0.3,
    sway: 0.25,
    magnetRadius: 1.9, // about one squid-width plus the squid's own radius
    collectRadius: 0.55,
    magnetSpeed: 9,
    respawnMin: 1.5,
    respawnMax: 7.5, // spec: new sparkles within about 10 s
  },
  meter: {
    toFill: 15,
  },
  pulse: {
    cooldown: 1.0,
    smallReach: 3.6,
    bigReach: 10.8, // about 3x the small reach
    smallDuration: 0.7,
    bigDuration: 1.3,
    lightTime: 3.5, // how long the area stays lit after a pulse
  },
  hints: {
    moveFadeAfter: 1.0, // seconds of movement
    glowShowAfter: 30,
    idleReturn: 20,
  },
  dumbo: {
    followDistance: 1.8,
    speed: 4.2,
    catchUpDistance: 6,
    catchUpSpeed: 11,
    pointAfter: 2, // seconds of squid stillness
    stillSpeed: 0.35,
    gatherAfterPoint: 1.2, // dumbo starts gathering this long after pointing
    // Only sparkles in a box around the squid that stays inside the visible
    // screen, so the child always sees dumbo at work.
    gatherRangeX: 7,
    gatherRangeY: 4.5,
    gatherSpeed: 2.4, // slower than the squid's 4.5
    gatherReach: 0.6,
    gatherPause: 1.0, // the little bounce after each pickup
    gatherInterval: 2.0, // at least this long between pickups
  },
  jelly: {
    speed: 0.6, // the squid swims at 4.5
    /** The model is drawn at this scale; the shapes below already include it. */
    scale: 0.5,
    bellRadius: 0.8,
    /** Bell centre above the jelly's position (the bell opening). */
    bellLift: 0.25,
    /** Where the four arms hang, across the bell (matches the model). */
    arms: [-0.45, -0.15, 0.18, 0.48],
    armLength: 2.75,
    armRadius: 0.25,
    grace: 2, // seconds after a touch before another can spill
    spill: 5, // stars that spill on a touch
    pushRate: 6, // share of the overlap removed per second by the bell
    bounce: 5, // speed the squid bounces away at when it touches the jelly (a bit over top speed)
  },
  firefly: {
    perGroup: 6,
    groupRadius: 1.2, // a group hovers in a cloud this wide; a pulse reaching it makes it join
    // The swarm centre trails behind and a little below the squid.
    followDistance: 2.2,
    followDrop: 0.4,
    speed: 4.4,
    catchUpDistance: 6,
    catchUpSpeed: 11,
    cloudRadius: 1.1, // loose cloud around the swarm centre
    memberSpeed: 12, // top speed of one firefly: above the centre's catch-up speed, so none is left behind
    memberRate: 4, // how quickly a firefly turns toward its spot
    separation: 0.35, // fireflies push apart when closer than this
    swirlTime: 1.2, // the giggly swirl when a group joins
    shapeAfter: 2, // seconds of squid stillness before the swarm makes a shape
    stillSpeed: 0.35,
    // Shapes, in world units around the squid.
    arrowDistance: 2.2, // the arrow's middle, from the squid toward the unlit thing
    arrowLength: 2.6,
    starRadius: 2.0,
    heartRadius: 2.1,
  },
  rings: {
    hitRadius: 0.75, // the squid's centre inside this counts as swimming through the hoop
    push: 3.5, // extra speed along the swim when passing through
    regrow: 3, // a popped ring forms again after this (spec: within about 5 s)
    chainGap: 3, // passing the next ring within this long keeps the run of notes going
  },
  nautilus: {
    /** The model is drawn at this scale: about 1.5 times the squid. */
    scale: 0.85,
    // Bottom to top and back in a little over a minute, pauses included (the squid swims at 4.5).
    speed: 2.8,
    pauseTime: 3, // at the top and bottom of its path
    turnTime: 1.2, // easing into and out of a pause
    touchRadius: 1.1, // the shell, around its position
    meetTime: 2.5, // stops and looks at the squid when first met
    shedEvery: 0.8, // seconds between trail sparkles while it moves
    trailCap: 8, // never more trail sparkles than this at once
    trailLife: 10, // a trail sparkle counts toward the cap this long
    trailDrift: 0.35, // trail sparkles drift away behind it this fast
    callPause: 4, // waits this long at the squid's height when called
  },
  whaleFall: {
    songTime: 7, // the whale song; it cannot start again while playing
    runGap: 4, // passing the next rib within this long keeps a tail-to-head swim going
    bandAbove: 5, // a swim counts up to this far above the spine
    songGlow: 4, // the whole skeleton glows this long
  },
  giant: {
    /** The model is drawn at this scale: several times the squid. */
    scale: 1.5,
    turnDepth: 3, // mid-turn it drifts this far back, so its tail stays behind the play plane
    riseTime: 3.5, // from asleep behind the skull to hovering above it
    stirTime: 1.6, // a small pulse makes it stir this long
    boardRadius: 1.5, // touching the arm's tip within this boards
    rearm: 3.5, // after a ride, the squid must swim this far from the arm before it boards again
    rideSpeed: 11, // well over twice the squid's top speed
    rideEase: 1.5, // seconds to get up to speed, and the slow-down at the end
    returnDelay: 1.5, // waits at the top before sinking home
    returnSpeed: 18,
  },
  cuttlefish: {
    /** The model is drawn at this scale: about the squid's size. */
    scale: 0.55,
    flickerEvery: [3.5, 6] as const, // seconds between the disguise's wrong-colour flickers
    flickerTime: 0.8, // one flicker: two quick flashes of the wrong colour
    revealTime: 1.6, // swimming out of the garden with a flourish
    hoverAbove: 2.6, // its spot: this far above where it hid
    swimRadius: 4, // idle, it swims a lazy loop this wide around its spot
    swimSpeed: 0.35, // how fast it goes round the loop (radians per second)
    touchRadius: 1.4, // the squid touching it within this starts the colour game
    rearm: 3, // after a game, the squid swims this far away before touching starts another
    nearby: 10, // the colours it shows are on corals within this of its spot
    rounds: 3,
    cheerTime: 1.3, // a happy spin after a right coral, before the next colour
    wiggleTime: 0.6, // a wrong coral: a little wiggle
    cycleSpeed: 0.25, // colour cycling while it swims (hue turns per second)
  },
  glow: {
    // The soft glow switches itself off when play stays under this for this long.
    slowFps: 55,
    slowSeconds: 3,
  },
  abyss: {
    // How dark it is: the share of the usual light that reaches rocks, seabed and animals
    // (home at its darkest has 0.24), and what the lit garden adds to it.
    ambient: 0.07,
    gardenAmbient: 0.05,
    // Circles of light, in world units (the screen is about 16 x 11).
    strength: 1.7,
    halo: 0.065, // how much the water itself lights up inside a circle
    squidRadius: 3.6,
    squidStrength: 1.2, // on top of its usual light
    dumboRadius: 3.4,
    swarmRadius: [2, 5] as const, // with one group … with all five
    gardenRadius: 2.2,
    gardenStrength: 1.4,
    bigfin: {
      radius: 7,
      speed: 1.6, // the squid swims at 4.5
      waitSpeed: 4, // on its way to wait below the hole, out of sight
      above: 4,
      beside: 3,
      wakeTime: 3, // lighting up, from its arm tips to its body
      waveTime: 1.6,
      // Its shape around its position: the arms hang this far down, the fins reach this far up and to the sides.
      arms: 7.5,
      fins: 1.7,
      halfWidth: 2.6,
    },
    angler: { drift: { x: 2.2, y: 0.9 }, surprise: 5, lampRadius: 1.2 },
    seaPig: { speed: 0.35, surprise: 1.8 },
    eel: { speed: 0.8, surprise: 3.4 },
  },
  ending: {
    beamWidth: 3.2, // the sunbeam's gap in the surface: only swimming up into it plays the ending
    reach: 1.4, // the squid this close under the surface, inside the gap, reaches the top of the world
    rearm: 7, // it plays again only after the squid has been this far from the sunbeam's top
    sinkTo: 3, // closing it eases the squid back down to this far under the surface
  },
} as const;
