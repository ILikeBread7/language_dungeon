import { ScrollableListComponent } from '../common/components/scrollable_list_component.js';
import { HideableOpenable } from '../common/helpers/hideable_openable.js';
import { SelectableChoicesList } from '../common/helpers/selectable_choices_list.js';
import { SelectableFullGamelog } from '../common/helpers/selectable_full_gamelog.js';
import { SelectableItems } from '../common/helpers/selectable_items.js';
import { SelectableOptionsMenu } from '../common/helpers/selectable_options_menu.js';
import { SelectableQuiz } from '../common/helpers/selectable_quiz.js';
import { selectableNonCancellable } from '../common/helpers/selectable_restricted.js';
import { SelectableScrollableList } from '../common/helpers/selectable_scrollable_list.js';
import { QuizComponent } from '../game/components/quiz.js';
import { fullGamelog } from '../game/game.js';
import { CHOICES_LIST_EVENTS, ChoicesListComponent } from '../message/components/choices_list.js';
import { addChoiceIds, getIcon, takeAreYouSure } from '../message/components/utils.js';
import { ARE_YOU_SURE_IDS, AreYouSureComponent } from './components/are_you_sure.js';
import { ITEMS_MENU_EVENTS, ItemsMenuComponent } from './components/items_menu.js';
import { MainMenuComponent } from './components/main_menu.js';
import { INPUT_TYPE, OptionsMenuComponent } from './components/options_menu.js';
import { SaveMenuComponent } from './components/save_menu.js';
import { TitleMenuComponent } from './components/title_menu.js';
import { ITEMS_BRING_EVENTS, ItemsBringComponent } from './components/items_bring.js';
import { ItemsShopComponent } from './components/items_shop.js';
import { ITEMS_CHOICE_EVENTS } from './components/items_choice_base.js';

/**
 * @type {HideableOpenable<MainMenuComponent>}
 */
let mainMenu;

/**
 * @type {HideableOpenable<AreYouSureComponent>}
 */
let areYouSure;

/**
 * @type {HideableOpenable<OptionsMenuComponent>}
 */
let optionsMenu;

/**
 * @type {HideableOpenable<ItemsMenuComponent>}
 */
let itemsMenu;

const SCENE_ITEM_TYPES = Object.freeze({
    ITEMS: 1,
    FLOOR: 2
});
let sceneItemType = SCENE_ITEM_TYPES.ITEMS;
let isItemSwap = false;
const swapItems = {};

/**
 * @type {HideableOpenable<TitleMenuComponent>}
 */
let titleMenu;

/**
 * @type {HideableOpenable<SaveMenuComponent>}
 */
let saveMenu;

/**
 * @type {HideableOpenable<QuizComponent>}
 */
let quiz;
let isWaitingForQuiz = false;
let lastCriticalTimerUpdate = 0;
let criticalTimer = 0;
/**
 * @type {SelectableInterface}
 */
let quizSelectable;

/**
 * @type {HideableOpenable<ItemsBringComponent>}
 */
let itemsBring;
/**
 * @type {SelectableInterface}
 */
let itemsBringSelectable;

/**
 * @type {HideableOpenable<ItemsShopComponent>}
 */
let itemsShop;
/**
 * @type {SelectableInterface}
 */
let itemsShopSelectable;


/**
 * @type {SelectableInterface}
 */
let selectable;

/**
 * @type {HTMLElement}
 */
let menuContainer;

/**
 * @type {Object<string,import('./components/main_menu.js').MainMenuOption>}
 */
const MAIN_MENU_CHOICES = /** @type {const} */ Object.freeze({
    ITEMS: { text: 'Items', explanation: 'Use and manage items' },
    FLOOR: {
        text: 'Floor',
        explanation: 'Pick up items from the floor',
        isEnabled() {
            const f = window.$f;
            return f.isFloorItem();
        }
    },
    OPTIONS: { text: 'Options', explanation: "Adjust the game's settings" },
    SAVE: {
        text: 'Save',
        explanation: 'Save your progress',
        isEnabled() {
            return $gameSystem.isSaveEnabled();
        }
    },
    LOG: {
        text: 'Log',
        explanation: 'Show the full gamelog',
        isVisible() {
            return $dataMap?.meta.dungeon;
        }
    },
    BACK: { text: 'Back to the game', explanation: 'Close this menu, and return to the game' },
    EXIT: { text: 'Exit', explanation: 'Exit the game, and return to the title screen' }
});
addChoiceIds(MAIN_MENU_CHOICES);

