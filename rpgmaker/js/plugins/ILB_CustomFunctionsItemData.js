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

    const DUNGEON_ITEMS = [
        // Dungeon 1
        new Map([
            [ 'potion', 0.1 ],
            [ 'power', 0.1 ],
            [ 'defense', 0.1 ]
        ]),

        // Dungeon 2
        new Map([
            [ 'potion', 0.2 ],
            [ 'power', 0.2 ],
            [ 'defense', 0.2 ]
        ])
    ];

        /**
     * 
     * @param {{meta: { item: string }}} itemEventData 
     * @returns 
     */
    $f.itemRateRoom = itemEventData => {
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

})();