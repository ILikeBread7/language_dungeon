export const POTION = 'potion';
export const POWER = 'power';
export const DEFENSE = 'defense';

export function init() {}   // stub for import

const $f = globalThis.$f || {};

const DUNGEON_ITEMS = [
    // Dungeon 1
    new Map([
        [ POTION, 0.1 ],
        [ POWER, 0.1 ],
        [ DEFENSE, 0.1 ]
    ]),

    // Dungeon 2
    new Map([
        [ POTION, 0.2 ],
        [ POWER, 0.2 ],
        [ DEFENSE, 0.2 ]
    ])
];

/**
 * 
 * @param {{meta: { item: string }}} itemEventData 
 * @returns 
 */
function itemRateRoom(itemEventData) {
    // return 1;   // For testing

    const itemName = itemEventData.meta.item;

    if ($ns.isBossFloor) {
        return 0;
    }

    const level = $nv.dungeonLevel;
    const levelItems = DUNGEON_ITEMS[level - 1];
    
    // fallback for testing
    if (!levelItems) {
        return 0.1;
    }

    const rate = levelItems.get(itemName);
    if (!rate) {
        return 0;
    }
    
    if (typeof rate === 'number') {
        return rate;
    }

    const floor = $nv.currentFloor;
    return rate(floor);
}
$f.itemRateRoom = itemRateRoom;