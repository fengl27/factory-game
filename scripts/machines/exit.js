class Exit extends Machine {
    constructor(x, y, id, path=exitStuff.wood, name="<placeholder bob>") {
        super(x, y, id, 0);
        this.name = name;
        this.pathThing = path;//from exitStuff
        this.level = 0;
        this.levelProgress = 0;//order count
        this.currAmts = [];//history of each second, i guess
        this.currPackage = [];
        //currAmt is an array of each type
        //each thing in currAmt is an array

        this.uiStuff = {
            things: []
        };

        //debug
        //this.level = 1;
        this.doLevelThing();
    }

    isSatisfied() {
        let pathThingItems = this.pathThing[this.level].items;
        for(let i = 0; i < pathThingItems.length; i ++) {
            if(pathThingItems[i].rate > this.getCurrAmt(i)) {
                return false;
            }
        }
        return true;
    }

    canEnter(item) {
        let pathThingItems = this.pathThing[this.level].items;
        for(let i = 0; i < pathThingItems.length; i ++) {
            if(pathThingItems[i].type === item.type) {
                return true;
            }
        }
        return false;
    }

    onEnter(item) {
        if(!this.canEnter(item)) return false;
        let pathThingItems = this.pathThing[this.level].items;
        for(let i = 0; i < pathThingItems.length; i ++) {
            if(pathThingItems[i].type === item.type) {
                this.currAmts[i][this.currAmts[i].length-1] += item.amount;

                if(this.isSatisfied()) {
                    this.currPackage[i] += item.amount;
                }
                break;
            }
        }
    }

    doLevelThing() {
        this.currPackage = Array(this.pathThing[this.level].items.length).fill(0);
        this.currAmts = Array(this.pathThing[this.level].items.length)
            .fill(0)
            .map(() => {return Array(30).fill(0)});
    }
    getCurrAmt(id) {
        let sum = 0;
        let currAmt = this.currAmts[id];
        for(let i = 0; i < currAmt.length; i ++) {
            sum += currAmt[i];
        }
        return sum;
    }
    
    static thingName = "exit???";

    spawn(dirId) {
        let tileType = tileTypes[grid.getTile(this.pos.x, this.pos.y)];
        if(!tileType.pumpItem) return;
        let bob = new Item(this.pos.x, this.pos.y, tileType.pumpItem);
        bob.lastDir = new Vect(dirs[dirId].x, dirs[dirId].y);
        items.push(bob);
    }

    updateUi() {
        //change the tepoisnxfkl
        let wantedItems = this.pathThing[this.level].items;
        for(let i = 0; i < this.uiStuff.things.length; i ++) {
            //explode.
            let currAmt = this.getCurrAmt(i);
            this.uiStuff.things[i].children[1].text = `${currAmt}/${wantedItems[i].rate}`;
            this.uiStuff.things[i].children[1].col = currAmt >= wantedItems[i].rate? colorPalette.green: false;

            this.uiStuff.things[i].children[0].value = this.currPackage[i] / wantedItems[i].rate;
        }

        let state = this.isSatisfied()? {txt: "rates met! packaging stuff", col: colorPalette.green}:
            {txt: "rates not met :(", col: colorPalette.red};
        this.uiStuff.stateThing.text = state.txt;
        this.uiStuff.stateThing.col = state.col;
        this.uiStuff.progressBar.value = this.levelProgress/this.pathThing[this.level].upgradeAmt;
    }

    update() {//literally nothin
        //change the nums
        for(let i = 0; i < this.currAmts.length; i ++) {
            this.currAmts[i].push(0);
            this.currAmts[i].splice(0, 1);
        }

        //update
        let wantedItems = this.pathThing[this.level].items;

        let satisfied = this.isSatisfied();
        for(let i = 0; i < this.currPackage.length; i ++) {
            if(!satisfied) {
                this.currPackage[i] = 0;
            }
            else {
                this.currPackage[i] = Math.min(this.currPackage[i], wantedItems[i].rate);
            }
        }

        //change the text
        if(this.isUi) {
            this.updateUi();
        }
    }

    ui() {
        this.uiThing = new Popup(Vect.cMult({x: this.pos.x - 2, y: this.pos.y + 1.5}, grid.tileSize), Vect.cMult({x: 6.4, y: 5}, grid.tileSize));
        let wantedItems = this.pathThing[this.level].items;

        this.uiStuff = {things: []};

        this.uiStuff.titleTxt = new TextPopup({x: grid.tileSize.x*0.2, y: grid.tileSize.y*0.2}, grid.tileSize, grid.tileSize.y * 0.8, this.name, "left", "top");
        this.uiThing.addChild(this.uiStuff.titleTxt);
        var txtPopup = new TextPopup({x: grid.tileSize.x*0.2, y: grid.tileSize.y*0.7}, grid.tileSize, grid.tileSize.y * 0.6, "item things:", "left", "top");
        this.uiThing.addChild(txtPopup);


        this.uiStuff.stateThing = new TextPopup({x: grid.tileSize.x*0.2, y: grid.tileSize.y*2.4}, grid.tileSize, grid.tileSize.y * 0.6, "<err>", "left", "top", colorPalette.red);
        this.uiThing.addChild(this.uiStuff.stateThing);
        for(let i = 0; i < wantedItems.length; i ++) {
            let bob = new ItemDisplay(Vect.cMult({x: 0.28 + 1.28 * i, y: 1.2}, grid.tileSize), grid.tileSize, wantedItems[i].type);

            this.uiStuff.things.push(bob);

            this.uiThing.addChild(bob);

            let bar = new ProgressBar(
                {x: grid.tileSize.x*-0.08, y: 0},
                {x: grid.tileSize.x*0.08, y: grid.tileSize.y},
                true, true, colorPalette.yellow, colorPalette.darkgray,
                {
                    outlineSize: 0.5
                }
            );
            bob.addChild(bar);
            let text = new TextPopup({x: 0, y: 0}, grid.tileSize, grid.tileSize.y*0.4, "hi", "right");
            bob.addChild(text);
        }
        //uiThing
        //--bob
        //----text
        
        let bar = new ProgressBar({x: grid.tileSize.x/4, y: grid.tileSize.y*4.5}, {x: 5.9*grid.tileSize.x, y: 1}, false, false, colorPalette.green, colorPalette.red);
        this.uiThing.addChild(bar);
        this.uiStuff.progressBar = bar;

        popups.push(this.uiThing);
        
        this.updateUi();
    }

    display() {
    }

    displayThing(pos, size) {
        ctx.drawImage(assets.bob, pos.x, pos.y, size.x, size.y);
        if(!this.isSatisfied()) {
            ctx.drawImage(assets.sadFace, pos.x + size.x, pos.y - size.y, size.x, size.y);
        }
    }

    static displayIcon(pos, size) {
        ctx.drawImage(assets.bob, pos.x, pos.y, size.x, size.y);
    }
}

const exitStuff = {
    wood: [
        //lv 0
        {
            items: [{type: "log", rate: 10}],
            upgradeAmt: 5,//5 orders (1 order = 10 logs for this)
        },
        //lv 1
        {
            items: [{type: "log", rate: 15}, {type: "plank", rate: 10}],
            upgradeAmt: 10
        },
        //lv 2
        {
            items: [{type: "log", rate: 25}, {type: "plank", rate: 30}],
            upgradeAmt: 10
        }
    ]
};