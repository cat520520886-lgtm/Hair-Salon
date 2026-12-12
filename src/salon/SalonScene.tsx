import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { createEnvironmentRig } from './environment';
import { buildSalonArchitecture } from './architecture';
import { buildWindowDisplay } from './windowDisplay';
import { createCharacterController } from './character';
import { InteractiveId, TeleportZone, TimeOfDay } from './types';

export interface SalonSceneHandle {
  teleportTo: (zone: TeleportZone) => void;
  stepInsideDoor: () => void;
}

interface SalonSceneProps {
  timeOfDay: TimeOfDay;
  doorOpen: boolean;
  joystickVectorRef: { current: { x: number; y: number } };
  onNearInteractiveChange: (target: InteractiveId | null) => void;
  onZoneChange: (zoneLabel: string) => void;
  onInteractObject: (target: InteractiveId) => void;
  onTeleportZonesReady: (zones: TeleportZone[]) => void;
  onVisitedBlock: (blockKey: string) => void;
}

const ZONE_LABELS: Record<string, string> = {
  outdoor: '街景外觀與櫥窗',
  lobby: '迎賓玄關與接待大廳',
  reception: '預約接待櫃檯',
  waiting: '候位休息區',
  lookbook: '髮型風格與色卡諮詢牆',
  styling: '剪髮造型鏡台區',
  shampoo: '洗髮護髮按摩區',
  color: '染燙調配吧台與加熱區',
  retail: '美髮產品與禮盒試用區',
  vip: 'VIP 獨立包廂沙龍區',
  prep: '造型師休息與備品準備室',
  laundry: '洗手間與後場毛巾洗滌間',
};

function mapZoneToBlockKey(zoneId: string): string {
  if (zoneId === 'outdoor') return 'block1';
  if (zoneId === 'lobby' || zoneId === 'reception' || zoneId === 'waiting' || zoneId === 'lookbook') return 'block2';
  if (zoneId === 'styling') return 'block3';
  if (zoneId === 'shampoo') return 'block4';
  if (zoneId === 'color') return 'block5';
  if (zoneId === 'retail') return 'block6';
  if (zoneId === 'vip' || zoneId === 'prep') return 'block7';
  if (zoneId === 'laundry') return 'block8';
  return 'block1';
}