const configManager = window.ConfigManager;
const step = 10;
const mod = 100 + step;
const resolutions = $mushFeatures.params['MOSR_ResolutionOptions'];
const MODES = {
    FULLSCREEN: 1,
    WINDOW: 2
};
const OPTIONS_MENU_CHOICES = [
    {
        text: 'Window mode',
        explanation: 'Sets the game to fullscreen or window',
        input: {
            type: INPUT_TYPE.RADIO,
            values: [
                { value: MODES.FULLSCREEN, text: 'Fullscreen' },
                { value: MODES.WINDOW, text: 'Window' }
            ]
        },
        get value() { return ConfigManager.screenMode; },
        set value(mode) {
            ConfigManager.screenMode = mode;
            Graphics._switchFullScreen();
        }
    },
    {
        text: 'Screen resolution',
        explanation: 'Adjusts the screen resolution',
        input: {
            type: INPUT_TYPE.RADIO,
            values: resolutions
                .map(([ width, height ], index) => ({ value: index, text: `${width}x${height}` }))
        },
        get value() { return ConfigManager['mosr_screenResolution']; },
        set value(index) {
            const [ width, height ] = resolutions[index];
            SceneManager.mush_changeGraphicResolution(width, height);
            ConfigManager['mosr_screenResolution'] = index;
            setTimeout($f.adjustDimensions, 100);
        }
    },
    {
        text: 'Always Dash',
        explanation: 'Make the character always run, without holding the run button.',
        input: { type: INPUT_TYPE.RADIO, values: [ { value: true, text: 'ON'}, { value: false, text: 'OFF'} ] },
        get value() { return ConfigManager.alwaysDash; },
        set value(val) { ConfigManager.alwaysDash = val; }
    },
    {
        text: 'BGM Volume',
        explanation: 'Volume of the background music.',
        input: { type: INPUT_TYPE.SLIDER, min: 0, max: 100, step: 10 },
        get value() { return ConfigManager.bgmVolume },
        set value(val) { ConfigManager.bgmVolume = val }
    },
    {
        text: 'BGS Volume',
        explanation: 'Volume of the background sounds.',
        input: { type: INPUT_TYPE.SLIDER, min: 0, max: 100, step: 10 },
        get value() { return ConfigManager.bgsVolume },
        set value(val) { ConfigManager.bgsVolume = val }
    },
    {
        text: 'ME Volume',
        explanation: 'Volume of the musical effects.',
        input: { type: INPUT_TYPE.SLIDER, min: 0, max: 100, step: 10 },
        get value() { return ConfigManager.meVolume },
        set value(val) { ConfigManager.meVolume = val }
    },
    {
        text: 'SE Volume',
        explanation: 'Volume of the sound effects.',
        input: { type: INPUT_TYPE.SLIDER, min: 0, max: 100, step: 10 },
        get value() { return ConfigManager.seVolume },
        set value(val) { ConfigManager.seVolume = val }
    },
    {
        text: 'Go back',
        explanation: 'Save changes, and go back to the game.',
        input: { type: INPUT_TYPE.BACK }
    }
];

const NO_POINTER_EVENTS_CSS_CLASS = 'no-pointer-events';
let selectedSavefileId = null;

/**
 * 
 * @param {HTMLElement} [container] 
 */
