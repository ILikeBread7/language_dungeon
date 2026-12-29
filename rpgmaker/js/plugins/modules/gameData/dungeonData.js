import { POTION } from './itemData.js';

export function init() {}   // stub for import

const $f = globalThis.$f || {};

const ENEMY_TYPES = Object.freeze({
    ZAKO: 'zako',

    BAT: 'bat',
    EXPLODES: 'explodes',
    AREA: 'area',
    FORMS: 'forms',
    ARCHER: 'archer',
    AREA_ATTACKS: 'areaAttacks',
    TELEPORTS: 'teleports'
});
$f.ENEMY_TYPES = ENEMY_TYPES;

const BOSS_TYPES = Object.freeze({
    BOSS: 'boss'
});
$f.BOSS_TYPES = BOSS_TYPES;

const ENEMY_DATA = new Map([
    [ ENEMY_TYPES.ZAKO, { maxHp: 30, attack: 10, defense: 1 } ],

    [ ENEMY_TYPES.BAT, { maxHp: 30, attack: 20, defense: 1, countersArrows: true } ],
    [ ENEMY_TYPES.EXPLODES, { maxHp: 40, attack: 15, defense: 1, explodes: true, avoidsArrows: 10 } ],
    [ ENEMY_TYPES.AREA, { maxHp: 40, attack: 15, defense: 1, countersArea: true } ],
    [ ENEMY_TYPES.FORMS, {
        maxHp: 50, attack: 10, defense: 1, hasSpecialMovement: true,
        forms: {
            test1: { attack: 20, defense: 2 },
            test2: { attack: 5, defense: 0.5 }
        }
    } ],
    [ ENEMY_TYPES.ARCHER, { maxHp: 40, attack: 15, defense: 1, shootsArrows: true, avoidsArrows: -15 } ],
    [ ENEMY_TYPES.AREA_ATTACKS, { maxHp: 40, attack: 15, defense: 1, areaAttacks: true, avoidsArrows: 10 } ],
    [ ENEMY_TYPES.TELEPORTS, { maxHp: 60, attack: 15, defense: 1, teleports: true } ],

    [ BOSS_TYPES.BOSS, { maxHp: 80, attack: 30, defense: 0.8, hasSpecialMovement: true } ]
]);
$f.ENEMY_DATA = ENEMY_DATA;

const DUNGEON_DATA = [
    // Dungeon 1
    {
        floors: 2,
        height: 30,
        minRooms: 3,
        maxRooms: 5,
        minRoomSize: 4,
        maxRoomSize: 6,
        enemies: [
            { type: ENEMY_TYPES.ZAKO, dropRate: 0.1, dropItems: [ { item: POTION } ] }
        ],
        boss: BOSS_TYPES.BOSS
    },

    // Dungeon 2
    {
        floors: 4,
        height: floor => 25 + floor * 5,
        minRooms: floor => 3 + Math.floor(floor / 2),
        maxRooms: floor => 5 + Math.floor(floor / 2),
        minRoomSize: 4,
        maxRoomSize: 6,
        monsterHouse: 0.5,
        enemies: [
            { type: ENEMY_TYPES.ZAKO, dropRate: 0.2, dropItems: [ { item: POTION } ] }
        ],
        bossFloors: [
            { floor: 2, boss: BOSS_TYPES.BOSS },
            { floor: 4, boss: BOSS_TYPES.BOSS }
        ]
    }
];
$f.DUNGEON_DATA = DUNGEON_DATA;

/**
 * 
 * @param {{ quiz: { enemyType: string, form: string } }} enemyEvent 
 * @returns 
 */
function getEnemyData(enemyEvent) {
    const data = ENEMY_DATA.get(enemyEvent.quiz.enemyType);
    const form = enemyEvent.quiz.form;
    if (data?.forms?.[form]) {
        return { ...data, ...data.forms[form] };
    }
    return data;
}
$f.getEnemyData = getEnemyData;

function getRandomEnemyTypeWithData() {
    const level = $nv.dungeonLevel;
    const floor = $nv.currentFloor;
    
    // fallback for testing
    if (!DUNGEON_DATA[level - 1]) {
        const types = Object.values(ENEMY_TYPES);
        const randomType = types[Math.floor(Math.random() * types.length)];
        return getEnemyTypeWithData(randomType);
    }

    const type = getRandomEnemyTypeByDungeonLevel(level, floor);
    return getEnemyTypeWithData(type);
}
$f.getRandomEnemyTypeWithData = getRandomEnemyTypeWithData;

/**
 * 
 * @param {string} type 
 * @returns 
 */
function getEnemyTypeWithData(type) {
    return { type, data: ENEMY_DATA.get(type) };
}

/**
 * 
 * @param {number} level 
 * @param {number} floor 
 */
function getRandomEnemyTypeByDungeonLevel(level, floor) {
    const enemies = DUNGEON_DATA[level - 1].enemies;
    return enemies.find(enemy => {
        const rate = enemy.rate;
        return $f.checkRate(rate, floor);
    }).type;
}

/**
 * 
 * @param {number} level 
 * @param {number} floor 
 * @returns 
 */
function isBossFloor(level, floor) {
    const dungeonData = DUNGEON_DATA[level - 1];
    
    // fallback for testing
    if (!dungeonData) {
        return 1;
    }

    const bossFloors = dungeonData.bossFloors;
    if (!bossFloors) {
        return dungeonData.floors === floor;
    }

    return bossFloors.some(bossFloor => bossFloor.floor === floor);
}
$f.isBossFloor = () => isBossFloor($nv.dungeonLevel, $nv.currentFloor);

/**
 * 
 * @param {number} level 
 * @param {number} floor 
 * @returns 
 */
function isMaxFloor(level, floor) {
    const dungeonData = DUNGEON_DATA[level - 1];
    
    // fallback for testing
    if (!dungeonData) {
        return 1;
    }

    return floor >= dungeonData.floors;
}
$f.isMaxFloor = () => isMaxFloor($nv.dungeonLevel, $nv.currentFloor);

/**
 * 
 * @param {number} level 
 * @param {number} floor 
 * @returns 
 */
function getBoss(level, floor) {
    const dungeonData = DUNGEON_DATA[level - 1];
    
    // fallback for testing
    if (!dungeonData) {
        return BOSS_TYPES.BOSS;
    }

    const boss = dungeonData.boss;
    if (boss) {
        return boss;
    }

    const bossFloors = dungeonData.bossFloors;
    return bossFloors.find(bossFloor => bossFloor.floor === floor).boss;
}
$f.getBoss = () => getBoss($nv.dungeonLevel, $nv.currentFloor);

const ENEMY_TYPE_TO_INDEX_MAP = [ ...Object.values($f.ENEMY_TYPES), ...Object.values($f.BOSS_TYPES) ]
    .reduce((acc, curr, index) => {
        acc.set(curr, index);
        return acc;
    }, new Map());
$f.ENEMY_TYPE_TO_INDEX_MAP = ENEMY_TYPE_TO_INDEX_MAP;