class Splitter extends Machine {
    constructor(x, y, id) {
        super(x, y, id, 0);

        this.splitThings = Array(dirs.length).fill(0);
        this.currSplitThing = 0;//the id in splitThings
        this.currSplitCount = 0;//the amount in the curr splitThing so far

        this.uiStuff = {};
    }
    
    static thingName = "Item splitter";
    static connectConveyors = true;

    canEnter(item) {
        //only let enter if has splitty things
        let hasStuff = false;
        for(let i = 0; i < this.splitThings.length; i ++) {
            if(this.splitThings[i]) {
                hasStuff = true;
                break;
            }
        }
        return hasStuff;
    }

    onEnter(item) {
        if(!this.canEnter(item)) return false;
        let dirAmts = Array(dirs.length).fill(0);
        for(let i = 0; i < item.amount; i ++) {
            while(this.splitThings[this.currSplitThing] === 0) {
                this.currSplitThing = (this.currSplitThing + 1) % this.splitThings.length;
                this.currSplitCount = 0;
            }

            dirAmts[this.currSplitThing] ++;
            //item.lastDir.set(dirs[this.splitThings[this.currSplitThing]]);

            this.currSplitCount ++;
            
            if(this.currSplitCount >= this.splitThings[this.currSplitThing]) {
                this.currSplitThing = (this.currSplitThing + 1) % this.splitThings.length;
                this.currSplitCount = 0;
            }
        }

        console.log(dirAmts);

        for(let i = 0; i < dirAmts.length; i ++) {
            if(dirAmts[i]) {
                //spawn an item
                let bob = new Item(this.pos.x, this.pos.y, item.type);
                bob.lastDir.set(dirs[i]);
                bob.amount = dirAmts[i];
                console.log(bob);
                items.push(bob);
            }
        }
    }

    update() {
        //nothing
    }

    ui() {
        console.log(this.splitThings);

        this.uiThing = new Popup(Vect.cMult({x: this.pos.x - 1.75, y: this.pos.y + 1.5}, grid.tileSize), Vect.cMult({x: 4.5, y: 4.5}, grid.tileSize));
        
        this.uiStuff.rightThing =   new NumberPopup({x: grid.tileSize.x*3,   y: grid.tileSize.y*1.75}, grid.tileSize, this.splitThings[1]);
        this.uiStuff.bottomThing =  new NumberPopup({x: grid.tileSize.x*1.75,y: grid.tileSize.y*3   }, grid.tileSize, this.splitThings[2]);
        this.uiStuff.leftThing =    new NumberPopup({x: grid.tileSize.x*0.5, y: grid.tileSize.y*1.75}, grid.tileSize, this.splitThings[3]);
        this.uiStuff.topThing =     new NumberPopup({x: grid.tileSize.x*1.75,y: grid.tileSize.y*0.5 }, grid.tileSize, this.splitThings[4]);

        let idx = 1;
        for(let i in this.uiStuff) {
            this.uiStuff[i].machineThing = this;
            this.uiStuff[i].dirId = idx;
            this.uiStuff[i].onValueChange = function() {
                this.machineThing.splitThings[this.dirId] = this.num;
            };
            idx ++;
        }

        this.uiThing.addChild(this.uiStuff.rightThing);
        this.uiThing.addChild(this.uiStuff.bottomThing);
        this.uiThing.addChild(this.uiStuff.leftThing);
        this.uiThing.addChild(this.uiStuff.topThing);

        popups.push(this.uiThing);
    }

    displayThing(pos, size, isIcon) {
        ctx.save();
        if(isIcon!==true) goofySquish(pos.x, pos.y, size.x, size.y, this.pos.x*11+this.pos.y*7)
        else {
            ctx.translate(pos.x, pos.y);
        }
        let px = isIcon===true?0: 64*(Math.floor(Date.now()/250)%2);
        ctx.drawImage(assets.splitter, px, 0, 64, 64, 0, 0, size.x, size.y);
        //ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        ctx.restore();
    }
}