export function initializeMainMenu(container = document.body) {
    menuContainer = container;
    MainMenuComponent.register();
    mainMenu = new HideableOpenable(new MainMenuComponent());
    mainMenu.element.mainMenuSetOptions(Object.values(MAIN_MENU_CHOICES));

    AreYouSureComponent.register();
    areYouSure = new HideableOpenable(new AreYouSureComponent());
    areYouSure.topElement.classList.add('vertical-center');

    OptionsMenuComponent.register();
    optionsMenu = new HideableOpenable(new OptionsMenuComponent());
    optionsMenu.topElement.classList.add('vertical-center');

    ItemsMenuComponent.register();
    itemsMenu = new HideableOpenable(new ItemsMenuComponent());
    createItemsMenuEventListeners();

    TitleMenuComponent.register();
    titleMenu = new HideableOpenable(new TitleMenuComponent());
    titleMenu.topElement.classList.add('vertical-center');

    SaveMenuComponent.register();
    saveMenu = new HideableOpenable(new SaveMenuComponent());
    saveMenu.element.choicesList.addEventListener(CHOICES_LIST_EVENTS.OPTION_SELECT, event => {
        const id = event.detail.option.id;
        selectedSavefileId = id;
    });

    QuizComponent.register();
    quiz = new HideableOpenable(new QuizComponent());
    quiz.topElement.classList.add('vertical-center');
    quizSelectable = new SelectableQuiz(quiz.element);
    window.$quiz = {
        /**
         * 
         * @param {import('../game/components/quiz.js').QuizValues} values 
         */
        async start(values) {
            const interpreter = $gameMap._interpreter;
            if (!interpreter) {
                return null;
            }
            
            isWaitingForQuiz = true;
            interpreter.setWaitMode('quiz');
            quiz.showAndOpen();
            criticalTimer = values.criticalTimer ?? 1;
            lastCriticalTimerUpdate = performance.now();
            const answer = await quiz.element.quizComponentStart(values);
            quiz.closeAndHide();
            isWaitingForQuiz = false;
            return answer;
        },
        get criticalTimer() {
            return criticalTimer;
        }
    };

    ItemsBringComponent.register();
    itemsBring = new HideableOpenable(new ItemsBringComponent());
    itemsBringSelectable = new SelectableItems(itemsBring.element);
    itemsBring.element.addEventListener(ITEMS_BRING_EVENTS.ITEM_BRING_CONFIRM_CHOICES, event => {
        /** @type {[import('./components/items_choice_base.js').ItemChoice]} */
        const itemChoices = event.detail.items;
        const itemIds = itemChoices.map(choice => choice.id);
        for (const itemId of itemIds) {
            const item = $dataItems[itemId];
            const amount = Number(item.meta.multiple || 1);
            $gameParty.gainItem(item, amount);
        }
        $nv.broughtItemIds = itemIds;

        $ns.isItemsConfirmed = true;
        removeMenuBackdrop();
        itemsBring.closeAndHide();
        SceneManager.pop();
    });
    itemsBring.element.addEventListener(ITEMS_CHOICE_EVENTS.ITEM_CONFIRM_CURRENT, event => {
        /** @type {import('./components/items_choice_base.js').ItemChoice} */
        const itemChoice = event.detail.item;
        if (!itemChoice.available) {
            SoundManager.playBuzzer();
        }
    });
    itemsBring.element.addEventListener(ITEMS_CHOICE_EVENTS.ITEM_EXIT, event => {
        $ns.isItemsConfirmed = false;
        removeMenuBackdrop();
        itemsBring.closeAndHide();
        SceneManager.pop();
    });

    ItemsShopComponent.register();
    itemsShop = new HideableOpenable(new ItemsShopComponent());
    itemsShopSelectable = new SelectableItems(itemsShop.element);
    for (const exitEvent of [ ITEMS_CHOICE_EVENTS.ITEM_EXIT, ITEMS_CHOICE_EVENTS.ITEM_CONFIRM_CHOICES ]) {
        itemsShop.element.addEventListener(exitEvent, () => {
            removeMenuBackdrop();
            itemsShop.closeAndHide();
            SceneManager.pop();
        });
    }
    itemsShop.element.addEventListener(ITEMS_CHOICE_EVENTS.ITEM_CONFIRM_CURRENT, async event => {
        /** @type {import('./components/items_shop.js').ItemShopChoice} */
        const choice = event.detail.item;
        if (choice.available && !choice.bought && choice.price <= $gameParty.gold()) {
            const surePromise = takeAreYouSure(areYouSure, {
                explanation: /*html*/`${choice.icon}<br>Are you sure you want to buy ${choice.name} for <span class="gold">${choice.price}</span>?`
            });

            itemsShop.element.classList.add(NO_POINTER_EVENTS_CSS_CLASS);
            selectable = new SelectableChoicesList(areYouSure.element.choicesList);
            const sure = await surePromise;
            selectable = itemsShopSelectable;
            itemsShop.element.classList.remove(NO_POINTER_EVENTS_CSS_CLASS);
            if (sure.id !== ARE_YOU_SURE_IDS.YES) {
                SoundManager.playCancel();
                return;
            }

            $gameParty.loseGold(choice.price);
            if (choice.variable) {
                $nv[choice.variable]++;
            } else {
                const boughtItems = $nv.boughtItems;
                boughtItems[choice.id] = true;
            }

            SoundManager.playShop();
            itemsShop.element.itemsShopComponentSetItems({
                gold: $gameParty.gold(),
                items: getItemsForShop()
            });
        } else {
            SoundManager.playBuzzer();
        }
    });

    container.append(
        mainMenu.topElement,
        areYouSure.topElement,
        optionsMenu.topElement,
        itemsMenu.topElement,
        titleMenu.topElement,
        saveMenu.topElement,
        quiz.topElement,
        itemsBring.topElement,
        itemsShop.topElement
    );
}

const _Game_Interpreter_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
Game_Interpreter.prototype.updateWaitMode = function() {
    return isWaitingForQuiz || _Game_Interpreter_updateWaitMode.call(this);
}

const _Scene_Map_update = Scene_Map.prototype.update;
Scene_Map.prototype.update = function() {
    _Scene_Map_update.call(this);
    if (isWaitingForQuiz) {
        const now = performance.now();
        selectable = quizSelectable;
        handleMenuInputs();
        const criticalTimerBoosts = $gameParty.numItems($nid.criticalTime);
        const timerSeconds = 5 + criticalTimerBoosts * 2; 
        criticalTimer -= (now - lastCriticalTimerUpdate) / 1000 / timerSeconds;
        quiz.element.quizComponentUpdateCriticalTimer(criticalTimer);
        lastCriticalTimerUpdate = now;
    }
}

Scene_Menu.prototype.start = function() {
    Scene_MenuBase.prototype.start.call(this);
    const gameTemp = window.$gameTemp;
    const f = window.$f;
    selectable = new SelectableChoicesList(mainMenu.element.choicesList);

    addMenuBackdrop();
    mainMenu.showAndOpen();
    mainMenu.element.mainMenuTakeChoice().then(choice => {
        mainMenu.closeAndHide();

        if (choice.cancelled || choice.id === MAIN_MENU_CHOICES.BACK.id) {
            this.popScene();
            return;
        }
        
        switch(choice.id) {
            case MAIN_MENU_CHOICES.EXIT.id:
                SceneManager.push(Scene_GameEnd);
            break;
            case MAIN_MENU_CHOICES.ITEMS.id:
                sceneItemType = SCENE_ITEM_TYPES.ITEMS;
                isItemSwap = false;
                SceneManager.push(Scene_Item);
            break;
            case MAIN_MENU_CHOICES.FLOOR.id:
                showFloor();
            break;
            case MAIN_MENU_CHOICES.OPTIONS.id:
                SceneManager.push(Scene_Options);
            break;
            case MAIN_MENU_CHOICES.SAVE.id:
                SceneManager.push(Scene_Save);
            break;
            case MAIN_MENU_CHOICES.LOG.id:
                SceneManager.push(Scene_FullGamelog);
            break;
        }
    });
}