export const SalonScene = forwardRef<SalonSceneHandle, SalonSceneProps>(function SalonScene(
  {
    timeOfDay,
    doorOpen,
    joystickVectorRef,
    onNearInteractiveChange,
    onZoneChange,
    onInteractObject,
    onTeleportZonesReady,
    onVisitedBlock,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const timeRef = useRef<TimeOfDay>(timeOfDay);
  const doorOpenRef = useRef<boolean>(doorOpen);
  const callbacksRef = useRef({
    onNearInteractiveChange,
    onZoneChange,
    onInteractObject,
    onTeleportZonesReady,
    onVisitedBlock,
  });

  useEffect(() => {
    timeRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    doorOpenRef.current = doorOpen;
  }, [doorOpen]);

  useEffect(() => {
    callbacksRef.current = {
      onNearInteractiveChange,
      onZoneChange,
      onInteractObject,
      onTeleportZonesReady,
      onVisitedBlock,
    };
  }, [onNearInteractiveChange, onZoneChange, onInteractObject, onTeleportZonesReady, onVisitedBlock]);

  const controllerRef = useRef<ReturnType<typeof createCharacterController> | null>(null);

  useImperativeHandle(ref, () => ({
    teleportTo(zone: TeleportZone) {
      controllerRef.current?.teleportTo(zone.position, zone.yaw);
    },
    stepInsideDoor() {
      // Position visitor neatly on the woven doormat inside the open salon entrance
      controllerRef.current?.teleportTo([-0.25, 0.12, 1.05], -0.22);
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rig = createEnvironmentRig(container);
    const arch = buildSalonArchitecture(rig);
    const windowDisplay = buildWindowDisplay(rig, arch.colliders, arch.interactives);
    const character = createCharacterController(rig.scene);
    controllerRef.current = character;

    callbacksRef.current.onTeleportZonesReady(arch.teleportZones);

    if (!rig.isSoftwareGl) {
      rig.renderer.compile(rig.scene, rig.camera);
    }

    // --- Input State (Keyboard + Pointer Look + Tap Raycast) ---
    const keys: Record<string, boolean> = {};
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let pointerMovedDist = 0;

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNDC = new THREE.Vector2();
    const interactiveMeshes = arch.interactives.map((item) => item.object);

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const canvas = rig.renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      pointerMovedDist = 0;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      pointerMovedDist += Math.hypot(dx, dy);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      character.addLookDelta(dx * 0.0052, dy * 0.0042);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (pointerMovedDist < 8) {
        const rect = canvas.getBoundingClientRect();
        pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, rig.camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          const found = arch.interactives.find((i) => i.object === hitObj);
          if (found) {
            callbacksRef.current.onInteractObject(found.id);
          }
        }
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      rig.resize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // --- Animation Loop with Software-WebGL Pacing ---
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastNear: InteractiveId | null = null;
    let lastZone = '';
    let lastBlockKey = '';
    const doorCheckPos = new THREE.Vector3(-0.3, 0.1, 2.2);

    function afterDraw(cb: () => void) {
      const gl = rig.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = clock.getDelta();
      const elapsed = clock.elapsedTime;

      rig.setTimeOfDay(timeRef.current);
      rig.update(delta);

      const kbX =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      const kbZ =
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) -
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);

      const joy = joystickVectorRef.current;
      const moveX = THREE.MathUtils.clamp(kbX + joy.x, -1, 1);
      const moveZ = THREE.MathUtils.clamp(kbZ + joy.y, -1, 1);
      character.setMoveInput(moveX, moveZ);

      arch.update(delta, doorOpenRef.current, elapsed);
      const { zoneId } = character.update(
        delta,
        arch.colliders,
        arch.cameraOccluders,
        arch.cameraZones,
        doorOpenRef.current,
        rig.camera
      );

      const pPos = character.group.position;
      const distToBoard = pPos.distanceTo(windowDisplay.recommendWorldPos);
      const distToDoor = pPos.distanceTo(doorCheckPos);
      const distToReception = pPos.distanceTo(arch.receptionWorldPos);
      const distToLookbook = pPos.distanceTo(arch.lookbookWorldPos);
      const distToWaiting = pPos.distanceTo(arch.waitingWorldPos);

      let minDistToStyling = Infinity;
      for (const sp of arch.stylingPositions) {
        const d = pPos.distanceTo(sp);
        if (d < minDistToStyling) minDistToStyling = d;
      }

      let minDistToShampoo = Infinity;
      for (const bp of arch.shampooPositions) {
        const d = pPos.distanceTo(bp);
        if (d < minDistToShampoo) minDistToShampoo = d;
      }

      let minDistToColor = Infinity;
      for (const cp of arch.colorPositions) {
        const d = pPos.distanceTo(cp);
        if (d < minDistToColor) minDistToColor = d;
      }

      let minDistToRetail = Infinity;
      for (const rp of arch.retailPositions) {
        const d = pPos.distanceTo(rp);
        if (d < minDistToRetail) minDistToRetail = d;
      }

      let minDistToVip = Infinity;
      for (const vp of arch.vipPositions) {
        const d = pPos.distanceTo(vp);
        if (d < minDistToVip) minDistToVip = d;
      }

      let minDistToPrep = Infinity;
      for (const pp of arch.prepPositions) {
        const d = pPos.distanceTo(pp);
        if (d < minDistToPrep) minDistToPrep = d;
      }

      let minDistToLaundry = Infinity;
      for (const lp of arch.laundryPositions) {
        const d = pPos.distanceTo(lp);
        if (d < minDistToLaundry) minDistToLaundry = d;
      }

      let nextNear: InteractiveId | null = null;
      if (pPos.z < 1.9) {
        // Interior Block 2-8 proximity checks take precedence once inside
        if (pPos.z < -7.75 && pPos.x < -2.05 && minDistToVip < 2.45) {
          nextNear = 'vip-suite';
        } else if (pPos.z < -7.90 && pPos.x >= -2.05 && pPos.x < 4.20 && minDistToPrep < 2.45) {
          nextNear = 'prep-room';
        } else if (pPos.z < -7.90 && pPos.x >= 4.20 && minDistToLaundry < 2.45) {
          nextNear = 'laundry-restroom';
        } else if (distToReception < 2.25) {
          nextNear = 'reception-desk';
        } else if (pPos.x > 3.55 && pPos.z < -2.65 && minDistToShampoo < 2.45) {
          nextNear = 'shampoo-booth';
        } else if (pPos.x >= -3.45 && pPos.x <= 3.35 && pPos.z < -4.25 && minDistToColor < 2.45) {
          nextNear = 'color-bar';
        } else if (minDistToStyling < 2.35) {
          nextNear = 'styling-station';
        } else if (pPos.x > 5.35 && pPos.z > -2.05 && minDistToRetail < 2.25) {
          nextNear = 'retail-shelf';
        } else if (distToLookbook < 2.4 || distToWaiting < 1.85) {
          nextNear = 'lookbook-wall';
        } else if (distToDoor < 1.65) {
          nextNear = 'door';
        }
      } else {
        // Exterior Block 1 proximity checks strictly preserved
        if (distToBoard < 3.4) {
          nextNear = 'recommend-board';
        } else if (distToDoor < 4.2) {
          nextNear = 'door';
        }
      }

      if (nextNear !== lastNear) {
        lastNear = nextNear;
        callbacksRef.current.onNearInteractiveChange(nextNear);
      }

      const zoneLabel = ZONE_LABELS[zoneId] ?? '街景外觀與櫥窗';
      if (zoneLabel !== lastZone) {
        lastZone = zoneLabel;
        callbacksRef.current.onZoneChange(zoneLabel);
      }

      const blockKey = mapZoneToBlockKey(zoneId);
      if (blockKey !== lastBlockKey) {
        lastBlockKey = blockKey;
        callbacksRef.current.onVisitedBlock(blockKey);
      }

      if (rig.isSoftwareGl || !rig.composer) {
        rig.renderer.render(rig.scene, rig.camera);
      } else {
        rig.composer.render();
      }

      if (rig.isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      character.dispose();
      windowDisplay.dispose();
      arch.dispose();
      rig.dispose();
      controllerRef.current = null;
    };
  }, [joystickVectorRef]);

  return <div ref={containerRef} className="w-full h-full relative cursor-grab active:cursor-grabbing" />;
});
