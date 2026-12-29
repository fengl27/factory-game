class Sorter extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 0);

        this.sortThings = Array(dirs.length).fill(0).map(() => {return {};});
        this.invSlot = {type: null, amt: 0};

        this.uiStuff = {};
        
        this.animState = "idle";
    }
    
    static thingName = "Item sorter";
    static connectConveyors = true;

    canEnter(item) {
        //can enter if the inv slot is empty
        return this.invSlot.amt === 0 || this.invSlot.type===item.type;
    }

    hasSortThings() {
        for(let i = 0; i < this.sortThings.length; i ++) {
            if(Object.keys(this.sortThings[i]).length) {
                return true;
            }
        }
        return false;
    }

    isInSortThings(item) {
        //only let enter if is in sortthing
        for(let i = 0; i < this.sortThings.length; i ++) {
            if(this.sortThings[i][item.type]) {
                return true;
            }
        }
        return false;
    }

    onEnter(item) {
        if(!this.canEnter(item)) return false;//:(
        
        this.animState = "working";

        for(let i = 0; i < this.sortThings.length; i ++) {
            if(this.sortThings[i][item.type]) {
                //send it in the right direction :D
                item.lastDir.set(dirs[i]);

                return true;//tell the item to not murder itselrf
            }
        }

        //wasn't in sortThings
        //put in slot of doom
        if(this.invSlot.type === item.type) {
            this.invSlot.amt += item.amount;
            return;
        }
        this.invSlot.type = item.type;
        this.invSlot.amt  = item.amount;

    }

    update() {
        this.animState = "idle";//res(e)t
        //nothing
        if(this.invSlot.amt && this.isInSortThings(this.invSlot)) {
            //be happy and delete the slot from existance
            let bob = new Item(this.pos.x, this.pos.y, this.invSlot.type);
            bob.amount = this.invSlot.amt;
            this.invSlot.amt = 0;

            items.push(bob);
            this.onEnter(bob);
        }
    }

    die() {
        this.dead = true;
        //spit out inv slot
        if(this.invSlot.amt) {
            //leave it on the floor depressingly
            let bob = new Item(this.pos.x, this.pos.y, this.invSlot.type);
            bob.amount = this.invSlot.amt;
            items.push(bob);
        }
    }

    getKeys(sortThing) {
        let keys = [];
        for(let i in sortThing) {
            if(sortThing[i]) {
                keys.push(i);
            }
        }
        return keys;
    }

    ui() {
        console.log(this.sortThings);

        this.uiThing = new Popup(Vect.cMult({x: this.pos.x - 1.75, y: this.pos.y + 1.5}, grid.tileSize), {x: 9*grid.tileSize.x+12, y: 5*grid.tileSize.y+8});
        
        let onValueChange = function(old) {
            if(old) {
                this.machineThing.sortThings[this.dirId][old] = false;
            }
            if(this.itemType) {
                this.machineThing.sortThings[this.dirId][this.itemType] = true;
            }
        };

        let dirNames = "right,bottom,left,top".split(",");

        let offset = {x: 2, y: 2};
        let spacing = {x: grid.tileSize.x+1, y: grid.tileSize.y+1};

        for(let y = 0; y < 4; y ++) {
            this.uiStuff[dirNames[y]] = [];
            let keys = this.getKeys(this.sortThings[y+1]);
            for(let x = 0; x < 8; x ++) {
                let bob = new ItemDisplay({x: offset.x+spacing.x*(x+1), y: offset.y+spacing.y*y}, grid.tileSize, x>=keys.length? false: keys[x]);
                bob.onValueChange = onValueChange;
                bob.machineThing = this;
                bob.dirId = y+1;    
                this.uiThing.addChild(bob);
                this.uiStuff[dirNames[y]].push(bob);
            }

            let arrow = new ImagePopup({x: offset.x, y: offset.y+spacing.y*y}, grid.tileSize, assets.arrows, {x:16*(y%2),y:16*Math.floor(y/2)},{x:16,y:16});
            this.uiThing.addChild(arrow);
        }

        let itemSlot = new ItemPopup({x: offset.x, y: offset.y + spacing.y*4}, grid.tileSize, this.invSlot);
        this.uiThing.addChild(itemSlot);

        popups.push(this.uiThing);
    }

    displayThing(pos, size) {
        if(!this.hasSortThings() || (this.invSlot.amt && !this.isInSortThings(this.invSlot))) {
            ctx.drawImage(assets.sadFace, pos.x + size.x, pos.y - size.y, size.x, size.y);
            this.animState = "sad";
        }

        ctx.save();
        goofySquish(pos.x, pos.y, size.x, size.y, this.pos.x*11+this.pos.y*7);
        let px = Math.floor(Date.now()/250)%4;
        let py = this.animState==="idle"?0:this.animState === "working"? 128 + 64 * Math.floor(px/2): 64;
        px = (px % 2) * 64;
        ctx.drawImage(assets.sorter, px, py, 64, 64, 0, 0, size.x, size.y);
        //ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        ctx.restore();
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.sorter, 0, 0, 64, 64, pos.x, pos.y, size.x, size.y);
    }
}