Scene_GameEnd.prototype.start = function() {
    Scene_MenuBase.prototype.start.call(this);
    selectable = new SelectableChoicesList(areYouSure.element.choicesList);

    takeAreYouSure(areYouSure, {
        explanation: /*html*/`Are you sure you want to exit the game and return to the title screen?<br><span class="danger">All unsaved progress will be lost.</span>`,
        choices: [
            { text: 'Return to title', id: ARE_YOU_SURE_IDS.YES },
            { text: 'Cancel', id: ARE_YOU_SURE_IDS.NO }
        ]
    }).then(playerChoice => {
        if (playerChoice.id === ARE_YOU_SURE_IDS.YES) {
            $gamelog.close();
            removeMenuBackdrop();
            this.fadeOutAll();
            SceneManager.goto(Scene_Title);
        } else {
            this.popScene();
        }
    });
}

Scene_Options.prototype.start = function() {
    Scene_MenuBase.prototype.start.call(this);
    addMenuBackdrop();
    selectable = new SelectableOptionsMenu(optionsMenu.element);
    handleOptionsMenu().then(() => {
        configManager.save();
        this.popScene();
    });
}

async function handleOptionsMenu() {
    optionsMenu.element.optionsMenuSetOptions(OPTIONS_MENU_CHOICES);
    optionsMenu.showAndOpen();
    await optionsMenu.element.optionsMenuStart();
    await optionsMenu.closeAndHide();
}

/**
 * @typedef {import('../common/helpers/selectable_interface.js').SelectableInterface} SelectableInterface
 * @type { {items: SelectableInterface, itemUse: SelectableInterface} }
 */
let itemSelectables;
Scene_Item.prototype.start = function() {
    if (!itemSelectables) {
        itemSelectables = {
            items: new SelectableScrollableList(itemsMenu.element.itemsChoicesList),
            itemUse: new SelectableChoicesList(itemsMenu.element.dialogChoicesList)
        }
    }

    Scene_MenuBase.prototype.start.call(this);
    addMenuBackdrop();

    if (SceneManager.isPreviousScene(Scene_GameExit)) {
        return;
    }

    if (SceneManager.isPreviousScene(Scene_Item)) {
        toggleSceneItemType();
    }

    const choices = createItemChoices();
    const bagInfo = createBagInfo();
    itemsMenu.showAndOpen();

    (
        sceneItemType === SCENE_ITEM_TYPES.FLOOR && choices.length === 1
            ? itemsMenu.element.itemsMenuStartOpenFirst(choices, bagInfo)
            : itemsMenu.element.itemsMenuStart(choices, bagInfo)
    ).then(async () => {
        await itemsMenu.closeAndHide();
        this.popScene();
    });
}

function createItemChoices() {
    const bagItemsCount = $f.calculateBagItemsCount();
    return getItems().map(item => {
        const itemData = $dataItems[item.id];

        const amount = getItemAmounts(item);
        const maxAmount = $gameParty.maxItems(itemData);
        const partyAmount = $gameParty.numItems(itemData);
        const hasFullAmount = partyAmount >= maxAmount;
        const isRegisteredItem = sceneItemType === SCENE_ITEM_TYPES.ITEMS && ($nv.registeredItemId === item.id || $nv.registeredItemId === Number(itemData.meta.baseItemId));
        const canUse = () => !isItemSwap && itemData.occasion !== 3;   // occasion 3 = Never
        
        let text = item.name;
        const switchName = item.meta.switch;
        if (switchName) {
            const activeText = $ns[switchName] ? 'Active' : 'Inactive';
            text += ` (${activeText})`;
        } else {
            text += ` x${amount}`;
        }
        const variableName = item.meta.variable;
        if (variableName) {
            const uses = $nv[variableName];
            text += ` ${uses}`;

            const maxUses = item.meta.max;
            if (maxUses) {
                text += `/${maxUses}`;
            }
        }

        const currentAmount = $gameParty.numItems($dataItems[item.id]);
        const maxPickUpAmount = findMaxPickUpableAmount(itemData, currentAmount, bagItemsCount);
        const multiple = Number(itemData.meta.multiple || 1);
        return {
            text: `${getIcon(item.iconIndex)} ${text}`,
            explanation: item.description,
            id: item.id,
            amount,
            maxAmount: sceneItemType === SCENE_ITEM_TYPES.ITEMS
                ? Math.min(amount, (amount % multiple) || multiple)
                : Math.min(amount, maxPickUpAmount),
            cssClass: isRegisteredItem ? 'registered-item' : '',
            consumable: itemData.consumable,
            multiple: itemData.meta.multiple,
            canUse,
            canRegister: () => canUse() && sceneItemType !== SCENE_ITEM_TYPES.FLOOR,
            canPickUp: () => !isItemSwap && sceneItemType === SCENE_ITEM_TYPES.FLOOR,
            enabledPickUp: () => !hasFullAmount && (!$f.isBagFull() || (itemData.meta.multiple && (partyAmount % Number(itemData.meta.multiple) > 0))),
            canDrop: () => !isItemSwap && sceneItemType === SCENE_ITEM_TYPES.ITEMS && !!item.meta.item,
            canSwap: () => {
                if (!item.meta.item) {
                    return false;
                }
                if ((isItemSwap || $f.isFloorItem()) && (sceneItemType === SCENE_ITEM_TYPES.ITEMS || !hasFullAmount)) {
                    if (isItemSwap) {
                        if (sceneItemType === SCENE_ITEM_TYPES.ITEMS) {
                            return swapItems.floorItemId !== item.id;
                        } else {
                            return swapItems.bagItemId !== item.id;
                        }
                    }
                    return true;
                }
                return false;
            }
        }
    });
}

