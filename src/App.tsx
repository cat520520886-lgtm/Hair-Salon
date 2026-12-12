import { useCallback, useRef, useState } from 'react';
import { SalonHUD } from './components/SalonHUD';
import { SalonScene, SalonSceneHandle } from './salon/SalonScene';
import type { InteractiveId, SalonMissionProgress, SalonModalKind, TeleportZone, TimeOfDay } from './salon/types';

export default function App() {
  const sceneRef = useRef<SalonSceneHandle | null>(null);
  const joystickVectorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [doorOpen, setDoorOpen] = useState(false);
  const [currentZoneLabel, setCurrentZoneLabel] = useState('街景外觀與櫥窗');
  const [nearInteractive, setNearInteractive] = useState<InteractiveId | null>('door');
  const [teleportZones, setTeleportZones] = useState<TeleportZone[]>([]);
  const [activeModal, setActiveModal] = useState<SalonModalKind>(null);

  const [completedActions, setCompletedActions] = useState<string[]>([]);
  const [visitedBlocks, setVisitedBlocks] = useState<string[]>(['block1']);
  const [visitedTimeModes, setVisitedTimeModes] = useState<TimeOfDay[]>(['day']);

  const recordAction = useCallback((actionId: string) => {
    setCompletedActions((prev) => (prev.includes(actionId) ? prev : [...prev, actionId]));
  }, []);

  const handleTimeOfDayChange = useCallback((mode: TimeOfDay) => {
    setTimeOfDay(mode);
    setVisitedTimeModes((prev) => (prev.includes(mode) ? prev : [...prev, mode]));
  }, []);

  const handleVisitedBlock = useCallback((blockKey: string) => {
    setVisitedBlocks((prev) => (prev.includes(blockKey) ? prev : [...prev, blockKey]));
  }, []);

  const openModalForTarget = useCallback(
    (target: InteractiveId) => {
      if (target === 'reception-desk') {
        setActiveModal('reception');
      } else if (target === 'lookbook-wall') {
        setActiveModal('lookbook');
      } else if (target === 'styling-station') {
        setActiveModal('styling');
      } else if (target === 'shampoo-booth') {
        setActiveModal('shampoo');
      } else if (target === 'color-bar') {
        setActiveModal('color');
      } else if (target === 'retail-shelf') {
        setActiveModal('retail');
      } else if (target === 'vip-suite') {
        setActiveModal('vip');
      } else if (target === 'prep-room') {
        setActiveModal('prep');
      } else if (target === 'laundry-restroom') {
        setActiveModal('laundry');
      } else {
        setDoorOpen(true);
        setActiveModal('recommend');
      }
    },
    []
  );

  const handleTriggerContextAction = useCallback(
    (target: InteractiveId) => {
      openModalForTarget(target);
    },
    [openModalForTarget]
  );

  const handleInteractObject = useCallback(
    (target: InteractiveId) => {
      if (target === 'door') {
        setDoorOpen((prev) => !prev);
        setActiveModal('recommend');
        return;
      }
      openModalForTarget(target);
    },
    [openModalForTarget]
  );

  const handleTeleport = useCallback((zone: TeleportZone) => {
    if (zone.requiresDoorOpen) {
      setDoorOpen(true);
    }
    setActiveModal(null);
    sceneRef.current?.teleportTo(zone);
  }, []);

  const handleStepInsideSalon = useCallback(() => {
    setDoorOpen(true);
    setActiveModal(null);
    sceneRef.current?.stepInsideDoor();
  }, []);

  const missionProgress: SalonMissionProgress = {
    completedActions,
    visitedBlocks,
    visitedTimeModes,
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#121417]">
      <SalonScene
        ref={sceneRef}
        timeOfDay={timeOfDay}
        doorOpen={doorOpen}
        joystickVectorRef={joystickVectorRef}
        onNearInteractiveChange={setNearInteractive}
        onZoneChange={setCurrentZoneLabel}
        onInteractObject={handleInteractObject}
        onTeleportZonesReady={setTeleportZones}
        onVisitedBlock={handleVisitedBlock}
      />
      <SalonHUD
        timeOfDay={timeOfDay}
        onTimeOfDayChange={handleTimeOfDayChange}
        doorOpen={doorOpen}
        onToggleDoor={() => setDoorOpen((prev) => !prev)}
        currentZoneLabel={currentZoneLabel}
        nearInteractive={nearInteractive}
        teleportZones={teleportZones}
        onTeleport={handleTeleport}
        activeModal={activeModal}
        onTriggerContextAction={handleTriggerContextAction}
        onCloseModal={() => setActiveModal(null)}
        onStepInsideSalon={handleStepInsideSalon}
        joystickVectorRef={joystickVectorRef}
        missionProgress={missionProgress}
        onRecordAction={recordAction}
      />
    </main>
  );
}
