//item class :D
class Item {
    static types = {
        default: {
            display: function() {
                ctx.fillStyle = "rgb(255, 0, 255)";//MAGENTA LOL (whoops caps)
                let dispRect = this.dispRect;
                if(dispRect) {
                    ctx.fillRect(...dispRect);//yippie i like spread operator now
                }
            },
            isPlankable: false,
        },
        log: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.log, ...dispRect);
            },
            isPlankable: true, plankOutput: "plank", plankAmt: 2,
            isSmeltable: true, smeltOutput: "charcoal", smeltAmt: 1,
            isFuel: true, fuelAmt: 1, fuelPower: 1,
        },
        plank: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.plank, ...dispRect);
            },
            isPlankable: true, plankOutput: "sawdust", plankAmt: 1,
            isFuel: true, fuelAmt: 1, fuelPower: 1,
            isSmeltable: true, smeltOutput: "ash", smeltAmt: 1
        },
        charcoal: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.charcoal, ...dispRect);
            },
            isFuel: true, fuelAmt: 4, fuelPower: 2,
        },
        coal: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.coal, ...dispRect);
            },
            isSmeltable: true, smeltOutput: "coke", smeltAmt: 1, smeltFuelPower: 1,
            isFuel: true, fuelAmt: 4, fuelPower: 1
        },
        coke: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.coke, ...dispRect);
            },
            isFuel: true, fuelAmt: 8, fuelPower: 2
        },
        water: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.waterBucket, ...dispRect);
            },
        },
        sawdust: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.sawdust, ...dispRect);
            },
        },
        ash: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.ash, ...dispRect);
            },
        },
        crate: {
            display: function() {
                let dispRect = this.dispRect;
                if(!dispRect) return;
                ctx.drawImage(assets.crate, ...dispRect);
            },
        }
    };

    constructor(x, y, type) {
        this.pos = new Vect(x, y);
        this.prevPos = new Vect(x, y);
        this.lastDir = new Vect();
        this.offConveyor = false;
        this.moveAnim = 0;
        this.amount = 1;

        this.type = type || "default";
        this.displayThing = Item.types[this.type].display;

        this.dead = false;

        this.squishOffset = Math.random() * 6.28;

        this.enteringMachine = false;
    }

    get dispRect() {
        return this.getDispRect(true);
    }

    display() {
        if(this.enteringMachine) {
            let d = this.dispRect;
            if(d) {
                ctx.fillStyle = "red";
                ctx.fillRect(...d);
            }
        }
        this.displayThing();
    }

    getDispRect(shouldSquish) {
        let p = cam.toScreen(Vect.cMult(Vect.lerp(this.pos, this.prevPos, this.moveAnim/timers.moveDelay), grid.tileSize));
        let g = Vect.mult(grid.tileSize, 0.8 * cam.scale);
        if(p.x > canvas.width || p.y > canvas.height || p.x + grid.tileSize.x*cam.scale < 0 || p.y + grid.tileSize.y*cam.scale < 0) {
            return false;//offscreen
        }

        let squish = shouldSquish? Math.sin(this.squishOffset + Date.now()*0.002*Math.PI): 0;
        let squishX = squish * grid.tileSize.x * cam.scale * 0.05;
        let squishY = squishX * 1.2;

        return [
            p.x + 0.5 * (grid.tileSize.x * cam.scale - g.x) - squishX,
            p.y + 0.5 * (grid.tileSize.y * cam.scale - g.y) + squishY/2,
            g.x + squishX * 2,
            g.y - squishY
        ];
    }

    displayAmtNum() {
        if(this.amount === 1) return;//don't show the number
        let dispRect = this.getDispRect(false);
        ctx.font = `${cam.scale*2}px pixelFontSmall`;
        ctx.fillStyle = "white";
        ctx.strokeStyle = "black";
        ctx.lineWidth = cam.scale/2;
        ctx.textAlign = "right";
        ctx.textBaseline = "alphabetic";
        ctx.strokeText("x" + this.amount, dispRect[0] + dispRect[2], dispRect[1] + dispRect[3]);
        ctx.fillText  ("x" + this.amount, dispRect[0] + dispRect[2], dispRect[1] + dispRect[3]);
    }

    checkMachines(uncool) {
        let machine = grid.getMap(this.pos.x, this.pos.y, grid.machines, false);
        if(machine) {
            if(machine.canEnter(this)) {
                this.enteringMachine = machine;
            }
            else if(!uncool) {
                //go back
                this.pos.set(this.prevPos);
                this.lastDir.set(0, 0);
                this.offConveyor = true;
            }
        }
    }

    move() {

        this.prevPos.set(this.pos);
        this.moveAnim = timers.moveDelay;

        let isConveyor = tileTypes[grid.getTile(this.pos.x, this.pos.y)].isConveyor;
        if(!isConveyor && grid.getMap(this.pos.x, this.pos.y, grid.machines, false)) isConveyor = true;
        if(!isConveyor) {
            this.lastDir.set(0, 0);
            this.offConveyor = true;
            return;
        }

        let convDir = grid.getConveyorDir(this.pos.x, this.pos.y);
        switch(convDir) {
            case undefined:
                //don't move
                this.lastDir.set(0, 0);
                this.offConveyor = true;
                break;
            case 0:
                this.pos.add(this.lastDir);//momentum
                break;
            default:
                //follow the dir
                this.lastDir.set(dirs[convDir]);
                this.pos.add(this.lastDir);
                break;
        }
        this.checkMachines();
    }

    update() {
        if(this.moveAnim > 0) {
            this.moveAnim --;
        }
    }

    enterMachines() {
        if(!this.enteringMachine) {
            this.checkMachines(true);
        }
        if(this.enteringMachine) {
            if(this.enteringMachine.dead) {
                this.enteringMachine = false;
                this.checkMachines(true);
                if(!this.enteringMachine) {
                    //uhhhhhhhhhhhhhhhhh
                    return;
                }
            }
            //enter the thing, if the thing tells you to die then die
            let output = this.enteringMachine.onEnter(this);
            if(output === true) {
                console.log("i didn't die!!!");
                this.enteringMachine = false;//stop entering the machine idiot
            }
            else if(output === false) {//please don't break anything PLEASE PLEASE PLEASE PLEASE PLEASE
                let temp = Vect.get(this.pos);
                this.pos.set(this.prevPos);
                this.prevPos.set(temp);
            }
            else {
                this.dead = true;
                console.log("yay i'm dead");
            }
        }
    }

    merge() {
        if(this.dead) return;
        let thing = itemMap.get(this.pos.x + " " + this.pos.y);
        if(!thing) {
            let joe = {};
            joe[this.type] = this;
            itemMap.set(this.pos.x + " " + this.pos.y, joe);
        }
        else if(!thing[this.type]) {
            thing[this.type] = this;
        }
        else if(thing[this.type] && thing[this.type].lastDir.x === this.lastDir.x && thing[this.type].lastDir.y === this.lastDir.y) {
            thing[this.type].amount += this.amount;
            this.dead = true;
        }
    }

    static displayItems() {
        for(let i = 0; i < items.length; i ++) {
            items[i].display();
        }
        for(let i = 0; i < items.length; i ++) {
            items[i].displayAmtNum();
        }
    }
    
    static moveItems() {
        itemMap.clear();
        for(let i = 0; i < items.length; i ++) {
            items[i].move();
            items[i].merge();
        }
    }

    static updateItems() {
        for(let i = 0; i < items.length; i ++) {
            items[i].update();
            if(items[i].offConveyor && AABBCollide(Vect.cMult(items[i].pos, grid.tileSize), grid.tileSize, player.pos, player.size)) {
                inventory.addItem(items[i].type, items[i].amount);
                items[i].dead = true;
            }
            if(items[i].dead) {
                items.splice(i, 1); i --;
            }
        }
    }

    static enterMachines() {
        for(let i = items.length-1; i >= 0; i --) {//if i don't do this it fuckin dies
            items[i].enterMachines();
        }
    }
}

var items = [];
var itemMap = new Map();