function getItems() {
    switch (sceneItemType) {
        case SCENE_ITEM_TYPES.FLOOR: return $f.getFloorItems();
        default: return $gameParty.items();
    }
}

function getItemAmounts(item) {
    switch (sceneItemType) {
        case SCENE_ITEM_TYPES.FLOOR: return item.amount;
        default: return $gameParty.numItems($dataItems[item.id]);
    }
}

function createBagInfo() {
    const itemsCount = $f.calculateBagItemsCount();
    const bagLimit = $f.getBagLimit();
    const isBagFull = itemsCount >= bagLimit;
    const bagFullCssClass = isBagFull ? 'bag-full' : '';

    return /*html*/`
        <span class="bag-items ${bagFullCssClass}"><span class="bag-items-count">${itemsCount}</span> / <span class="bag-limit">${bagLimit}</span></span>
        <span class="gold">${$gameParty.gold()}</span>
    `;
}

function createItemsMenuEventListeners() {
    const f = window.$f;
    
    itemsMenu.element.addEventListener(ITEMS_MENU_EVENTS.ITEM_USED, event => {
        goBackFromItemsMenu();

        const dataItems = window.$dataItems;
        const itemId = event.detail.itemId;
        const itemData = dataItems[itemId];

        switch (sceneItemType) {
            case SCENE_ITEM_TYPES.FLOOR:
                const x = $gamePlayer.x;
                const y = $gamePlayer.y;
                const itemEvent = $gameMap.eventsXy(x, y)
                    .findLast(event => event && !event._erased && event.event()?.meta?.item === itemData.meta.item);
                if (itemData.meta.canFail) {   // If item can fail, the item is responsible for deleting itself
                    $f.lambdas.removeUsedFloorItem = () => {
                        $f.removeUsedFloorItem(itemData, itemEvent);
                        delete $f.lambdas.removeUsedFloorItem;
                    };
                } else {
                    $f.removeUsedFloorItem(itemData, itemEvent);
                }
                f.useFloorItem(itemId);
            break;
            default: f.useInventoryItem(itemId);
        }

        $f.unlockItem(itemId);
    });

    itemsMenu.element.addEventListener(ITEMS_MENU_EVENTS.ITEM_REGISTERED, event => {
        goBackFromItemsMenu();
        const itemId = event.detail.itemId;
        $nv.registeredItemId = itemId;
    });
    
    itemsMenu.element.addEventListener(ITEMS_MENU_EVENTS.ITEM_DROPPED, event => {
        goBackFromItemsMenu();
        const itemId = event.detail.itemId;
        dropItem(itemId);
        moveEnemies();
    });
    
    itemsMenu.element.addEventListener(ITEMS_MENU_EVENTS.ITEM_PICKED_UP, event => {
        goBackFromItemsMenu();
        const itemId = event.detail.itemId;
        pickUpItem(itemId);
        moveEnemies();
    });

    itemsMenu.element.addEventListener(ITEMS_MENU_EVENTS.ITEM_SWAP, event => {
        const itemId = event.detail.itemId;
        if (sceneItemType === SCENE_ITEM_TYPES.FLOOR) {
            swapItems.floorItemId = itemId;
        } else {
            swapItems.bagItemId = itemId;
        }
        
        if (isItemSwap) {
            goBackFromItemsMenu();
            dropItem(swapItems.bagItemId);
            pickUpItem(swapItems.floorItemId);
            moveEnemies();
            return;
        }

        isItemSwap = true;
        SceneManager.push(Scene_Item);
    });

    const itemsList = itemsMenu.element.itemsChoicesList;
    itemsList.addEventListener(CHOICES_LIST_EVENTS.CHOICES_CANCEL, () => {
        isItemSwap = false;
    });

    itemsMenu.element.addEventListener(ITEMS_MENU_EVENTS.ITEM_CANCEL, cancelListener);
    itemsMenu.element.dialogChoicesList.addEventListener(CHOICES_LIST_EVENTS.CHOICES_CANCEL, cancelListener);
    
    function cancelListener() {
        if (sceneItemType === SCENE_ITEM_TYPES.FLOOR && itemsList.choicesListDisplayedOptions.length === 1) {
            goBackFromItemsMenu();
        }
    }
}

function dropItem(itemId) {
    mapStartActions.push(() => {
        const itemData = $dataItems[itemId];
        const multiple = Number(itemData.meta.multiple);
        const itemAmount = multiple
            ? (($gameParty.numItems(itemData) % multiple) || multiple)
            : 1;
        $f.placeItemEvent($gamePlayer.x, $gamePlayer.y, itemData?.meta?.item, itemAmount);
        $gameParty.loseItem(itemData, itemAmount);
        addItemDropLog(itemData.name, itemAmount);
    });
}

