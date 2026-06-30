import type { AircraftModule } from '@/types/catalog';

/**
 * F/A-18C Hornet action catalog.
 *
 * Every `id` here is a REAL DCS command diff key, harvested from working
 * F/A-18C `.diff.lua` files (verified against the current module: cockpit device
 * id `cd13` is the HOTAS, `cd12`/`cd6`/`cd8`/etc. are throttle-side panels, and
 * `cdnil` are general/UI commands). This means a generated profile binds these
 * actions correctly when imported into DCS.
 *
 * This is a curated subset focused on HOTAS-relevant controls. The full catalog
 * (all ~1000 commands) is a future data task that parses the module's
 * `default.lua` directly (see the scraping milestone).
 */

export const CATEGORIES = [
  'Flight Control',
  'Weapons',
  'Sensors & Radar',
  'Countermeasures',
  'Comms',
  'Engine & Fuel',
  'View',
  'General',
] as const;

export const FA_18C: AircraftModule = {
  id: 'fa-18c',
  name: 'F/A-18C Hornet',
  dcsFolder: 'FA-18C_hornet',
  categories: [...CATEGORIES],
  actions: [
    // ---- Flight Control (axes) ----
    { id: 'a2001cdnil', name: 'Pitch', category: 'Flight Control', type: 'axis' },
    { id: 'a2002cdnil', name: 'Roll', category: 'Flight Control', type: 'axis' },
    { id: 'a2003cdnil', name: 'Rudder', category: 'Flight Control', type: 'axis' },
    { id: 'a2004cdnil', name: 'Thrust', category: 'Flight Control', type: 'axis' },
    { id: 'a2005cdnil', name: 'Thrust (Left Engine)', category: 'Flight Control', type: 'axis' },
    { id: 'a2006cdnil', name: 'Thrust (Right Engine)', category: 'Flight Control', type: 'axis' },

    // ---- Flight Control (trim / paddle / brakes) ----
    { id: 'dnilp3014u3014cd13vdnilvp1vu0', name: 'Trimmer Switch - PULL (Climb)', category: 'Flight Control', type: 'key' },
    { id: 'dnilp3015u3015cd13vdnilvp1vu0', name: 'Trimmer Switch - PUSH (Descend)', category: 'Flight Control', type: 'key' },
    { id: 'dnilp3016u3016cd13vdnilvp1vu0', name: 'Trimmer Switch - Left Wing Down', category: 'Flight Control', type: 'key' },
    { id: 'dnilp3017u3017cd13vdnilvp1vu0', name: 'Trimmer Switch - Right Wing Down', category: 'Flight Control', type: 'key' },
    { id: 'd3013pnilu3013cd13vd1vpnilvu0', name: 'Undesignate / Nosewheel Steering', category: 'Flight Control', type: 'key' },
    { id: 'd3018pnilu3018cd13vd1vpnilvu0', name: 'Autopilot / NWS Disengage (Paddle)', category: 'Flight Control', type: 'key' },
    { id: 'd3035pnilu3035cd13vd-1vpnilvu0', name: 'Speed Brake Switch - Extend', category: 'Flight Control', type: 'key' },
    { id: 'd3035pnilunilcd13vd0vpnilvunil', name: 'Speed Brake Switch - Off', category: 'Flight Control', type: 'key' },
    { id: 'd3035pnilunilcd13vd1vpnilvunil', name: 'Speed Brake Switch - Retract', category: 'Flight Control', type: 'key' },

    // ---- Weapons ----
    { id: 'd3002pnilu3002cd13vd1vpnilvu0', name: 'Gun Trigger - Second Detent (Fire)', category: 'Weapons', type: 'key' },
    { id: 'd3003pnilu3003cd13vd1vpnilvu0', name: 'Weapon Release Button', category: 'Weapons', type: 'key' },
    { id: 'd3010pnilu3010cd13vd1vpnilvu0', name: 'Select Gun', category: 'Weapons', type: 'key' },
    { id: 'd3009pnilu3009cd13vd1vpnilvu0', name: 'Select Sparrow', category: 'Weapons', type: 'key' },
    { id: 'd3011pnilu3011cd13vd1vpnilvu0', name: 'Select AMRAAM', category: 'Weapons', type: 'key' },
    { id: 'd3012pnilu3012cd13vd1vpnilvu0', name: 'Select Sidewinder', category: 'Weapons', type: 'key' },
    { id: 'd3031pnilu3031cd13vd1vpnilvu0', name: 'Cage / Uncage Button', category: 'Weapons', type: 'key' },

    // ---- Sensors & Radar ----
    { id: 'd3005pnilu3005cd13vd1vpnilvu0', name: 'Sensor Control Switch - Forward', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3006pnilu3006cd13vd1vpnilvu0', name: 'Sensor Control Switch - Aft', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3007pnilu3007cd13vd1vpnilvu0', name: 'Sensor Control Switch - Left', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3008pnilu3008cd13vd1vpnilvu0', name: 'Sensor Control Switch - Right', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3045pnilu3045cd13vd1vpnilvu0', name: 'Sensor Control Switch - Depress', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3019pnilu3019cd13vd1vpnilvu0', name: 'TDC - Up', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3020pnilu3020cd13vd1vpnilvu0', name: 'TDC - Down', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3021pnilu3021cd13vd1vpnilvu0', name: 'TDC - Left', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3022pnilu3022cd13vd1vpnilvu0', name: 'TDC - Right', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3023pnilu3023cd13vd1vpnilvu0', name: 'TDC - Depress', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3024pnilu3024cd13vd1vpnilvu0', name: 'Radar Elevation Control - Up', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3025pnilu3025cd13vd1vpnilvu0', name: 'Radar Elevation Control - Down', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3034pnilu3034cd13vd1vpnilvu0', name: 'RAID / FLIR FOV Select Button', category: 'Sensors & Radar', type: 'key' },
    { id: 'd3004pnilu3004cd13vd1vpnilvu0', name: 'RECCE Event Mark Switch', category: 'Sensors & Radar', type: 'key' },

    // ---- Countermeasures ----
    { id: 'd3032pnilu3032cd13vd1vpnilvu0', name: 'Dispense Switch - Forward (Chaff)', category: 'Countermeasures', type: 'key' },
    { id: 'd3033pnilu3033cd13vd-1vpnilvu0', name: 'Dispense Switch - Aft (Flare)', category: 'Countermeasures', type: 'key' },

    // ---- Comms ----
    { id: 'd3027pnilu3027cd13vd0.2vpnilvu0', name: 'COMM Switch - COMM 1 (Radio Menu)', category: 'Comms', type: 'key' },
    { id: 'd3028pnilu3028cd13vd0.4vpnilvu0', name: 'COMM Switch - COMM 2 (Radio Menu)', category: 'Comms', type: 'key' },
    { id: 'd179pnilunilcdnilvdnilvpnilvunil', name: 'Communication Menu', category: 'Comms', type: 'key' },

    // ---- Engine & Fuel ----
    { id: 'd3001pnilu3001cd12vd1vpnilvu0', name: 'APU Control Switch - On/Off', category: 'Engine & Fuel', type: 'key' },
    { id: 'd3015pnilu3015cd12vd-1vpnilvu0', name: 'Engine Crank Switch - Left', category: 'Engine & Fuel', type: 'key' },
    { id: 'd3016pnilu3016cd12vd1vpnilvu0', name: 'Engine Crank Switch - Right', category: 'Engine & Fuel', type: 'key' },

    // ---- View ----
    { id: 'a2012cdnil', name: 'Zoom View', category: 'View', type: 'axis' },

    // ---- General ----
    { id: 'd851pnilunilcdnilvdnilvpnilvunil', name: 'Show Controls Indicator', category: 'General', type: 'key' },
    { id: 'd835pnilunilcdnilvdnilvpnilvunil', name: 'Show Pilot Body', category: 'General', type: 'key' },
    { id: 'd1673pnilunilcdnilvdnilvpnilvunil', name: 'Chat Show/Hide', category: 'General', type: 'key' },
    { id: 'd157pnilunilcdnilvdnilvpnilvunil', name: 'Frame Rate Counter', category: 'General', type: 'key' },
    { id: 'd51pnilunilcdnilvdnilvpnilvunil', name: 'End Mission', category: 'General', type: 'key' },
    { id: 'd52pnilunilcdnilvdnilvpnilvunil', name: 'Pause', category: 'General', type: 'key' },
  ],
};
