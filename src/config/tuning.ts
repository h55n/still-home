// STILL HOME — Approved 1.0.0
// Distances in tiles, clocks in game minutes unless otherwise named. See docs/Still-Home-Plan.md.
export const tuning = {
  "candidateVersion": "1.0.0-rc.1",
  "approvedVersion": "1.0.0",
  "approvalRequired": false,
  "dayRates": [[1,12],[15,9],[23,6]],
  "heightFraction": 0.107,
  "coatWidthFactor": 0.86,
  "projection": {
    "tileUnits": 32,
    "simMetresPerTile": 1,
    "viewTiles": 26,
    "yawDeg": 45,
    "pitchDeg": 42,
    "yawStops": [45,135,225,315],
    "lensStops": [18,12.055], "zoomLevels": [0.8,1,1.25,1.5,1.9,2.4],
    "driftMetres": 0.028,
    "loopSeconds": 28,
    "rollDeg": 0,
    "aspect": 1.7777777777777777,
    "near": 1,
    "far": 140,
    "zoomMin": 0.8,
    "zoomMax": 2.4,
    "zoomStep": 0.2,
    "zoomDefault": 1,
    "positionEpsilon": 0.00001,
    "quaternionEpsilon": 1e-7,
    "cornerTolerancePx": 1,
    "heightTiles": 1.5,
    "widthAtProofPx": 1920,
    "acceptableHeightPx": [
      55,
      110
    ],
    "referencePxAt720": 53,
    "sunElevationDeg": 19,
    "shadowGroundAxis": "+X",
    "shadowMapPx": 2048,
    "groundBandPct": [
      15,
      85
    ],
    "sunDay": 1,
    "sunNight": 0.08,
    "daylightHours": [
      6,
      18
    ],
    "referenceWidthPxAt720": 34,
    "referenceHeightPct": 7.4
  },
  "clock": {
    "minutesPerFullDay": 120,
    "inGameSecondsPerSecond": 12,
    "dayMinutes": 1440,
    "dawnMinute": 420,
    "startDay": 1,
    "finalDay": 30,
    "actEnds": [
      7,
      14,
      22,
      30
    ],
    "seasonDays": 7,
    "openingSeconds": [
      0,
      3,
      8,
      20
    ],
    "openingEnds": 30,
    "closingSeconds": [
      0,
      4,
      8,
      12
    ],
    "summaryRows": 5,
    "returnRows": 5,
    "triggerDay": 8,
    "triggerHour": 9,
    "triggerCloses": 12,
    "awayMaxHours": 48,
    "autosaveSeconds": 20,
    "saveVersion": 2,
    "previousSlots": 1,
    "simHz": 30,
    "maxFrameSeconds": 0.1,
    "soilTickMinutes": 60,
    "weatherHours": [
      6,
      16
    ],
    "seed": 72341,
    "weatherCutoffs": [
      0.35,
      0.49,
      0.65,
      0.91
    ],
    "winterSnowAt": 0.65,
    "seedMultiplier": 1664525,
    "seedIncrement": 1013904223,
    "seedModulus": 4294967296,
    "returnNoteAfterHours": 1
  },
  "start": {
    "health": 100,
    "hunger": 67,
    "thirst": 62,
    "energy": 74,
    "morale": 70,
    "warmth": 80,
    "power": 75,
    "grid": 90,
    "water": 0,
    "roof": 74,
    "clean": 64,
    "rations": 3,
    "seeds": 5,
    "fittings": 0,
    "flour": 1,
    "tea": 2,
    "jars": 1,
    "homeTile": [
      6,
      7
    ],
    "watcherHP": 2
  },
  "needs": {
    "min": 0,
    "max": 100,
    "lowBelow": 15,
    "pressure": [
      0.6,
      1,
      1.35
    ],
    "hungerPerHour": 2.35,
    "thirstPerHour": 1.5,
    "energyPerHour": 2.7,
    "coldEnergyPerHour": 4,
    "coldBelow": 40,
    "sleepHungerFactor": 0.53,
    "energyPerHourAsleep": 11,
    "poorSleepPenalty": 3,
    "healthHourlyLoss": 3,
    "healthHourlyGain": 0.25,
    "moraleOutdoorLoss": 0.45,
    "comfortMidpoint": 60,
    "comfortDivisor": 55,
    "radioBonus": 0.8,
    "fatigueLoss": 1,
    "comfortBonusPerPiece": 3,
    "comfortCap": 12,
    "decayHours": 72,
    "nextDecayHours": 36,
    "coldAgeFactor": 0.2,
    "indoorWarmthDivisor": 5,
    "heatLossFraction": 0.2,
    "winterBase": 25,
    "base": 66,
    "dayBonus": 8,
    "breachPenalty": 15,
    "wetPenalty": 22,
    "outdoorPenalty": 8,
    "heaterBonus": 40,
    "soakPerHour": 25,
    "dryPerHour": 20,
    "firesideDryPerHour": 50,
    "wetSlowThreshold": 75,
    "wetSpeedFactor": 0.9,
    "illHours": 2,
    "illBelow": 25,
    "wellAbove": 40,
    "wellHours": 2
  },
  "power": {
    "dayGeneration": 5,
    "solarGeneration": 12,
    "rainMultiplier": 0.4,
    "idle": 0.45,
    "lights": 1.5,
    "radio": 1,
    "heater": 2,
    "restoreGrid": 80,
    "restoreCell": 25,
    "woodHours": 2,
    "coalHours": 4,
    "wetFuelDryHours": 2
  },
  "house": {
    "roofDryLoss": 0.02,
    "roofWetLoss": 0.3,
    "cleanLoss": 0.22,
    "dampBelow": 50,
    "dampLoss": 1.8,
    "cisternCapacity": 12,
    "extendedCapacity": 18,
    "pumpYield": 3,
    "pumpEnergy": 6,
    "benchEnergy": 8,
    "braceHPGain": 40,
    "braceParts": 1,
    "tradeCost": 1,
    "dailyTrade": 1,
    "stationParts": 1,
    "foodPerNeighbour": 1,
    "plotCount": 5,
    "startingSoil": 75,
    "startingMoisture": 65,
    "plotLoss": [
      2,
      3,
      1.6
    ],
    "cropBaseHours": [
      26,
      34,
      23
    ],
    "cropYield": [
      3,
      5,
      2
    ],
    "seedReturn": 2,
    "soilSpent": 16,
    "greenhouseRate": 1.25,
    "plantMinutes": 10,
    "waterMinutes": 5,
    "greenhouseMinutes": 90,
    "greenhouseCost": 3,
    "waterSoilCost": 1,
    "plotHealthLoss": 3,
    "plotHealthGain": 1,
    "growthFactors": [
      0.55,
      160,
      0.6,
      250
    ],
    "seedCost": 1,
    "enrichMinutes": 10,
    "washMinutes": 5,
    "washGain": 10,
    "washWater": 1,
    "pipMorale": 6,
    "pipSeconds": 2,
    "shieldPieces": [
      "window board",
      "gate",
      "brace"
    ]
  },
  "movement": {
    "walkTilesPerSec": 3.25,
    "runTilesPerSec": 5.6,
    "turnSeconds": 0.024,
    "inputBufferSeconds": 0.15,
    "reachTiles": 1,
    "activeHands": 1,
    "pack": 28,
    "satchel": 42,
    "injuredFactor": 0.5,
    "weight": {
      "paper": 0,
      "small": 1,
      "tool": 2,
      "plank": 4,
      "can": 6,
      "bundle": 8
    },
    "slowAt": [
      0.5,
      0.75,
      1
    ],
    "speedFactors": [
      1,
      0.8,
      0.6
    ],
    "cartCapacity": 42,
    "cartSpeed": 1.6,
    "detourTiles": 8,
    "previewQuarterTurns": 1
  },
  "actionSeconds": {
    "take": 1.3,
    "takeCommit": 0.715,
    "use": 1.5,
    "useCommit": 0.9,
    "read": 2,
    "place": 1.5,
    "repair": 1.5,
    "meal": 2,
    "mealCommit": 1.6,
    "sit": 5,
    "sleep": 10,
    "sleepClock": [
      2,
      8
    ],
    "sofaClock": [
      1,
      4
    ],
    "sleepHours": [
      18,
      7
    ],
    "sofaUntil": [
      19,
      21
    ],
    "cook": 6,
    "foodBurnGrace": 5,
    "stagger": 0.65,
    "death": 2,
    "chip": 3.6,
    "repairMinutes": 0,
    "repairDeadlineHour": 20,
    "clockMeal": [
      0.4,
      1.6
    ],
    "stovePhases": [
      0,
      2,
      5,
      6
    ],
    "buildSeconds": 1.5,
    "climbSeconds": 1.5
  },
  "pieces": {
    "board": [
      1,
      0,
      2
    ],
    "door": [
      2,
      1,
      4
    ],
    "fence": [
      1,
      0,
      2
    ],
    "brace": [
      0,
      1,
      40
    ],
    "cot": [
      2,
      0,
      3
    ],
    "stove": [
      0,
      2,
      5
    ],
    "gate": [
      2,
      1,
      4
    ],
    "shelf": [
      1,
      0,
      2
    ],
    "barricade": [
      2,
      0,
      4
    ]
  },
  "tools": {
    "hammer": [
      1.5,
      4
    ],
    "spade": [
      2,
      5
    ],
    "brush": [
      1.5,
      2
    ],
    "poker": [
      0.85,
      8
    ]
  },
  "fight": {
    "maxStamina": 100,
    "recoverPerSecond": 12,
    "recoveryDelay": 1,
    "verbs": {
      "swing": [
        0.4,
        0.1,
        0.35,
        8,
        1,
        1
      ],
      "throw": [
        0.35,
        0.15,
        0.5,
        10,
        4,
        1
      ],
      "block": [
        0.1,
        0.35,
        0.15,
        6,
        1,
        0
      ],
      "shove": [
        0.2,
        0.1,
        0.4,
        12,
        1,
        0
      ]
    },
    "pushTiles": 1,
    "foeHitSeconds": 0.5,
    "foeSpeed": 3.2,
    "foeAttackSeconds": 1.7,
    "foeContact": 0.4,
    "foeDamage": 22,
    "pumpRadius": 9,
    "noticeRadius": 6,
    "loseRadius": 24,
    "attackTrigger": 1.35,
    "contactRange": 1.6,
    "legacySwingRange": 1.8,
    "dailyThreat": 1,
    "watchHours": [
      8,
      12,
      15,
      19,
      20
    ],
    "impactLoss": {
      "health": 35,
      "water": 1,
      "roof": 32
    },
    "wounds": {
      "arm": [
        1,
        2,
        4
      ],
      "leg": [
        0,
        4,
        12
      ],
      "torso": [
        2,
        2,
        6
      ]
    },
    "breakWorseHours": 4,
    "bleedIntervalMinutes": 60,
    "legSpeedFactor": 0.75,
    "treatmentUnits": 1,
    "injuryEveryHits": 2
  },
  "story": {
    "maxLive": 3,
    "defaultCloseHour": 20,
    "exclusive": [
      "M19",
      "M20",
      "M21"
    ],
    "fragmentHours": [
      7,
      9,
      15,
      19
    ],
    "journalLines": 48,
    "finalHour": 20,
    "passEvidence": 2,
    "guestMinimum": 1,
    "legacyItemCount": 0,
    "guestCutoffHour": 12,
    "cartAwards": {
      "flour": 1,
      "bandage": 1,
      "planks": 3,
      "seeds": 2
    },
    "firstDay": 1
  },
  "art": {
    "pixelsPerTile": 64,
    "outlinePx": 1,
    "directions": 8,
    "pivotPx": [
      64,
      112
    ],
    "cellPx": [
      128,
      128
    ],
    "npcFrames": 8,
    "npcFps": 8,
    "fxFrames": 8,
    "fxFps": 8,
    "hollowFrames": 10,
    "hollowFps": 20,
    "hollowAttackFrames": 34,
    "animation": {
      "idle": [
        12,
        6
      ],
      "walk": [
        8,
        8
      ],
      "run": [
        10,
        15
      ],
      "carry": [
        8,
        8
      ],
      "sit": [
        8,
        10
      ],
      "stand": [
        8,
        10
      ],
      "lie_down": [
        12,
        8
      ],
      "sleep": [
        16,
        4
      ],
      "eat": [
        16,
        8
      ],
      "drink": [
        16,
        8
      ],
      "work": [
        12,
        8
      ],
      "hurt": [
        13,
        20
      ],
      "attack": [
        17,
        20
      ],
      "block": [
        12,
        20
      ],
      "throw": [
        20,
        20
      ],
      "die": [
        24,
        12
      ],
      "take": [
        13,
        10
      ],
      "place": [
        15,
        10
      ],
      "read": [
        12,
        6
      ],
      "shove": [
        14,
        20
      ],
      "bandage": [
        16,
        8
      ],
      "wake": [
        12,
        8
      ],
      "limp": [
        8,
        6
      ],
      "shiver": [
        8,
        8
      ],
      "climb": [
        12,
        8
      ],
      "pour": [
        15,
        10
      ]
    },
    "spriteHours": 480,
    "meshHours": 620,
    "filesByCategory": {
      "env": 44,
      "prop": 123,
      "item": 46,
      "food": 11,
      "char": 30,
      "threat": 7,
      "fx": 28,
      "ui": 41,
      "audio": 62,
      "voice": 28
    },
    "assetCount": 420,
    "footprintTiles": {
      "env_grass_01": [
        1,
        1,
        0
      ],
      "env_trees_01": [
        1,
        1,
        4
      ],
      "env_stone_01": [
        1,
        1,
        0
      ],
      "env_water_01": [
        1,
        1,
        0
      ],
      "env_road_01": [
        1,
        1,
        0
      ],
      "env_path_01": [
        1,
        1,
        0
      ],
      "env_wall_01": [
        1,
        1,
        2
      ],
      "env_floor_01": [
        1,
        1,
        0
      ],
      "env_door_01": [
        1,
        1,
        2
      ],
      "env_window_01": [
        1,
        1,
        2
      ],
      "env_fence_01": [
        1,
        1,
        1
      ],
      "env_rail_01": [
        1,
        1,
        0
      ],
      "env_bridge_01": [
        1,
        1,
        0
      ],
      "env_plot_01": [
        1,
        1,
        0
      ],
      "env_a_roof_01": [
        10,
        8,
        1
      ],
      "env_a_room_01": [
        10,
        8,
        0
      ],
      "env_b_roof_01": [
        8,
        7,
        1
      ],
      "env_b_room_01": [
        8,
        7,
        0
      ],
      "env_c_roof_01": [
        7,
        8,
        1
      ],
      "env_c_room_01": [
        7,
        8,
        0
      ],
      "env_d_roof_01": [
        10,
        7,
        1
      ],
      "env_d_room_01": [
        10,
        7,
        0
      ],
      "env_e_roof_01": [
        9,
        8,
        1
      ],
      "env_e_room_01": [
        9,
        8,
        0
      ],
      "env_f_roof_01": [
        7,
        7,
        1
      ],
      "env_f_room_01": [
        7,
        7,
        0
      ],
      "env_g_roof_01": [
        9,
        7,
        1
      ],
      "env_g_room_01": [
        9,
        7,
        0
      ],
      "env_h_roof_01": [
        9,
        7,
        1
      ],
      "env_h_room_01": [
        9,
        7,
        0
      ],
      "env_i_roof_01": [
        8,
        8,
        1
      ],
      "env_i_room_01": [
        8,
        8,
        0
      ],
      "env_j_roof_01": [
        9,
        7,
        1
      ],
      "env_j_room_01": [
        9,
        7,
        0
      ],
      "env_k_roof_01": [
        8,
        8,
        1
      ],
      "env_k_room_01": [
        8,
        8,
        0
      ],
      "env_l_roof_01": [
        8,
        7,
        1
      ],
      "env_l_room_01": [
        8,
        7,
        0
      ],
      "env_m_roof_01": [
        10,
        8,
        1
      ],
      "env_m_room_01": [
        10,
        8,
        0
      ],
      "env_n_roof_01": [
        8,
        7,
        1
      ],
      "env_n_room_01": [
        8,
        7,
        0
      ],
      "env_o_roof_01": [
        7,
        8,
        1
      ],
      "env_o_room_01": [
        7,
        8,
        0
      ],
      "prop_drying_rack_01": [
        1,
        1,
        1
      ],
      "prop_shelf_01": [
        1,
        1,
        1
      ],
      "prop_lamp_01": [
        1,
        1,
        0.25
      ],
      "prop_water_gauge_01": [
        1,
        1,
        1
      ],
      "prop_relay_01": [
        1,
        1,
        1
      ],
      "prop_call_sheet_01": [
        1,
        1,
        0.25
      ],
      "prop_pallet_01": [
        1,
        1,
        1
      ],
      "prop_pass_marker_01": [
        1,
        1,
        0.25
      ],
      "prop_linen_chest_01": [
        1,
        1,
        1
      ],
      "prop_shortwave_01": [
        1,
        1,
        1
      ],
      "prop_exchange_tray_01": [
        1,
        1,
        0.25
      ],
      "prop_workbench_01": [
        1,
        1,
        1
      ],
      "prop_stove_01": [
        1,
        1,
        1
      ],
      "prop_seed_bed_01": [
        1,
        1,
        0.25
      ],
      "prop_porch_lamp_01": [
        1,
        1,
        0.25
      ],
      "prop_cot_01": [
        1,
        2,
        1
      ],
      "prop_key_hook_01": [
        1,
        1,
        0.25
      ],
      "prop_bed_01": [
        1,
        2,
        1
      ],
      "prop_sink_01": [
        1,
        1,
        1
      ],
      "prop_table_01": [
        1,
        1,
        1
      ],
      "prop_chair_01": [
        1,
        1,
        1
      ],
      "prop_sofa_01": [
        1,
        1,
        1
      ],
      "prop_pantry_01": [
        1,
        1,
        1
      ],
      "prop_clock_01": [
        1,
        1,
        0.25
      ],
      "prop_cistern_01": [
        1,
        1,
        1
      ],
      "prop_cabinet_01": [
        1,
        1,
        1
      ],
      "prop_stool_01": [
        1,
        1,
        1
      ],
      "prop_drying_rail_01": [
        1,
        1,
        0.25
      ],
      "prop_seed_packet_01": [
        1,
        1,
        0.25
      ],
      "prop_bread_tin_01": [
        1,
        1,
        1
      ],
      "prop_water_pump_01": [
        1,
        1,
        1
      ],
      "prop_parts_crate_01": [
        1,
        1,
        1
      ],
      "prop_filter_case_01": [
        1,
        1,
        1
      ],
      "prop_drain_grate_01": [
        1,
        1,
        1
      ],
      "prop_guest_book_01": [
        1,
        1,
        0.25
      ],
      "prop_ledger_01": [
        1,
        1,
        0.25
      ],
      "prop_signal_lever_01": [
        1,
        1,
        0.25
      ],
      "prop_train_order_01": [
        1,
        1,
        0.25
      ],
      "prop_dispatch_board_01": [
        1,
        1,
        0.25
      ],
      "prop_line_key_01": [
        1,
        1,
        1
      ],
      "prop_flue_01": [
        1,
        1,
        1
      ],
      "prop_stove_flame_01": [
        1,
        1,
        0.25
      ],
      "prop_cover_01": [
        1,
        1,
        0.25
      ],
      "prop_plate_01": [
        1,
        1,
        0.25
      ],
      "prop_cup_01": [
        1,
        1,
        0.25
      ],
      "prop_bowl_01": [
        1,
        1,
        0.25
      ],
      "prop_chopping_board_01": [
        1,
        1,
        0.25
      ],
      "prop_pan_01": [
        1,
        1,
        0.25
      ],
      "prop_hose_01": [
        1,
        1,
        0.25
      ],
      "prop_cart_01": [
        1,
        1,
        1
      ],
      "prop_barrier_01": [
        1,
        1,
        1
      ],
      "prop_shutter_01": [
        1,
        1,
        1
      ],
      "prop_grille_01": [
        1,
        1,
        1
      ],
      "prop_gate_01": [
        1,
        1,
        1
      ],
      "prop_bench_brace_01": [
        1,
        1,
        0.25
      ],
      "prop_fuel_bin_01": [
        1,
        1,
        1
      ],
      "prop_crate_01": [
        1,
        1,
        1
      ],
      "prop_pot_01": [
        1,
        1,
        1
      ],
      "prop_guest_chair_01": [
        1,
        1,
        1
      ],
      "prop_timetable_01": [
        1,
        1,
        1
      ],
      "prop_flag_01": [
        1,
        1,
        0.25
      ],
      "prop_bell_01": [
        1,
        1,
        1
      ],
      "prop_handset_01": [
        1,
        1,
        0.25
      ],
      "prop_hook_01": [
        1,
        1,
        0.25
      ],
      "prop_sack_01": [
        1,
        1,
        1
      ],
      "prop_gutter_01": [
        1,
        1,
        0.25
      ],
      "prop_step_01": [
        1,
        1,
        0.25
      ],
      "prop_window_board_01": [
        1,
        1,
        0.25
      ],
      "prop_barricade_01": [
        1,
        1,
        1
      ],
      "prop_post_01": [
        1,
        1,
        1
      ],
      "prop_sign_01": [
        1,
        1,
        0.25
      ],
      "prop_canopy_01": [
        3,
        4,
        1
      ],
      "prop_stove_pipe_01": [
        1,
        1,
        0.25
      ],
      "prop_locker_01": [
        1,
        1,
        1
      ],
      "prop_porch_rail_01": [
        1,
        1,
        0.25
      ],
      "prop_socket_01": [
        1,
        1,
        0.25
      ],
      "prop_driftwood_01": [
        1,
        1,
        1
      ],
      "prop_lamp_glass_01": [
        1,
        1,
        0.25
      ],
      "prop_supper_tray_01": [
        1,
        1,
        0.25
      ],
      "prop_grate_01": [
        1,
        1,
        1
      ],
      "prop_flood_notch_01": [
        1,
        1,
        0.25
      ],
      "prop_bridge_span_01": [
        1,
        1,
        0.25
      ],
      "prop_dispatch_tags_01": [
        1,
        1,
        0.25
      ],
      "prop_chalk_mark_01": [
        1,
        1,
        0.25
      ],
      "prop_ledger_pin_01": [
        1,
        1,
        0.25
      ],
      "prop_blanket_01": [
        1,
        1,
        0.25
      ],
      "prop_dry_rack_01": [
        1,
        1,
        1
      ],
      "prop_cart_wheel_01": [
        1,
        1,
        1
      ],
      "prop_filter_01": [
        1,
        1,
        1
      ],
      "prop_needle_01": [
        1,
        1,
        0.25
      ],
      "prop_garden_bed_01": [
        1,
        1,
        1
      ],
      "item_fitting_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_canister_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_bottle_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_ration_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_plank_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_linen_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_cloth_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_bandage_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_splint_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_paper_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_note_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_key_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_soil_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_compost_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_jar_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_seed_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_dry_wood_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_wet_wood_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_kindling_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_coal_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_poker_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_hammer_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_spade_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_pot_brush_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_chalk_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_pebble_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_hand_torch_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_mesh_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_flour_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_tea_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_carrot_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_tomato_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_kale_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_grain_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_reeds_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_strap_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_cart_tag_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_recipe_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_flag_cloth_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_spare_cell_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_wire_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_bucket_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_brick_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_dried_pod_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_shard_01": [
        0.5,
        0.5,
        0.5
      ],
      "item_boots_01": [
        0.5,
        0.5,
        0.5
      ],
      "food_produce_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_supper_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_soup_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_salad_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_hash_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_cakes_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_stew_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_tea_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_preserves_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_loaf_01": [
        0.5,
        0.5,
        0.25
      ],
      "food_water_01": [
        0.5,
        0.5,
        0.25
      ],
      "char_player_idle_01": [
        1,
        1,
        1.5
      ],
      "char_player_walk_01": [
        1,
        1,
        1.5
      ],
      "char_player_run_01": [
        1,
        1,
        1.5
      ],
      "char_player_carry_01": [
        1,
        1,
        1.5
      ],
      "char_player_sit_01": [
        1,
        1,
        1.5
      ],
      "char_player_stand_01": [
        1,
        1,
        1.5
      ],
      "char_player_lie_down_01": [
        1,
        1,
        1.5
      ],
      "char_player_sleep_01": [
        1,
        1,
        1.5
      ],
      "char_player_eat_01": [
        1,
        1,
        1.5
      ],
      "char_player_drink_01": [
        1,
        1,
        1.5
      ],
      "char_player_work_01": [
        1,
        1,
        1.5
      ],
      "char_player_hurt_01": [
        1,
        1,
        1.5
      ],
      "char_player_attack_01": [
        1,
        1,
        1.5
      ],
      "char_player_block_01": [
        1,
        1,
        1.5
      ],
      "char_player_throw_01": [
        1,
        1,
        1.5
      ],
      "char_player_die_01": [
        1,
        1,
        1.5
      ],
      "char_player_take_01": [
        1,
        1,
        1.5
      ],
      "char_player_place_01": [
        1,
        1,
        1.5
      ],
      "char_player_read_01": [
        1,
        1,
        1.5
      ],
      "char_player_shove_01": [
        1,
        1,
        1.5
      ],
      "char_player_bandage_01": [
        1,
        1,
        1.5
      ],
      "char_player_wake_01": [
        1,
        1,
        1.5
      ],
      "char_player_limp_01": [
        1,
        1,
        1.5
      ],
      "char_player_shiver_01": [
        1,
        1,
        1.5
      ],
      "char_player_climb_01": [
        1,
        1,
        1.5
      ],
      "char_player_pour_01": [
        1,
        1,
        1.5
      ],
      "char_ira_01": [
        1,
        1,
        1.5
      ],
      "char_nell_01": [
        1,
        1,
        1.5
      ],
      "char_kit_01": [
        1,
        1,
        1.5
      ],
      "char_pip_01": [
        1,
        1,
        0.5
      ],
      "threat_hollow_approach_01": [
        1,
        1,
        1.5
      ],
      "threat_hollow_climb_01": [
        1,
        1,
        1.5
      ],
      "threat_hollow_inside_01": [
        1,
        1,
        1.5
      ],
      "threat_hollow_windup_01": [
        1,
        1,
        1.5
      ],
      "threat_hollow_stagger_01": [
        1,
        1,
        1.5
      ],
      "threat_hollow_down_01": [
        1,
        1,
        1.5
      ],
      "threat_hollow_retreat_01": [
        1,
        1,
        1.5
      ],
      "fx_rain_01": [
        1,
        1,
        0
      ],
      "fx_storm_01": [
        1,
        1,
        0
      ],
      "fx_fog_01": [
        1,
        1,
        0
      ],
      "fx_clear_01": [
        1,
        1,
        0
      ],
      "fx_overcast_01": [
        1,
        1,
        0
      ],
      "fx_snow_01": [
        1,
        1,
        0
      ],
      "fx_breath_01": [
        1,
        1,
        0
      ],
      "fx_steam_01": [
        1,
        1,
        0
      ],
      "fx_sparks_01": [
        1,
        1,
        0
      ],
      "fx_lamp_pool_01": [
        1,
        1,
        0
      ],
      "fx_shattered_glass_01": [
        1,
        1,
        0
      ],
      "fx_board_chips_01": [
        1,
        1,
        0
      ],
      "fx_water_pour_01": [
        1,
        1,
        0
      ],
      "fx_damp_01": [
        1,
        1,
        0
      ],
      "fx_footprints_01": [
        1,
        1,
        0
      ],
      "fx_wet_sleeve_01": [
        1,
        1,
        0
      ],
      "fx_stain_01": [
        1,
        1,
        0
      ],
      "fx_paper_flutter_01": [
        1,
        1,
        0
      ],
      "fx_smoke_01": [
        1,
        1,
        0
      ],
      "fx_white_lights_01": [
        1,
        1,
        0
      ],
      "fx_drip_01": [
        1,
        1,
        0
      ],
      "fx_mud_01": [
        1,
        1,
        0
      ],
      "fx_warm_patch_01": [
        1,
        1,
        0
      ],
      "fx_frost_01": [
        1,
        1,
        0
      ],
      "fx_sleep_shadow_01": [
        1,
        1,
        0
      ],
      "fx_cloth_flutter_01": [
        1,
        1,
        0
      ],
      "fx_wind_01": [
        1,
        1,
        0
      ],
      "fx_sun_shadow_01": [
        1,
        1,
        0
      ],
      "ui_title_01": [
        0,
        0,
        0
      ],
      "ui_enter_01": [
        0,
        0,
        0
      ],
      "ui_valley_end_01": [
        0,
        0,
        0
      ],
      "ui_house_end_01": [
        0,
        0,
        0
      ],
      "ui_person_end_01": [
        0,
        0,
        0
      ],
      "ui_panel_01": [
        0,
        0,
        0
      ],
      "ui_clock_01": [
        0,
        0,
        0
      ],
      "ui_day_01": [
        0,
        0,
        0
      ],
      "ui_season_01": [
        0,
        0,
        0
      ],
      "ui_weather_01": [
        0,
        0,
        0
      ],
      "ui_health_01": [
        0,
        0,
        0
      ],
      "ui_fullness_01": [
        0,
        0,
        0
      ],
      "ui_water_01": [
        0,
        0,
        0
      ],
      "ui_energy_01": [
        0,
        0,
        0
      ],
      "ui_warmth_01": [
        0,
        0,
        0
      ],
      "ui_morale_01": [
        0,
        0,
        0
      ],
      "ui_stamina_01": [
        0,
        0,
        0
      ],
      "ui_low_01": [
        0,
        0,
        0
      ],
      "ui_chip_01": [
        0,
        0,
        0
      ],
      "ui_use_01": [
        0,
        0,
        0
      ],
      "ui_take_01": [
        0,
        0,
        0
      ],
      "ui_place_01": [
        0,
        0,
        0
      ],
      "ui_hit_01": [
        0,
        0,
        0
      ],
      "ui_block_01": [
        0,
        0,
        0
      ],
      "ui_throw_01": [
        0,
        0,
        0
      ],
      "ui_journal_01": [
        0,
        0,
        0
      ],
      "ui_household_01": [
        0,
        0,
        0
      ],
      "ui_return_01": [
        0,
        0,
        0
      ],
      "ui_summary_01": [
        0,
        0,
        0
      ],
      "ui_pause_01": [
        0,
        0,
        0
      ],
      "ui_recovery_01": [
        0,
        0,
        0
      ],
      "ui_death_01": [
        0,
        0,
        0
      ],
      "ui_legend_01": [
        0,
        0,
        0
      ],
      "ui_ghost_01": [
        0,
        0,
        0
      ],
      "ui_stability_01": [
        0,
        0,
        0
      ],
      "ui_obstruction_01": [
        0,
        0,
        0
      ],
      "ui_save_01": [
        0,
        0,
        0
      ],
      "ui_text_01": [
        0,
        0,
        0
      ],
      "ui_focus_01": [
        0,
        0,
        0
      ],
      "ui_cursor_01": [
        0,
        0,
        0
      ],
      "ui_six_actions_01": [
        0,
        0,
        0
      ],
      "audio_dawn_01": [
        0,
        0,
        0
      ],
      "audio_dusk_01": [
        0,
        0,
        0
      ],
      "audio_rain_01": [
        0,
        0,
        0
      ],
      "audio_wind_01": [
        0,
        0,
        0
      ],
      "audio_snow_01": [
        0,
        0,
        0
      ],
      "audio_storm_01": [
        0,
        0,
        0
      ],
      "audio_stove_01": [
        0,
        0,
        0
      ],
      "audio_door_01": [
        0,
        0,
        0
      ],
      "audio_water_01": [
        0,
        0,
        0
      ],
      "audio_pour_01": [
        0,
        0,
        0
      ],
      "audio_food_01": [
        0,
        0,
        0
      ],
      "audio_bench_01": [
        0,
        0,
        0
      ],
      "audio_hammer_01": [
        0,
        0,
        0
      ],
      "audio_cloth_01": [
        0,
        0,
        0
      ],
      "audio_step_wood_01": [
        0,
        0,
        0
      ],
      "audio_step_grass_01": [
        0,
        0,
        0
      ],
      "audio_step_road_01": [
        0,
        0,
        0
      ],
      "audio_step_metal_01": [
        0,
        0,
        0
      ],
      "audio_step_water_01": [
        0,
        0,
        0
      ],
      "audio_shove_01": [
        0,
        0,
        0
      ],
      "audio_impact_wood_01": [
        0,
        0,
        0
      ],
      "audio_impact_metal_01": [
        0,
        0,
        0
      ],
      "audio_block_01": [
        0,
        0,
        0
      ],
      "audio_throw_01": [
        0,
        0,
        0
      ],
      "audio_hurt_01": [
        0,
        0,
        0
      ],
      "audio_down_01": [
        0,
        0,
        0
      ],
      "audio_approach_01": [
        0,
        0,
        0
      ],
      "audio_climb_01": [
        0,
        0,
        0
      ],
      "audio_inside_01": [
        0,
        0,
        0
      ],
      "audio_stagger_01": [
        0,
        0,
        0
      ],
      "audio_retreat_01": [
        0,
        0,
        0
      ],
      "audio_clock_01": [
        0,
        0,
        0
      ],
      "audio_breath_01": [
        0,
        0,
        0
      ],
      "audio_cat_01": [
        0,
        0,
        0
      ],
      "audio_gate_01": [
        0,
        0,
        0
      ],
      "audio_relay_01": [
        0,
        0,
        0
      ],
      "audio_static_01": [
        0,
        0,
        0
      ],
      "audio_bell_01": [
        0,
        0,
        0
      ],
      "audio_chime_01": [
        0,
        0,
        0
      ],
      "audio_creak_01": [
        0,
        0,
        0
      ],
      "audio_visitor_01": [
        0,
        0,
        0
      ],
      "audio_paper_01": [
        0,
        0,
        0
      ],
      "audio_pickup_01": [
        0,
        0,
        0
      ],
      "audio_swing_01": [
        0,
        0,
        0
      ],
      "audio_save_01": [
        0,
        0,
        0
      ],
      "audio_break_01": [
        0,
        0,
        0
      ],
      "audio_sleep_01": [
        0,
        0,
        0
      ],
      "audio_last_call_01": [
        0,
        0,
        0
      ],
      "audio_alarm_01": [
        0,
        0,
        0
      ],
      "audio_music_01": [
        0,
        0,
        0
      ],
      "audio_cart_01": [
        0,
        0,
        0
      ],
      "audio_shutter_01": [
        0,
        0,
        0
      ],
      "audio_flue_01": [
        0,
        0,
        0
      ],
      "audio_shovel_01": [
        0,
        0,
        0
      ],
      "audio_burn_01": [
        0,
        0,
        0
      ],
      "audio_pot_01": [
        0,
        0,
        0
      ],
      "audio_switch_01": [
        0,
        0,
        0
      ],
      "audio_tap_01": [
        0,
        0,
        0
      ],
      "audio_seat_01": [
        0,
        0,
        0
      ],
      "audio_click_01": [
        0,
        0,
        0
      ],
      "audio_filter_01": [
        0,
        0,
        0
      ],
      "audio_latch_01": [
        0,
        0,
        0
      ],
      "voice_m01_01": [
        0,
        0,
        0
      ],
      "voice_m02_01": [
        0,
        0,
        0
      ],
      "voice_m03_01": [
        0,
        0,
        0
      ],
      "voice_m04_01": [
        0,
        0,
        0
      ],
      "voice_m05_01": [
        0,
        0,
        0
      ],
      "voice_m06_01": [
        0,
        0,
        0
      ],
      "voice_m07_01": [
        0,
        0,
        0
      ],
      "voice_m08_01": [
        0,
        0,
        0
      ],
      "voice_m09_01": [
        0,
        0,
        0
      ],
      "voice_m10_01": [
        0,
        0,
        0
      ],
      "voice_m11_01": [
        0,
        0,
        0
      ],
      "voice_m12_01": [
        0,
        0,
        0
      ],
      "voice_m13_01": [
        0,
        0,
        0
      ],
      "voice_m14_01": [
        0,
        0,
        0
      ],
      "voice_m15_01": [
        0,
        0,
        0
      ],
      "voice_m16_01": [
        0,
        0,
        0
      ],
      "voice_m17_01": [
        0,
        0,
        0
      ],
      "voice_m18_01": [
        0,
        0,
        0
      ],
      "voice_m19_01": [
        0,
        0,
        0
      ],
      "voice_m20_01": [
        0,
        0,
        0
      ],
      "voice_m21_01": [
        0,
        0,
        0
      ],
      "voice_m22_01": [
        0,
        0,
        0
      ],
      "voice_m23_01": [
        0,
        0,
        0
      ],
      "voice_m24_01": [
        0,
        0,
        0
      ],
      "voice_m25_01": [
        0,
        0,
        0
      ],
      "voice_m26_01": [
        0,
        0,
        0
      ],
      "voice_m27_01": [
        0,
        0,
        0
      ],
      "voice_m28_01": [
        0,
        0,
        0
      ],
      "prop_relay_mast_01": [
        1,
        1,
        1
      ],
      "prop_rubbing_01": [
        1,
        1,
        1
      ],
      "prop_marker_log_01": [
        1,
        1,
        1
      ],
      "prop_semaphore_01": [
        1,
        1,
        1
      ],
      "prop_ladder_01": [
        1,
        1,
        1
      ],
      "prop_clean_bowl_01": [
        1,
        1,
        1
      ],
      "prop_wash_bowl_01": [
        1,
        1,
        1
      ],
      "prop_cup_hook_01": [
        1,
        1,
        1
      ],
      "prop_plate_rack_01": [
        1,
        1,
        1
      ],
      "prop_bench_token_01": [
        1,
        1,
        1
      ],
      "prop_tool_rack_01": [
        1,
        1,
        1
      ],
      "prop_seed_jar_01": [
        1,
        1,
        1
      ],
      "prop_cart_axle_01": [
        1,
        1,
        1
      ],
      "prop_shelter_latch_01": [
        1,
        1,
        1
      ],
      "prop_awning_01": [
        1,
        1,
        1
      ],
      "prop_chair_hook_01": [
        1,
        1,
        1
      ],
      "prop_call_socket_01": [
        1,
        1,
        1
      ],
      "prop_tin_roof_01": [
        1,
        1,
        1
      ],
      "prop_warning_pin_01": [
        1,
        1,
        1
      ],
      "prop_hinge_01": [
        1,
        1,
        1
      ],
      "prop_shutter_rail_01": [
        1,
        1,
        1
      ],
      "prop_mixing_bowl_01": [
        1,
        1,
        1
      ],
      "prop_flour_bin_01": [
        1,
        1,
        1
      ],
      "prop_gate_latch_01": [
        1,
        1,
        1
      ],
      "prop_porch_01": [
        1,
        1,
        1
      ],
      "prop_train_seal_01": [
        1,
        1,
        1
      ],
      "prop_reeds_01": [
        1,
        1,
        1
      ],
      "prop_stove_grate_01": [
        1,
        1,
        1
      ],
      "prop_cottage_key_01": [
        1,
        1,
        1
      ],
      "prop_chalk_line_01": [
        1,
        1,
        1
      ],
      "prop_visitor_boots_01": [
        1,
        1,
        1
      ],
      "prop_drift_01": [
        1,
        1,
        1
      ]
    }
  },
  "hud": {
    "viewport": [
      1280,
      720
    ],
    "iconsPx": 24,
    "fontPx": 14,
    "top": [
      16,
      12,
      1248,
      36
    ],
    "stats": [
      16,
      654,
      784,
      54
    ],
    "actions": [
      812,
      654,
      452,
      54
    ],
    "chipMax": [
      176,
      32
    ],
    "panelMax": [
      320,
      400
    ],
    "band": [
      108,
      612
    ],
    "statWidth": 112,
    "actionWidth": 72,
    "actionCount": 6,
    "statCount": 7,
    "actionGap": 12
  },
  "world": {
    "grid": [
      80,
      42
    ],
    "region": [
      16,
      14
    ],
    "columns": 5,
    "rows": 3,
    "regionalEWMinutes": 2,
    "regionalNSMinutes": 1.75,
    "detourMinutes": 1,
    "anchorDefault": [
      5,
      9
    ],
    "noteDefault": [
      8,
      5
    ],
    "spawnFacing": "W",
    "stages": [
      {
        "stage": 1,
        "w": 16,
        "h": 14,
        "x": 16,
        "z": 14
      },
      {
        "stage": 2,
        "w": 64,
        "h": 14,
        "x": 0,
        "z": 14
      },
      {
        "stage": 3,
        "w": 80,
        "h": 42,
        "x": 0,
        "z": 0
      },
      {
        "stage": 4,
        "w": 80,
        "h": 42,
        "x": 0,
        "z": 0
      },
      {
        "stage": 5,
        "w": 80,
        "h": 42,
        "x": 0,
        "z": 0
      }
    ],
    "glyphs": {
      "g": "grass",
      "t": "trees",
      "s": "stone",
      "w": "water",
      "=": "road",
      "+": "path",
      "#": "wall",
      "_": "floor",
      "d": "door",
      "v": "window",
      "f": "fence",
      "r": "rail",
      "b": "bridge",
      "p": "plot",
      "e": "event",
      "n": "story"
    }
  },
  "food": {
    "produce": [
      40,
      0
    ],
    "water": [
      0,
      50
    ],
    "supper": [
      75,
      30
    ],
    "soup": [
      60,
      25
    ],
    "hash": [
      54,
      0
    ],
    "salad": [
      32,
      14
    ],
    "cakes": [
      68,
      0
    ],
    "stew": [
      90,
      0
    ],
    "tea": [
      0,
      55
    ],
    "preserves": [
      48,
      0
    ],
    "loaf": [
      75,
      0
    ]
  },
  "recipes": {
    "supper": [
      1,
      1,
      0,
      0,
      0,
      0,
      25
    ],
    "soup": [
      2,
      1,
      0,
      0,
      0,
      0,
      30
    ],
    "hash": [
      2,
      0,
      0,
      0,
      0,
      3,
      20
    ],
    "salad": [
      1,
      0,
      0,
      0,
      0,
      0,
      10
    ],
    "cakes": [
      1,
      0,
      1,
      0,
      0,
      0,
      25
    ],
    "stew": [
      1,
      0,
      0,
      1,
      0,
      0,
      40
    ],
    "tea": [
      0,
      1,
      0,
      0,
      1,
      0,
      10
    ],
    "preserves": [
      2,
      0,
      0,
      1,
      0,
      0,
      30
    ],
    "loaf": [
      0,
      1,
      1,
      0,
      0,
      4,
      45
    ]
  },
  "pal": {
    "R": "#1D1D1D",
    "D": "#27201B",
    "P": "#685D4E",
    "S": "#706457",
    "W": "#B0A08D",
    "F": "#3A372A",
    "G": "#413C26",
    "L": "#CCC0B0",
    "nightGround": "#131313",
    "nightWall": "#0C0B0D"
  },
  "regions": {
    "A": {
      "origin": [
        0,
        0
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "t##########ggg=g",
        "t#________#ggg=g",
        "t#________#gpg=g",
        "t#________#gpg=g",
        "t#________vgpg=g",
        "g#________#gpg=g",
        "g#________#gpg=g",
        "g###v#d#v##ggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "drying rack": [
          4,
          4
        ],
        "shelf": [
          2,
          2
        ],
        "lamp": [
          9,
          2
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        1,
        1,
        10,
        8
      ]
    },
    "B": {
      "origin": [
        16,
        0
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "tg########ggwg=g",
        "tg#______#ggwg=g",
        "tg#______#ggwg=g",
        "tg#______#ggwg=g",
        "ggv______#ggwg=g",
        "gg#______#ggwg=g",
        "gg##v#d#v#ggwg=g",
        "gggggg+gggggwg=g",
        "ffffff+ffffgwg=g",
        "============b===",
        "ggggggggggggwg=g",
        "ggggggggggggwg=g"
      ],
      "objects": {
        "water gauge": [
          11,
          7
        ],
        "shelf": [
          3,
          3
        ],
        "lamp": [
          8,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        2,
        2,
        9,
        8
      ]
    },
    "C": {
      "origin": [
        32,
        0
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tgg#######gggg=g",
        "tgg#_____#gggg=g",
        "tgg#_____#gggg=g",
        "tgg#_____#gggg=g",
        "tgg#_____#gggg=g",
        "ggg#_____#gggg=g",
        "ggg#_____#gggg=g",
        "ggg#v#d#v#gggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "relay": [
          4,
          4
        ],
        "call sheet": [
          7,
          4
        ],
        "shelf": [
          4,
          2
        ],
        "lamp": [
          8,
          2
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        3,
        1,
        9,
        8
      ]
    },
    "D": {
      "origin": [
        48,
        0
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "t##########ggg=g",
        "t#________#ggg=g",
        "t#________#ggg=g",
        "t#________vggg=g",
        "gv________#ggg=g",
        "g#________#ggg=g",
        "g###v#d#v##ggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "pallet": [
          4,
          4
        ],
        "shelf": [
          2,
          3
        ],
        "lamp": [
          9,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        1,
        2,
        10,
        8
      ]
    },
    "E": {
      "origin": [
        64,
        0
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tg#########ggg=g",
        "tg#_______#ggg=g",
        "tg#_______#ggg=g",
        "tg#_______#ggg=g",
        "tg#_______#ggg=g",
        "gg#_______#ggg=g",
        "gg#_______#ggg=g",
        "gg##v#d#v##sss=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "pass marker": [
          11,
          7
        ],
        "shelf": [
          3,
          2
        ],
        "lamp": [
          9,
          2
        ],
        "pass map": [
          4,
          4
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        2,
        1,
        10,
        8
      ]
    },
    "F": {
      "origin": [
        0,
        14
      ],
      "stage": 2,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "tgg#######gggg=g",
        "tgg#_____#gggg=g",
        "tgg#_____#gggg=g",
        "tgg#_____#gggg=g",
        "gggv_____#gggg=g",
        "ggg#_____#gggg=g",
        "ggg#v#d#v#gggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "linen chest": [
          4,
          4
        ],
        "shelf": [
          4,
          3
        ],
        "lamp": [
          8,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        3,
        2,
        9,
        8
      ]
    },
    "G": {
      "origin": [
        16,
        14
      ],
      "stage": 1,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "tg#########ggg=g",
        "tg#_______#gpg=g",
        "tg#_______#gpg=g",
        "tg#_______#gpg=g",
        "gg#_______#gpg=g",
        "gg#_______#gpg=g",
        "gg##v#d#v##ggg=g",
        "gggggg+ggggggg=g",
        "ffffff+++++ggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "shortwave": [
          5,
          7
        ],
        "exchange tray": [
          4,
          7
        ],
        "workbench": [
          9,
          6
        ],
        "stove": [
          3,
          3
        ],
        "seed bed": [
          12,
          5
        ],
        "porch lamp": [
          7,
          9
        ],
        "cot": [
          8,
          3
        ],
        "key hook": [
          7,
          7
        ],
        "bed": [
          9,
          3
        ],
        "sink": [
          4,
          3
        ],
        "table": [
          5,
          5
        ],
        "chair": [
          5,
          6
        ],
        "sofa": [
          3,
          5
        ],
        "pantry": [
          3,
          4
        ],
        "clock": [
          6,
          3
        ],
        "cistern": [
          9,
          9
        ],
        "cabinet": [
          3,
          9
        ],
        "lamp": [
          7,
          3
        ],
        "stool": [
          4,
          5
        ],
        "drying rail": [
          5,
          3
        ],
        "seed packet": [
          11,
          5
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        2,
        2,
        10,
        8
      ]
    },
    "H": {
      "origin": [
        32,
        14
      ],
      "stage": 2,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "tg#########ggg=g",
        "tg#_______#ggg=g",
        "tg#_______#ggg=g",
        "tg#_______#ggg=g",
        "ggv_______#ggg=g",
        "gg#_______#ggg=g",
        "gg##v#d#v##ggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "bread tin": [
          4,
          4
        ],
        "shelf": [
          3,
          3
        ],
        "lamp": [
          9,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        2,
        2,
        10,
        8
      ]
    },
    "I": {
      "origin": [
        48,
        14
      ],
      "stage": 2,
      "rows": [
        "ttttgggggggggg=g",
        "tgg########ggg=g",
        "ggg#______#ggg=g",
        "ggg#______#ggg=g",
        "ggg#______#ggg=g",
        "ggg#______#+++=g",
        "ggg#______#+++=g",
        "ggg#______#+++=g",
        "ggg#v#d#v##+++=g",
        "gggggg+ggggggg=g",
        "gggfff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "water pump": [
          12,
          6
        ],
        "parts crate": [
          4,
          4
        ],
        "shelf": [
          4,
          2
        ],
        "lamp": [
          9,
          2
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        3,
        1,
        10,
        8
      ]
    },
    "J": {
      "origin": [
        64,
        14
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "t#########gggg=g",
        "t#_______#gggg=g",
        "t#_______#gggg=g",
        "t#_______vgggg=g",
        "gv_______#gggg=g",
        "g#_______#gggg=g",
        "g###v#d#v#gggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "filter case": [
          4,
          4
        ],
        "shelf": [
          2,
          3
        ],
        "lamp": [
          8,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        1,
        2,
        9,
        8
      ]
    },
    "K": {
      "origin": [
        0,
        28
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tg########gggg=g",
        "tg#______#ggwg=g",
        "tg#______#ggwg=g",
        "tg#______#ggwg=g",
        "tg#______#ggwg=g",
        "gg#______#ggwg=g",
        "gg#______#ggwg=g",
        "gg##v#d#v#ggwg=g",
        "gggggg+gggggwg=g",
        "ffffff+ffffgwg=g",
        "============b===",
        "ggggggggggggwg=g",
        "ggggggggggggwg=g"
      ],
      "objects": {
        "drain grate": [
          4,
          4
        ],
        "shelf": [
          3,
          2
        ],
        "lamp": [
          8,
          2
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        2,
        1,
        9,
        8
      ]
    },
    "L": {
      "origin": [
        16,
        28
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "tgg########ggg=g",
        "tgg#______#ggg=g",
        "tgg#______#ggg=g",
        "tgg#______#ggg=g",
        "gggv______#ggg=g",
        "ggg#______#ggg=g",
        "ggg#v#d#v##ggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "guest book": [
          4,
          4
        ],
        "ledger": [
          7,
          4
        ],
        "shelf": [
          4,
          3
        ],
        "lamp": [
          9,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        3,
        2,
        10,
        8
      ]
    },
    "M": {
      "origin": [
        32,
        28
      ],
      "stage": 3,
      "rows": [
        "ttttggggggggrg=g",
        "t##########grg=g",
        "t#________#grg=g",
        "t#________#grg=g",
        "t#________#grg=g",
        "t#________vgrg=g",
        "g#________#grg=g",
        "g#________#grg=g",
        "g###v#d#v##grg=g",
        "gggggg+gggggrg=g",
        "ffffff+ffffgrg=g",
        "============r===",
        "ggggggggggggrg=g",
        "ggggggggggggrg=g"
      ],
      "objects": {
        "signal lever": [
          4,
          4
        ],
        "train order": [
          7,
          4
        ],
        "shelf": [
          2,
          2
        ],
        "lamp": [
          9,
          2
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        1,
        1,
        10,
        8
      ]
    },
    "N": {
      "origin": [
        48,
        28
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tggggggggggggg=g",
        "tg########gggg=g",
        "tg#______#gggg=g",
        "tg#______#gggg=g",
        "tg#______#gggg=g",
        "ggv______#gggg=g",
        "gg#______#gggg=g",
        "gg##v#d#v#gggg=g",
        "gggggg+ggggggg=g",
        "ffffff+ffffggg=g",
        "================",
        "gggggggggggggg=g",
        "gggggggggggggg=g"
      ],
      "objects": {
        "dispatch board": [
          4,
          4
        ],
        "shelf": [
          3,
          3
        ],
        "lamp": [
          8,
          3
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        2,
        2,
        9,
        8
      ]
    },
    "O": {
      "origin": [
        64,
        28
      ],
      "stage": 3,
      "rows": [
        "ttttgggggggggg=g",
        "tgg#######gggg=g",
        "tgg#_____#ggwg=g",
        "tgg#_____#ggwg=g",
        "tgg#_____#ggwg=g",
        "tgg#_____#ggwg=g",
        "ggg#_____#ggwg=g",
        "ggg#_____#ggwg=g",
        "ggg#v#d#v#ggwg=g",
        "gggggg+gggggwg=g",
        "ffffff+ffffgwg=g",
        "============b===",
        "ggggggggggggwg=g",
        "ggggggggggggwg=g"
      ],
      "objects": {
        "line key": [
          4,
          4
        ],
        "shelf": [
          4,
          2
        ],
        "lamp": [
          8,
          2
        ]
      },
      "incident": [
        5,
        9
      ],
      "story": [
        8,
        5
      ],
      "door": [
        6,
        8
      ],
      "bounds": [
        3,
        1,
        9,
        8
      ]
    }
  },
  "calendar": [
    {
      "day": 1,
      "weather": [
        "Rain",
        "Clear"
      ],
      "cue": "A dial clicks in the dark",
      "watch": "quiet if braced",
      "thread": "M01"
    },
    {
      "day": 2,
      "weather": [
        "Rain",
        "Clear"
      ],
      "cue": "Ira names the filter",
      "watch": "quiet if braced",
      "thread": "M02"
    },
    {
      "day": 3,
      "weather": [
        "Fog",
        "Clear"
      ],
      "cue": "Dew outlines the seed row",
      "watch": "quiet if braced",
      "thread": "M03"
    },
    {
      "day": 4,
      "weather": [
        "Rain",
        "Storm"
      ],
      "cue": "The loose brace knocks twice",
      "watch": "approach",
      "thread": "M04"
    },
    {
      "day": 5,
      "weather": [
        "Clear",
        "Fog"
      ],
      "cue": "A wet blanket slips off the rail",
      "watch": "quiet if braced",
      "thread": "M05"
    },
    {
      "day": 6,
      "weather": [
        "Fog",
        "Rain"
      ],
      "cue": "Pip claws the seed packet",
      "watch": "approach",
      "thread": "M06"
    },
    {
      "day": 7,
      "weather": [
        "Rain",
        "Rain"
      ],
      "cue": "The porch lamp flickers",
      "watch": "approach",
      "thread": "M07"
    },
    {
      "day": 8,
      "weather": [
        "Clear",
        "Fog"
      ],
      "cue": "A knock comes from the west",
      "watch": "quiet if braced",
      "thread": "M08"
    },
    {
      "day": 9,
      "weather": [
        "Clear",
        "Clear"
      ],
      "cue": "The yellow shutters move",
      "watch": "quiet if braced",
      "thread": "M08"
    },
    {
      "day": 10,
      "weather": [
        "Storm",
        "Clear"
      ],
      "cue": "Flour blows across the sill",
      "watch": "approach",
      "thread": "M09"
    },
    {
      "day": 11,
      "weather": [
        "Clear",
        "Fog"
      ],
      "cue": "The office door sticks open",
      "watch": "approach",
      "thread": "M10"
    },
    {
      "day": 12,
      "weather": [
        "Clear",
        "Rain"
      ],
      "cue": "Reeds gather at the drain",
      "watch": "quiet if braced",
      "thread": "M11"
    },
    {
      "day": 13,
      "weather": [
        "Rain",
        "Rain"
      ],
      "cue": "The hall bell rings twice",
      "watch": "approach",
      "thread": "M12"
    },
    {
      "day": 14,
      "weather": [
        "Clear",
        "Rain"
      ],
      "cue": "The office shutter drops at dusk",
      "watch": "approach",
      "thread": "M10"
    },
    {
      "day": 15,
      "weather": [
        "Overcast",
        "Clear"
      ],
      "cue": "The grille catches halfway",
      "watch": "quiet if braced",
      "thread": "M13"
    },
    {
      "day": 16,
      "weather": [
        "Clear",
        "Clear"
      ],
      "cue": "The railway bell repeats",
      "watch": "approach",
      "thread": "M14"
    },
    {
      "day": 17,
      "weather": [
        "Rain",
        "Fog"
      ],
      "cue": "A pallet shifts at Freight Cut",
      "watch": "approach",
      "thread": "M15"
    },
    {
      "day": 18,
      "weather": [
        "Fog",
        "Fog"
      ],
      "cue": "Pods rattle in the drying rack",
      "watch": "quiet if braced",
      "thread": "M16"
    },
    {
      "day": 19,
      "weather": [
        "Clear",
        "Clear"
      ],
      "cue": "A dark ring marks the gauge",
      "watch": "approach",
      "thread": "M17"
    },
    {
      "day": 20,
      "weather": [
        "Overcast",
        "Overcast"
      ],
      "cue": "Three broken tones sound",
      "watch": "quiet if braced",
      "thread": "M18"
    },
    {
      "day": 21,
      "weather": [
        "Rain",
        "Clear"
      ],
      "cue": "Three tags appear at dispatch",
      "watch": "approach",
      "thread": "M19–21"
    },
    {
      "day": 22,
      "weather": [
        "Snow",
        "Overcast"
      ],
      "cue": "A cart wheel rings on stone",
      "watch": "approach",
      "thread": "M19–21"
    },
    {
      "day": 23,
      "weather": [
        "Overcast",
        "Clear"
      ],
      "cue": "The bottom page comes loose",
      "watch": "quiet if braced",
      "thread": "M22"
    },
    {
      "day": 24,
      "weather": [
        "Snow",
        "Snow"
      ],
      "cue": "A date shows through the ink",
      "watch": "approach",
      "thread": "M23"
    },
    {
      "day": 25,
      "weather": [
        "Overcast",
        "Clear"
      ],
      "cue": "The high flag disappears into snow",
      "watch": "approach",
      "thread": "M24"
    },
    {
      "day": 26,
      "weather": [
        "Overcast",
        "Snow"
      ],
      "cue": "A voice reads an empty address",
      "watch": "quiet if braced",
      "thread": "M25"
    },
    {
      "day": 27,
      "weather": [
        "Snow",
        "Snow"
      ],
      "cue": "Someone knocks for a bed",
      "watch": "approach",
      "thread": "M26"
    },
    {
      "day": 28,
      "weather": [
        "Snow",
        "Snow"
      ],
      "cue": "The pass post creaks in the thaw",
      "watch": "approach",
      "thread": "M24"
    },
    {
      "day": 29,
      "weather": [
        "Clear",
        "Rain"
      ],
      "cue": "The bridge bell calls at dawn",
      "watch": "quiet if braced",
      "thread": "M27"
    },
    {
      "day": 30,
      "cue": "The hook taps the front door",
      "watch": "approach",
      "thread": "M28",
      "weather": [
        "Overcast",
        "Rain"
      ]
    }
  ],
  "missions": [
    {
      "id": "M01",
      "area": "G",
      "anchor": "shortwave",
      "tile": [
        5,
        7
      ],
      "days": [
        1,
        2
      ],
      "after": null
    },
    {
      "id": "M02",
      "area": "I",
      "anchor": "water pump",
      "tile": [
        12,
        6
      ],
      "days": [
        1,
        3
      ],
      "after": "M01"
    },
    {
      "id": "M03",
      "area": "G",
      "anchor": "exchange tray",
      "tile": [
        4,
        7
      ],
      "days": [
        1,
        3
      ],
      "after": "M01"
    },
    {
      "id": "M04",
      "area": "G",
      "anchor": "workbench",
      "tile": [
        9,
        6
      ],
      "days": [
        1,
        3
      ],
      "after": "M03"
    },
    {
      "id": "M05",
      "area": "G",
      "anchor": "stove",
      "tile": [
        3,
        3
      ],
      "days": [
        2,
        5
      ],
      "after": null
    },
    {
      "id": "M06",
      "area": "G",
      "anchor": "seed bed",
      "tile": [
        12,
        5
      ],
      "days": [
        3,
        7
      ],
      "after": null
    },
    {
      "id": "M07",
      "area": "G",
      "anchor": "porch lamp",
      "tile": [
        7,
        9
      ],
      "days": [
        5,
        8
      ],
      "after": "M01"
    },
    {
      "id": "M08",
      "area": "F",
      "anchor": "linen chest",
      "tile": [
        4,
        4
      ],
      "days": [
        8,
        12
      ],
      "after": "M07"
    },
    {
      "id": "M09",
      "area": "H",
      "anchor": "bread tin",
      "tile": [
        4,
        4
      ],
      "days": [
        8,
        13
      ],
      "after": null
    },
    {
      "id": "M10",
      "area": "I",
      "anchor": "parts crate",
      "tile": [
        4,
        4
      ],
      "days": [
        8,
        14
      ],
      "after": null
    },
    {
      "id": "M11",
      "area": "K",
      "anchor": "drain grate",
      "tile": [
        4,
        4
      ],
      "days": [
        9,
        14
      ],
      "after": "M02"
    },
    {
      "id": "M12",
      "area": "L",
      "anchor": "guest book",
      "tile": [
        4,
        4
      ],
      "days": [
        11,
        15
      ],
      "after": "M08"
    },
    {
      "id": "M13",
      "area": "J",
      "anchor": "filter case",
      "tile": [
        4,
        4
      ],
      "days": [
        15,
        19
      ],
      "after": "M09"
    },
    {
      "id": "M14",
      "area": "M",
      "anchor": "signal lever",
      "tile": [
        4,
        4
      ],
      "days": [
        15,
        20
      ],
      "after": null
    },
    {
      "id": "M15",
      "area": "D",
      "anchor": "pallet",
      "tile": [
        4,
        4
      ],
      "days": [
        15,
        21
      ],
      "after": "M14"
    },
    {
      "id": "M16",
      "area": "A",
      "anchor": "drying rack",
      "tile": [
        4,
        4
      ],
      "days": [
        16,
        22
      ],
      "after": "M06"
    },
    {
      "id": "M17",
      "area": "B",
      "anchor": "water gauge",
      "tile": [
        11,
        7
      ],
      "days": [
        16,
        22
      ],
      "after": "M11"
    },
    {
      "id": "M18",
      "area": "C",
      "anchor": "relay",
      "tile": [
        4,
        4
      ],
      "days": [
        17,
        23
      ],
      "after": "M10"
    },
    {
      "id": "M19",
      "area": "N",
      "anchor": "dispatch board",
      "tile": [
        4,
        4
      ],
      "days": [
        19,
        22
      ],
      "after": "M14"
    },
    {
      "id": "M20",
      "area": "N",
      "anchor": "dispatch board",
      "tile": [
        4,
        4
      ],
      "days": [
        19,
        22
      ],
      "after": "M14"
    },
    {
      "id": "M21",
      "area": "N",
      "anchor": "dispatch board",
      "tile": [
        4,
        4
      ],
      "days": [
        19,
        22
      ],
      "after": "M14"
    },
    {
      "id": "M22",
      "area": "L",
      "anchor": "ledger",
      "tile": [
        7,
        4
      ],
      "days": [
        23,
        26
      ],
      "after": "M12"
    },
    {
      "id": "M23",
      "area": "M",
      "anchor": "train order",
      "tile": [
        7,
        4
      ],
      "days": [
        23,
        27
      ],
      "after": "M14"
    },
    {
      "id": "M24",
      "area": "E",
      "anchor": "pass marker",
      "tile": [
        11,
        7
      ],
      "days": [
        24,
        28
      ],
      "after": "M17"
    },
    {
      "id": "M25",
      "area": "C",
      "anchor": "call sheet",
      "tile": [
        7,
        4
      ],
      "days": [
        25,
        29
      ],
      "after": "M18"
    },
    {
      "id": "M26",
      "area": "G",
      "anchor": "cot",
      "tile": [
        8,
        3
      ],
      "days": [
        26,
        29
      ],
      "after": "M15"
    },
    {
      "id": "M27",
      "area": "O",
      "anchor": "line key",
      "tile": [
        4,
        4
      ],
      "days": [
        29,
        30
      ],
      "after": null
    },
    {
      "id": "M28",
      "area": "G",
      "anchor": "key hook",
      "tile": [
        7,
        7
      ],
      "days": [
        30,
        30
      ],
      "after": null
    }
  ],
  "columns": {
    "pieces": [
      "planks",
      "fittings",
      "hitPoints"
    ],
    "tools": [
      "seconds",
      "stamina"
    ],
    "food": [
      "fullness",
      "hydration"
    ],
    "recipes": [
      "produce",
      "water",
      "flour",
      "jar",
      "tea",
      "power",
      "gameMinutes"
    ],
    "wounds": [
      "bleedPerHour",
      "treatmentSeconds",
      "healHours"
    ],
    "verbs": [
      "windupSeconds",
      "activeSeconds",
      "recoverySeconds",
      "stamina",
      "rangeTiles",
      "damage"
    ],
    "animation": [
      "framesPerDirection",
      "fps"
    ],
    "footprintTiles": [
      "width",
      "depth",
      "height"
    ],
    "bounds": [
      "west",
      "north",
      "east",
      "south"
    ],
    "tile": [
      "x",
      "z"
    ],
    "weather": [
      "morning",
      "afternoon"
    ],
    "days": [
      "opens",
      "lastInclusive"
    ],
    "hudRect": [
      "x",
      "y",
      "width",
      "height"
    ]
  }
} as const