function pickUpItem(itemId) {
    mapStartActions.push(() => {
        const x = $gamePlayer.x;
        const y = $gamePlayer.y;
        const itemData = $dataItems[itemId];

        const floorEvents = $gameMap.eventsXy(x, y);
        const filterFunction = event => floorItemFilter(event, itemData);
        const itemEvents = itemData.meta.multiple
            ? floorEvents.filter(filterFunction)
            : [ floorEvents.findLast(filterFunction) ];

        const currentAmount = $gameParty.numItems(itemData);
        const maxPickUpAmount = findMaxPickUpableAmount(itemData, currentAmount);

        let totalPickUpAmount = 0;
        for (const itemEvent of itemEvents) {
            const itemAmount = (itemEvent.itemAmount || 1);
            const newPickUpAmount = totalPickUpAmount + itemAmount;
            
            if (newPickUpAmount > maxPickUpAmount) {
                const pickUpAmount = maxPickUpAmount - totalPickUpAmount;
                totalPickUpAmount += pickUpAmount;
                itemEvent.itemAmount -= pickUpAmount;
                break;
            } else {
                itemEvent.erase();
                totalPickUpAmount += itemAmount;
            }
        }
        $gameParty.gainItem(itemData, totalPickUpAmount);
        addItemPickUpLog(itemData.name, totalPickUpAmount);
        $f.unlockItem(itemId);
    });
}

function findMaxPickUpableAmount(itemData, currentAmount, bagItemsCount) {
    let maxPickUpAmount = 1;
    if (itemData.meta.multiple) {
        const multiple = Number(itemData.meta.multiple);
        maxPickUpAmount = multiple;

        bagItemsCount ??= $f.calculateBagItemsCount();
        const bagLimit = $f.getBagLimit();
        const isBagFull = bagItemsCount >= bagLimit;
        if (isBagFull) {
            maxPickUpAmount -= (currentAmount % multiple);
        }
    }
    return maxPickUpAmount;
}

function addItemPickUpLog(name, amount) {
    addItemLog('Picked up', name, amount);
}

function addItemDropLog(name, amount) {
    addItemLog('Dropped', name, amount);
}

function addItemLog(title, name, amount) {
    if (amount > 1) {
        $gamelog.add(`${title} ${name} (x${amount}).`);;
    } else {
        $gamelog.add(`${title} ${name}.`);;
    }
}

function floorItemFilter(event, itemData) {
    return !event._erased && itemData.meta.item === event.event()?.meta?.item;
}

function moveEnemies() {
    mapStartActions.push(() => {
        $f.moveEnemies();
    });
}

function showFloor() {
    if (itemsMenu.hideable.hideableIsShown) {
        return;
    }
    sceneItemType = SCENE_ITEM_TYPES.FLOOR;
    isItemSwap = false;
    SceneManager.push(Scene_Item);
}

window.$f = $f || {};
$f.showFloor = showFloor;

function goBackFromItemsMenu() {
    itemsMenu.closeAndHide();
    SceneManager.goto(Scene_Map);
}

/**
 * @type {Object<string,import('../message/components/choices_list.js').ChoiceListChoice>}
 */
const TITLE_CHOICES = {
    CONTINUE: { text: 'Continue', isEnabled: () => DataManager.isAnySavefileExists() },
    NEW_GAME: { text: 'New game' },
    OPTIONS: { text: 'Options' },
    EXIT: { text: 'Exit' }
};
addChoiceIds(TITLE_CHOICES);

const _Scene_Title_start = Scene_Title.prototype.start;
Scene_Title.prototype.start = function() {
    _Scene_Title_start.call(this);
    mapStartActions = [];
    removeMenuBackdrop();

    takeTitleChoiceAsync().then(choice => {
        switch (choice.id) {
            case TITLE_CHOICES.EXIT.id:
                SceneManager.push(Scene_GameExit);
            return;
            case TITLE_CHOICES.NEW_GAME.id:
                DataManager.setupNewGame();
                this.fadeOutAll();
                SceneManager.goto(Scene_Map);
            break;
            case TITLE_CHOICES.CONTINUE.id:
                SceneManager.push(Scene_Load);
            break;
            case TITLE_CHOICES.OPTIONS.id:
                SceneManager.push(Scene_Options);
            break;
        }
    });
}

async function takeTitleChoiceAsync() {
    const title = titleMenu.element;
    const choices = Object.values(TITLE_CHOICES);
    selectable = new selectableNonCancellable(SelectableChoicesList, title.choicesList);
    
    titleMenu.showAndOpen();
    const choice = await title.titleMenuTakeChoice(choices);
    titleMenu.closeAndHide();
    return choice;
}

Scene_Title.prototype.update = function() {
    Scene_Base.prototype.update.call(this);
    handleMenuInputs();
}

Scene_Title.prototype.isBusy = Scene_Base.prototype.isBusy;

Scene_Title.prototype.createCommandWindow = function() {
    // empty
}

class Scene_GameExit extends Scene_MenuBase {
    
