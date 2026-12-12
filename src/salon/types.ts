import * as THREE from 'three';

export type TimeOfDay = 'day' | 'dusk' | 'night';

export type ZoneCategory = 'outdoor' | 'lobby' | 'reception' | 'lookbook' | 'styling' | 'shampoo' | 'back';

export interface TeleportZone {
  id: string;
  label: string;
  sublabel: string;
  position: [number, number, number];
  yaw: number;
  category: ZoneCategory;
  requiresDoorOpen?: boolean;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  isDoor?: boolean;
}

export interface CameraBoundsZone {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  targetDistance: number;
  ceilingY: number;
}

export type InteractiveId =
  | 'door'
  | 'recommend-board'
  | 'sign-lightbox'
  | 'reception-desk'
  | 'lookbook-wall'
  | 'styling-station'
  | 'shampoo-booth'
  | 'color-bar'
  | 'retail-shelf'
  | 'vip-suite'
  | 'prep-room'
  | 'laundry-restroom';

export interface InteractiveTarget {
  id: InteractiveId;
  label: string;
  object: THREE.Object3D;
}

export type SalonModalKind =
  | 'recommend'
  | 'reception'
  | 'lookbook'
  | 'styling'
  | 'shampoo'
  | 'color'
  | 'retail'
  | 'vip'
  | 'prep'
  | 'laundry'
  | null;

export interface SalonMissionProgress {
  completedActions: string[];
  visitedBlocks: string[];
  visitedTimeModes: TimeOfDay[];
}

export interface SalonSceneState {
  timeOfDay: TimeOfDay;
  doorOpen: boolean;
  nearInteractive: InteractiveId | null;
  currentZoneLabel: string;
  cameraDistance: number;
}
