//=============================================================================
// ILB_CustomFunctions.js
//=============================================================================

/*:
 * @plugindesc Exposes a global object $f to store custom functions for use in script calls.
 *
 * @author I_LIKE_BREAD7
 *
 * @help
 * This plugin creates a global object $f. You can add any functions you want to $f and 
 * then call them using script calls. This is useful for organizing custom game functions.
 * You can also include multiple copies of this plugin with different filenames for better
 * code separation.
 * 
 * Example usage:
 * Add a function to the plugin in the designated space like this
 *   $f.myFunction = function(param1, param2) {
 *       // Your code here
 *       console.log("Function called with params:", param1, param2);
 *   };
 *
 * Then in a script call, use like this:
 *   $f.myFunction("hello", 42);
 */

var $f = $f || {};

(function () {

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
                { type: ENEMY_TYPES.ZAKO, dropRate: 0.1, dropItems: [ { item: 'potion' } ] }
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
                { type: ENEMY_TYPES.ZAKO, dropRate: 0.2, dropItems: [ { item: 'potion' } ] }
            ],
            bossFloors: [
                { floor: 2, boss: BOSS_TYPES.BOSS },
                { floor: 4, boss: BOSS_TYPES.BOSS }
            ]
        }
    ];
    $f.DUNGEON_DATA = DUNGEON_DATA;

    $f.getEnemyData = enemyEvent => {
        const data = ENEMY_DATA.get(enemyEvent.quiz.enemyType);
        const form = enemyEvent.quiz.form;
        if (data?.forms?.[form]) {
            return { ...data, ...data.forms[form] };
        }
        return data;
    }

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
    
    function isMaxFloor(level, floor) {
        const dungeonData = DUNGEON_DATA[level - 1];
        
        // fallback for testing
        if (!dungeonData) {
            return 1;
        }

        return floor >= dungeonData.floors;
    }
    $f.isMaxFloor = () => isMaxFloor($nv.dungeonLevel, $nv.currentFloor);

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

})();