    async start() {
        super.start();
        addMenuBackdrop();

        selectable = new SelectableChoicesList(areYouSure.element.choicesList);
        areYouSure.topElement.dataset.exit = 'exit';
        areYouSure.showAndOpen();
        let explanation = 'Are you sure you want to exit the game?';
        if (SceneManager._stack.some(scene => scene === Scene_Map)) {
            explanation += /*html*/`<br><span class="danger">All unsaved progress will be lost.</span>`;
        }
        const playerConfirm = await areYouSure.element.areYouSureTakeChoice({
            choices: [
                { text: 'Exit the game', id: ARE_YOU_SURE_IDS.YES },
                { text: 'Cancel', id: ARE_YOU_SURE_IDS.NO },
            ],
            explanation
        });

        if (playerConfirm.id === ARE_YOU_SURE_IDS.YES) {
            SceneManager.exit();
            return;
        }

        areYouSure.closeAndHide();
        areYouSure.topElement.removeAttribute('data-exit');
        this.popScene();
    }

}
// For PreventTitleFadeIn plugin
window.Scene_GameExit = Scene_GameExit;

const _DataManager_lastAccessedSavefileId = DataManager.lastAccessedSavefileId;
DataManager.lastAccessedSavefileId = function() {
    return selectedSavefileId ?? _DataManager_lastAccessedSavefileId.call(this);
}

Scene_File.prototype.savefileId = function() {
    return selectedSavefileId;
}

const INACTIVE_CSS_CLASS = 'inactive';
Scene_File.prototype.start = function() {
    Scene_MenuBase.prototype.start.call(this);
    saveMenu.element.classList.remove(INACTIVE_CSS_CLASS);
    addMenuBackdrop();
}

Scene_Save.prototype.start = function() {
    Scene_File.prototype.start.call(this);

    const saveFiles = findSaveFiles();
    for (const file of saveFiles) {
        file.selectable = file.empty || file.valid;
    }

    saveMenu.showAndOpen();
    saveMenuAsync(saveFiles, this).then(choice => {
        if (!choice.cancelled) {
            this.onSavefileOk();
        }
        saveMenu.closeAndHide();
        this.popScene();
    });
}

/**
 * 
 * @param {import('./components/save_menu.js').SaveFile[]} saveFiles 
 * @param {Scene_Save|Scene_Load} scene 
 * @returns 
 */
async function saveMenuAsync(saveFiles, scene) {
    const menuSelectable = new SelectableScrollableList(saveMenu.element.choicesList);
    const confirmationSelectable = new SelectableChoicesList(areYouSure.element.choicesList);

    do {
        selectable = menuSelectable;
        const choice = await saveMenu.element.saveMenuStart(saveFiles, scene.firstSavefileIndex());
        if (choice.cancelled) {
            return choice;
        }
        const chosenFile = saveFiles[choice.index];

        if (!chosenFile.empty) {
            const confirmText = scene instanceof Scene_Save
                ? 'Overwrite'
                : 'Load';

            selectable = confirmationSelectable;
            areYouSure.showAndOpen();
            saveMenu.element.classList.add(INACTIVE_CSS_CLASS);
            const confirmation = await areYouSure.element.areYouSureTakeChoice({
                choices: [
                    { text: confirmText, id: ARE_YOU_SURE_IDS.YES },
                    { text: 'Cancel', id: ARE_YOU_SURE_IDS.NO }
                ],
                explanation: /*html*/`Are you sure you want to ${confirmText.toLowerCase()} this savefile?<br>${choice.text}`
            });
            areYouSure.closeAndHide();
            saveMenu.element.classList.remove(INACTIVE_CSS_CLASS);
            if (confirmation.cancelled || confirmation.id === ARE_YOU_SURE_IDS.NO) {
                continue;
            }
        }
    
        return choice;
    } while (true);
}

Scene_Load.prototype.start = function() {
    Scene_File.prototype.start.call(this);

    const saveFiles = findSaveFiles();
    for (const file of saveFiles) {
        file.selectable = !file.empty && file.valid;
    }

    saveMenu.showAndOpen();
    saveMenuAsync(saveFiles, this).then(choice => {
        if (choice.cancelled) {
            this.popScene();
        } else {
            this.onSavefileOk();
        }
        saveMenu.closeAndHide();
    });
}

function findSaveFiles() {
    const result = [];
    
    for (let i = 1; i <= DataManager.maxSavefiles(); i++) {
        /** @type {import('./components/save_menu.js').SaveFile} */
        const fileInfo = DataManager.loadSavefileInfo(i);
        
        const saveInfo = fileInfo || { title: '', playtime: '' };
        saveInfo.id = i;
        saveInfo.valid = DataManager.isThisGameFile(i);
        saveInfo.empty = !fileInfo;

        result.push(saveInfo);
    }

    return result;
}

for (const scene of [
        Scene_Menu,
        Scene_GameEnd,
        Scene_Options,
        Scene_Item,
        Scene_GameExit,
        Scene_File
]) {
    const _scene_update = scene.prototype.update;
    scene.prototype.update = function() {
        _scene_update.call(this);
        handleMenuInputs();
    }

    scene.prototype.create = Scene_MenuBase.prototype.create;
    scene.prototype.stop = Scene_MenuBase.prototype.stop;
    scene.prototype.createBackground = Scene_MenuBase.prototype.createBackground;
}

