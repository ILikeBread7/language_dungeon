import { FullGamelogComponent } from '../common/components/full_gamelog_component.js';
import { GamelogComponent } from '../common/components/gamelog_component.js';
import { HideableOpenable } from '../common/helpers/hideable_openable.js';
import { getIcon } from '../message/components/utils.js';
import { DungeonHudComponent } from './components/dungeon_hud.js';
import { NotificationBoxComponent } from './components/notification_box.js';
import { WaitHelpComponent } from './components/wait_help.js';

/**
 * @type {HideableOpenable<DungeonHudComponent>}
 */
let dungeonHud;

/**
 * @type {HideableOpenable<GamelogComponent>}
 */
let gamelog;

/**
 * @type {HideableOpenable<FullGamelogComponent>}
 */
export let fullGamelog;

/**
 * @type {WaitHelpComponent}
 */
let waitHelp;

/**
 * @type {NotificationBoxComponent}
 */
let notification;

/**
 * @type {NotificationBoxComponent}
 */
let correctAnswerNotification;

/**
 * 
 * @param {HTMLElement} [container] 
 */
export function initializeGame(container = document.body) {
    DungeonHudComponent.register();
    dungeonHud = new HideableOpenable(new DungeonHudComponent());
    container.appendChild(dungeonHud.topElement);

    window.$dungeonHud = {
        setValues: dungeonHud.element.dungeonHudComponentSetValues.bind(dungeonHud.element),
        show: dungeonHud.showAndOpen.bind(dungeonHud),
        hide: dungeonHud.closeAndHide.bind(dungeonHud),
        updateHp() {
            const player = $gameParty.leader();
            updateHp(player);
        }
    };

    GamelogComponent.register();
    gamelog = new HideableOpenable(new GamelogComponent());
    container.appendChild(gamelog.topElement);

    const LOG_SHOW_TIME = 5000;
    let addLogTimeout = null;
    window.$gamelog = {
        add(logText) {
            if (addLogTimeout) {
                clearTimeout(addLogTimeout);
            }

            gamelog.showAndOpen();
            gamelog.element.gamelogComponentAddLog(logText);
            addLogTimeout = setTimeout(() => gamelog.closeAndHide(), LOG_SHOW_TIME);
        },
        close() {
            if (addLogTimeout) {
                clearTimeout(addLogTimeout);
            }
            gamelog.closeAndHide();
        },
        clear: () => gamelog.element.gamelogComponentClear(),
        get text() {
            return gamelog.element.innerHTML;
        }
    };

    FullGamelogComponent.register();
    fullGamelog = new HideableOpenable(new FullGamelogComponent());
    container.appendChild(fullGamelog.topElement);

    const HIDDEN_CSS_CLASS = 'hidden';
    WaitHelpComponent.register();
    waitHelp = new WaitHelpComponent();
    window.$waitHelp = {
        show() {
            let itemHtml = 'Register';
            const itemId = $nv.registeredItemId;
            if (itemId) {
                const item = $dataItems[itemId];
                const iconIndex = item.iconIndex;
                itemHtml = getIcon(iconIndex);
            }
            waitHelp.waitHelpComponentSetContent([
                { key: 'Z', html: itemHtml },
                { key: 'X', html: 'Wait' }
            ]);
            waitHelp.classList.remove(HIDDEN_CSS_CLASS);
        },
        hide() {
            waitHelp.classList.add(HIDDEN_CSS_CLASS);
        }
    };
    window.$waitHelp.hide();
    container.appendChild(waitHelp);

    const NOTIFICATION_DURATION = 3000;

    let notificationHideTimeout;
    NotificationBoxComponent.register();
    notification = new NotificationBoxComponent();
    notification.classList.add('notification', HIDDEN_CSS_CLASS);
    container.appendChild(notification);
    window.$notification = {
        showExpGold(word, level, gold, plusGold) {
            notification.notificationBoxComponentSetContent(/*html*/`
                ${word}: Level
                <span class="level-container">
                    <div class="old-level">${level}</div>
                    <div class="new-level">${level + 1}</div>
                </span>
                <br>
                <div class="gold">
                    <span class="old-gold">${gold}</span>
                    <span class="new-gold">${gold + plusGold}</span>
                    <span class="plus-gold">${plusGold}</span>
                </div>
            `);
            notificationHideTimeout = setNotificationShown(notification, notificationHideTimeout);
        },
        showUnlockItem(itemId) {
            const data = $dataItems[itemId];
            notification.notificationBoxComponentSetContent(/*html*/`
                Unlocked item: ${data.name} ${getIcon(data.iconIndex)}<br>
                ${data.name} is now available for purchase at the shop!
            `);
            notificationHideTimeout = setNotificationShown(notification, notificationHideTimeout);
        }
    };

    function setNotificationShown(notification, timeout) {
        notification.classList.remove(HIDDEN_CSS_CLASS);
        clearTimeout(timeout);
        return setTimeout(() => {
            notification.classList.add(HIDDEN_CSS_CLASS);
        }, NOTIFICATION_DURATION);
    }

    let correctAnswerNotificationHideTimeout;
    NotificationBoxComponent.register();
    correctAnswerNotification = new NotificationBoxComponent();
    correctAnswerNotification.classList.add('correct-answer', HIDDEN_CSS_CLASS);
    container.appendChild(correctAnswerNotification);
    window.$correctAnswer = {
        show(word, answer) {
            correctAnswerNotification.notificationBoxComponentSetContent(/*html*/`
                <span class="word">${word}</span>
                <br>
                <span class="answer">${answer}</span>
            `);
            correctAnswerNotification.classList.remove(HIDDEN_CSS_CLASS);
            if (correctAnswerNotificationHideTimeout) {
                clearTimeout(correctAnswerNotificationHideTimeout);
            }
            correctAnswerNotificationHideTimeout = setTimeout(() => {
                correctAnswerNotification.classList.add(HIDDEN_CSS_CLASS);
                correctAnswerNotificationHideTimeout = null;
            }, NOTIFICATION_DURATION);
        }
    };
}

const _Game_Actor_setHp = Game_Actor.prototype.setHp;
Game_Actor.prototype.setHp = function(hp) {
    _Game_Actor_setHp.call(this, hp);
    updateHp(this);
}

const _Game_BattlerBase_recoverAll = Game_BattlerBase.prototype.recoverAll;
Game_BattlerBase.prototype.recoverAll = function() {
    _Game_BattlerBase_recoverAll.call(this);
    updateHp(this);
}

const _Game_Actor_changeExp = Game_Actor.prototype.changeExp;
Game_Actor.prototype.changeExp = function() {
    const oldLevel = this._level;
    _Game_Actor_changeExp.call(this);
    if (this._level !== oldLevel) {
        updateHp(this);
    }
}

function updateHp(player) {
    dungeonHud.element.dungeonHudComponentSetValues({ hp: player.hp, maxHp: player.mhp });
}

const _Scene_Base_start = Scene_Base.prototype.start;
Scene_Base.prototype.start = function() {
    _Scene_Base_start.call(this);
    if (
        (
            this instanceof Scene_Map
            || this instanceof Scene_Item
        )
        && $dataMap?.meta.dungeon
    ) {
        dungeonHud.showAndOpen();
    } else {
        dungeonHud.closeAndHide();
    }
}