//it's a sawmill :sob:
class Box extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 2);

        this.inventory = new Inventory(9);

        this.outputRate = 1;
        this.outputRateUiThing = null;
        
        this.squishVel = 0;
        this.squish = 0;
    }
    
    static thingName = "Storage Box";

    canEnter(item) {
        return this.inventory.canAddItem(item.type, item.amount);//the inventory is full if false
    }

    onEnter(item) {
        if(!this.canEnter(item)) {
            console.log("heyyyyyyyy");
            return false;
        }
        this.inventory.addItem(item.type, item.amount);
        this.squishVel -= 0.04;
    }

    update() {
        if(this.outputRate === 0) return;
        let invItems = this.inventory.items;
        for(let i = 0; i < invItems.length; i ++) {
            if(invItems[i].amt <= 0) continue;//skip    
            let amt = Math.min(this.outputRate, invItems[i].amt);
            this.spawn(grid.getConveyorDir(this.pos.x, this.pos.y), invItems[i].type, amt);
            invItems[i].amt -= amt;
            break;
        }
    }

    display() {
        this.squish += this.squishVel;
        this.squishVel *= 0.93;
        this.squishVel -= this.squish * 0.04;
    }

    spawn(dirId, type, amt) {
        let bob = new Item(this.pos.x, this.pos.y, type);
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        bob.amount = amt;
        items.push(bob);
        this.squishVel += 0.06;
    }

    die() {
        this.dead = true;
        let invItems = this.inventory.items;
        for(let i = 0; i < invItems.length; i ++) {
            if(invItems[i].amt) {
                let bob = new Item(this.pos.x, this.pos.y, invItems[i].type);
                bob.amount = invItems[i].amt;
                items.push(bob);
            }
        }
    }

    ui() {
        this.uiThing = new Popup(Vect.cMult({x: this.pos.x - 2, y: this.pos.y + 1.5}, grid.tileSize), Vect.cMult({x: 6, y: 5}, grid.tileSize));
        for(let x = 0; x < 3; x ++) {
            for(let y = 0; y < 3; y ++) {
                let thing = new ItemPopup(Vect.cMult({x: 0.8 + x * 1.2, y: 0.8 + y * 1.2}, grid.tileSize), grid.tileSize, this.inventory.items[x + y * 3]);

                this.uiThing.addChild(thing);
            }
        }
        
        let numThing = new NumberPopup({x: 4.4 * grid.tileSize.x, y: 0.8 * grid.tileSize.y}, grid.tileSize, this.outputRate);
        this.uiThing.addChild(numThing);
        this.outputRateUiThing = numThing;
        
        numThing.machineThing = this;
        numThing.onValueChange = function() {
            this.machineThing.outputRate = this.num;
        }
        
        popups.push(this.uiThing);
    }

    displayThing(pos, size) {
        ctx.save();
        let phase = Date.now() * Math.PI / 650 + 2 * Math.PI * hash(this.pos.x*11+this.pos.y*7);
        goofyTransform(pos.x, pos.y, size.x, size.y, 0.1*Math.sin(phase/2), 1.32+1.3*this.squish, 1.32-this.squish);
        let px = 64*(Math.floor(Date.now()/250)%2);
        ctx.drawImage(assets.sawmill, px, 0, 64, 64, 0, 0, size.x, size.y);
        ctx.restore();
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.sawmill, 0, 0, 64, 64, pos.x, pos.y, size.x, size.y);
    }
}