const _Scene_Item_update = Scene_Item.prototype.update;
Scene_Item.prototype.update = function() {
    if (itemsMenu.element.itemsChoicesList.choicesListActive) {
        selectable = itemSelectables.items;
    } else {
        selectable = itemSelectables.itemUse;
    }

    _Scene_Item_update.call(this);
}

function handleMenuInputs() {
    const input = window.Input;
    const touchInput = window.TouchInput;

    if (input.isTriggered('up')) {
        selectable.selectUp();
    } else if (input.isTriggered('down')) {
        selectable.selectDown();
    } else if (input.isTriggered('ok')) {
        selectable.confirmCurrent();
    } else if (input.isTriggered('cancel') || touchInput.isCancelled()) {
        selectable.cancel();
    } if (input.isTriggered('right')) {
        selectable.selectRight();
    } else if (input.isTriggered('left')) {
        selectable.selectLeft();
    }
}

function mapToOnOff(boolValue) {
    return boolValue ? 'ON' : 'OFF';
}

function mapToPercentage(value) {
    return `${value}%`;
}

function addMenuBackdrop() {
    menuContainer.classList.add('menu-backdrop');
}

function removeMenuBackdrop() {
    menuContainer.classList.remove('menu-backdrop');
}

let mapStartActions;
const _Scene_Map_start = Scene_Map.prototype.start;
Scene_Map.prototype.start = function() {
    _Scene_Map_start.call(this);
    for (const action of mapStartActions) {
        action();
    }
    mapStartActions = [];

    removeMenuBackdrop();
    lastCriticalTimerUpdate = performance.now();
}

function toggleSceneItemType() {
    const types = Object.values(SCENE_ITEM_TYPES);
    const lastType = types[types.length - 1];
    sceneItemType = lastType + 1 - sceneItemType;
}

class Scene_CustomMenuBase extends Scene_MenuBase {

    start() {
        this.createBackground();
        addMenuBackdrop();
    }

    update() {
        handleMenuInputs();
    }

}

export class Scene_FullGamelog extends Scene_CustomMenuBase {

    start() {
        super.start();
        fullGamelog.showAndOpen();
        fullGamelog.element.fullGamelogComponentShow($gamelog.text);
        selectable = new SelectableFullGamelog(
            fullGamelog.element,
            () => {
                removeMenuBackdrop();
                fullGamelog.closeAndHide();
                this.popScene();
            }
        );
    }

}

export class Scene_ItemsBring extends Scene_CustomMenuBase {

    start() {
        super.start();

        itemsBring.element.itemsBringComponentSetItems({
            itemLimit: Math.min($nv.itemLimit, $nv.bagSpace),
            selectedItemIds: $nv.broughtItemIds,
            items: getItemsForBring()
        });

        itemsBring.showAndOpen();
        selectable = itemsBringSelectable;
    }

}
window.Scene_ItemsBring = Scene_ItemsBring;

export class Scene_ItemsShop extends Scene_CustomMenuBase {

    start() {
        super.start();

        itemsShop.element.classList.remove(NO_POINTER_EVENTS_CSS_CLASS);
        itemsShop.element.itemsShopComponentSetItems({
            gold: $gameParty.gold(),
            items: getItemsForShop()
        });

        itemsShop.showAndOpen();
        selectable = itemsShopSelectable;
    }

}
window.Scene_ItemsShop = Scene_ItemsShop;

function getItemsForBring() {
    const items = getItemsByCategory();
    const boughtItems = $nv.boughtItems;
    for (const category of items) {
        for (const item of category) {
            item.available = !!boughtItems[item.id];
        }
    }
    return items;
}

function getItemsForShop() {
    const items = getItemsByCategory();
    const boughtItems = $nv.boughtItems;
    const unlockedItems = $nv.unlockedItems;
    for (const category of items) {
        for (const item of category) {
            item.available = !!unlockedItems[item.id];
            item.bought = !!boughtItems[item.id];
        }
    }

    items.push([
        {
            id: -1,
            variable: 'bagSpace',
            name: 'Bag upgrade',
            explanation: /*html*/`Gives 1 more bag space<br>Currently: ${$nv.bagSpace}`,
            icon: getIcon(209),
            price: 100 * (2 ** $nv.bagSpace),
            available: true
        },
        {
            id: -2,
            variable: 'itemLimit',
            name: 'Item bring upgrade',
            explanation: /*html*/`Gives 1 more slot for items that can be brought to the dungeon<br>Currently: ${$nv.itemLimit}`,
            icon: getIcon(89),
            price: 100 * (2 ** $nv.itemLimit),
            available: true
        }
    ]);
    return items;
}

function getItemsByCategory() {
    const range = [];
    const area = [];
    const other = [];
    const categoryMap = new Map([
        [ 'range', range ],
        [ 'area', area ],
        [ 'other', other ]
    ]);

    for (const item of $dataItems) {
        if (!item || !item.meta.category) {
            continue;
        }

        categoryMap.get(item.meta.category).push({
            id: item.id,
            price: item.price,
            name: item.name,
            explanation: item.description,
            icon: getIcon(item.iconIndex),
            available: true,
            bought: false
        });
    }

    return [ range, area, other ];
}