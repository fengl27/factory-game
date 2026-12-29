const dirs = [
    {x: 0, y: 0},
    {x: 1, y: 0, r: 0},
    {x: 0, y: 1, r: Math.PI/2},
    {x:-1, y: 0, r: Math.PI},
    {x: 0, y:-1, r:-Math.PI/2}
];
const tileTypes = {
    0: {
        name: "grass",
        display: function(pos, size, tx, ty) {
            /*
            let rgb = [13, 130, 16];
            rgb[0] += lerp(-7, 7, hash(tx + 100 * ty));
            rgb[1] += lerp(-7, 7, hash(tx + 100 * ty + 150));
            rgb[2] += lerp(-7, 7, hash(tx + 100 * ty + 50));
            ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
            */
            ctx.fillStyle = "rgb(13, 130, 16)";
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
            /*
            ctx.save();
            ctx.translate(pos.x+size.x*0.5,pos.y+size.y*0.5);
            ctx.rotate(Math.PI*0.5 * Math.floor(4*hash(tx+ty*67)));
            ctx.drawImage(assets.grassSquare, -size.x*0.5,-size.y*0.5, size.x, size.y);
            ctx.restore();
            */
            //if(hash(tx * 7 + ty * 11) < 0.5) {
            for(let i = 0; i < lerp(0, 2, 0.5*(1+noise.simplex2(tx/20,ty/20))); i ++) {
                let x = pos.x + size.x * hash(tx + ty*17 + i*9)*0.8;//the x0.8 is to make sure no grass gets cut fof
                let y = pos.y + size.y * lerp(0, 0.9, hash(tx*17 + ty + i * 13));
                ctx.save();
                ctx.setTransform(hash(tx*3+ty*5 + i)>0.5?1:-1, 0, 0.2*Math.sin(tx+ty*0.7+Date.now()/700), 1, x, y);
                ctx.drawImage(hash(tx*7+ty*3 + i)>0.3? assets.grass: assets.grass2, -size.x/2, -size.y, size.x, size.y);
                ctx.restore();
            }
        },
        isSolid: false,
        foreground: false,
        
        borders: true,
    },
    1: {
        name: "sand",
        /*
        display: function(pos, size, tx, ty) {
            ctx.fillStyle = "rgb(75, 41, 10)";
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
            if(grid.getTile(tx, ty - 1) === 0) {//if the top is air
                ctx.fillStyle = "green";
                ctx.fillRect(pos.x, pos.y, size.x, size.y * 0.3);
            }
        },
        */
        display: function(pos, size, tx, ty) {
            let rgb = [237, 234, 36];
            let noiseVal = noise.simplex2(tx/10, ty/10);
            rgb[0] += lerp(-10, 10, noiseVal);
            rgb[1] += lerp(-10, 10, noiseVal);
            rgb[2] += lerp(-30, 30, noiseVal);
            ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
        },
        isSolid: false,
        foreground: false,
        
        borders: true,
    },
    2: {
        name: "water",
        display: function(pos, size, tx, ty) {
            ctx.fillStyle = "rgb(27, 53, 169)";
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        foreground: false,
        noPlace: true,
        pumpItem: "water",
        
        borders: true,
    },
    3: {
        name: "conveyor",
        display: function(pos, size, tx, ty, r) {
            if((r && isNaN(r.r)) || grid.getConveyorDir(tx, ty) === 0) {
                //just draw a square
                ctx.fillStyle = "rgb(100, 100, 100)";
                ctx.fillRect(pos.x, pos.y, size.x, size.y);
                return;
            }
            
            //just a square
            ctx.fillStyle = "rgb(181, 181, 181)";
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
            

            let selfDir = grid.getConveyorDir(tx, ty)-1;
            let inputs = [
                grid.getConveyorDir(tx-1, ty) === 1 || !!grid.getMap(tx-1, ty, grid.machines, {}).constructor.connectConveyors,//left
                grid.getConveyorDir(tx, ty-1) === 2 || !!grid.getMap(tx, ty-1, grid.machines, {}).constructor.connectConveyors,//top
                grid.getConveyorDir(tx+1, ty) === 3 || !!grid.getMap(tx+1, ty, grid.machines, {}).constructor.connectConveyors,//right
                grid.getConveyorDir(tx, ty+1) === 4 || !!grid.getMap(tx, ty+1, grid.machines, {}).constructor.connectConveyors,//bottom
            ];
            inputs[(selfDir+2)%4] = false;
            ctx.save();
            ctx.translate(pos.x + size.x*0.5, pos.y + size.y*0.5);
            ctx.rotate(r? r.r: dirs[selfDir+1].r);
            let spriteY = 0;
            if(!r) {
                switch(inputs[0]+inputs[1]+inputs[2]+inputs[3]) {
                    case 1:
                        //either turn or straight
                        if(inputs[selfDir]) {
                            //straight
                            spriteY = 0;//uhhh
                        }
                        else {
                            spriteY = 1;
                            if(inputs[(selfDir+1)%4]) {
                                //you must uhhhhhhh reflect???
                                ctx.scale(1, -1);
                            }
                        }
                        break;
                    case 2:
                        //join
                        if(inputs[selfDir]) {
                            //there's a straight part so it's 2
                            spriteY = 2;
                            //decide whether to florp
                            if(!inputs[(selfDir+1)%4]) {
                                ctx.scale(1,-1);
                            }
                        }
                        else {
                            //funk join
                            spriteY = 4;
                        }
                        break;
                    case 3:
                        //triple join
                        spriteY = 3;
                        break;
                }
            }
            ctx.drawImage(assets.conveyor, (Math.floor(frameCount/10)%6)*64, spriteY*64, 64, 64, -size.x*0.5, -size.y*0.5, size.x, size.y);
            ctx.restore();
        },
        isSolid: false,
        foreground: false,
        isConveyor: true,
    },
    /*
    4: {
        name: "tree farm",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: TreeSpawner,
        foreground: true,
        isConveyor: true,
    },
    5: {
        name: "coal mine",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: CoalSpawner,
        foreground: true,
        isConveyor: true,
    },
    6: {
        name: "unboxer",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.unboxer, 16 * grid.getMap(tx, ty, grid.machines, {dispThing:true}).dispThing, 0, 16, 16, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: Unboxer,
        foreground: true,
        isConveyor: true,
    },
    100: {
        name: "sawmill",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: Sawmill,
        foreground: true,
        isConveyor: true,
    },
    101: {
        name: "furnace",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.furnace, 16, 0, 16, 16, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: Furnace,
        foreground: true,
        isConveyor: true,
    },
    102: {
        name: "splitter",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: Splitter,
        foreground: true,
        isConveyor: true,
    },
    103: {
        name: "sorter",
        display: function(pos, size, tx, ty) {
            ctx.drawImage(assets.tree, pos.x, pos.y, size.x, size.y);
        },
        isSolid: true,
        machine: Sorter,
        foreground: true,
        isConveyor: true,
    },
    */
    99: {
        name: "floor",
        display: function(pos, size, tx, ty) {
            ctx.fillStyle = "rgb(181, 181, 181)";
            ctx.fillRect(pos.x, pos.y, size.x, size.y);
        },
        isSolid: false,
        foreground: false,
        
        borders: true,
    },
};
tileTypes.types = Object.keys(tileTypes);
var grid = {
    tileSize: new Vect(
        5, 5
    ),
    gridSize: new Vect(100, 100),
    tiles: new Map(),
    conveyorDirs: new Map(),
    machines: new Map(),
    machineArray: [],
    spawnTiles: function() {
        this.tiles.clear();
        this.machines.clear();
        this.machineArray = [];
        this.conveyorDirs.clear();
        for(let y = 0; y < this.gridSize.y; y ++) {
            for(let x = 0; x < this.gridSize.x; x ++) {
                let val = (noise.simplex2(x / 54, y / 54)+1)*0.5;
                val += 0.1 * noise.simplex2(x/16, y/16);
                this.setTile(
                    x,
                    y,
                    val < 0.6? 0:
                    val < 0.7? 1:
                    2
                );
            }
        }
    },

    setMap(x, y, type, map) {
        map.set(x + " " + y, type);
    },
    getMap(x, y, map, fallback) {
        let thing = map.get(x + " " + y);
        return thing === undefined? fallback: thing;
    },

    //tile
    getTile(x, y) {
        return this.getMap(x, y, this.tiles, 2);
    },

    getTileFromPos(x, y) {
        return this.getTile(Math.floor(x/this.tileSize.x), Math.floor(y/this.tileSize.y));
    },
    setTile(x, y, type, keepMachine=false) {
        if(keepMachine) {
            this.deleteMachine(x, y);
        }
        else if(!tileTypes[type].isConveyor) {
            this.setConveyorDir(x, y, undefined);
        }
        this.tiles.set(x + " " + y, type);
    },
    setTileFromPos(x, y, type) {
        this.setTile(Math.floor(x/this.tileSize.x), Math.floor(y/this.tileSize.y), type);
    },

    //machine
    deleteMachine(x, y) {
        let currVal = this.getMap(x, y, this.machines, false);
        if(!currVal) return;
        if(currVal.uiThing) currVal.uiThing.dead=true;
        currVal.die();
        this.machineArray.splice(currVal.id, 1);
        for(let i = currVal.id; i < this.machineArray.length; i ++) {//update the ids so they're hopefully correct
            this.machineArray[i].id = i;
        }
        this.machines.delete(x + " " + y);
    },
    makeMachine(x, y, type) {
        this.deleteMachine(x, y);//if something exists eat it

        let bob = new type(x, y, this.machineArray.length);
        this.setMap(x, y, bob, this.machines);//place machine
        this.machineArray.push(bob);//add machine to array
    },

    //conveyor

    getConveyorDir(x, y) {
        return this.getMap(x, y, this.conveyorDirs, undefined);
    },

    setConveyorDir(x, y, type, params={force:false}) {
        if(params.force || !this.getMap(x, y, this.machines, false)) {
            this.conveyorDirs.set(x + " " + y, type);
        }
    },

    roundToGrid(x, y) {
        return new Vect(Math.floor(x / this.tileSize.x), Math.floor(y / this.tileSize.y));
    },

    getScreenTiles: function() {
        let tl = cam.toGlobal({x: 0, y: 0});
        let br = cam.toGlobal({x: canvas.width, y: canvas.height});
        tl.cDiv(this.tileSize);
        br.cDiv(this.tileSize);
        tl.x = Math.max(0, Math.floor(tl.x));
        tl.y = Math.max(0, Math.floor(tl.y));
        br.x = Math.min(this.gridSize.x, Math.ceil(br.x));
        br.y = Math.min(this.gridSize.y, Math.ceil(br.y));
        
        let screenTiles = [];
        for(let y = tl.y; y < br.y; y ++) {
            for(let x = tl.x; x < br.x; x ++) {
                screenTiles.push({x: x, y: y});
            }
        }
        return screenTiles;
    },

    dispTileBorders: function(p, roundedTs, gx, gy, type, frame) {
        if(!tileTypes[type].borders) return;
        let other;
        let center = new Vect(p.x+roundedTs.x/2, p.y+roundedTs.y/2);
        for(let i = 3; i < 5; i ++) {
            if((i===3 && gx===0) || i===4 && gy===0) continue;
            other = this.getTile(gx + dirs[i].x, gy + dirs[i].y);
            if(other !== type && tileTypes[other].borders) {
                //draw a border :)
                /*
                ctx.save();
                ctx.translate(center.x, center.y);
                ctx.rotate((i-1)*Math.PI/2);
                ctx.drawImage(assets.border, 0, 0, 16, 64, roundedTs.x/2, -roundedTs.y/4, roundedTs.x/4, roundedTs.y);
                ctx.restore();
                */
                if(i === 3) {
                    ctx.drawImage(assets.border, 16*frame, 0, 16, 64, p.x -roundedTs.x*0.125, p.y, roundedTs.x*0.25, roundedTs.y);
                }
                else {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(Math.PI/2);
                    ctx.drawImage(assets.border, 16*frame, 0, 16, 64, -roundedTs.x*0.125, -roundedTs.y, roundedTs.x*0.25, roundedTs.y);
                    ctx.restore();
                }
            }
        }
    },

    dispTiles: function(tiles, isForeground) {
        //let tiles = this.getScreenTiles();
        let screenO = cam.toScreen({x: 0, y: 0});
        let screenTs = Vect.mult(this.tileSize, cam.scale);
        let roundedTs = new Vect(Math.ceil(screenTs.x), Math.ceil(screenTs.y));
        let x; let y; let type;

        let borderFrame = Math.floor(Date.now() / 500) % 4;
        for(let i = 0; i < tiles.length; i ++) {
            x = tiles[i].x;
            y = tiles[i].y;
            type = this.getTile(x, y);
            if(tileTypes[type].display && (tileTypes[type].foreground === isForeground)) {
                let p = {
                    x: Math.floor(screenO.x + screenTs.x * x),
                    y: Math.floor(screenO.y + screenTs.y * y)
                };
                /*
                ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
                ctx.fillRect(p.x + screenTs.x * 0.3, p.y + screenTs.y * 0.3, roundedTs.x, roundedTs.y);
                */
                tileTypes[type].display(
                    p, roundedTs, x, y
                );
                this.dispTileBorders(p, roundedTs, x, y, type, (borderFrame + Math.floor(4*hash(x+(y<<3))))%4);
            }
        }
    },

    

    updateMachines: function() {
        //runs every timer cycle (1 sec)
        for(let i = 0; i < this.machineArray.length; i ++) {
            this.machineArray[i].update();
            if(this.machineArray[i].dead) {
                this.deleteMachine(this.machineArray[i].pos.x, this.machineArray[i].pos.y);
                i --;
            }
        }
    },
    dispMachines: function(tiles) {//(screenTiles)
        let screenO = cam.toScreen({x: 0, y: 0});
        let screenTs = Vect.mult(this.tileSize, cam.scale);
        let roundedTs = new Vect(Math.ceil(screenTs.x), Math.ceil(screenTs.y));
        let x; let y; let machine;
        for(let i = 0; i < tiles.length; i ++) {
            x = tiles[i].x;
            y = tiles[i].y;
            machine = this.getMap(x, y, this.machines, false);
            if(!machine) continue;
            let p = {
                x: Math.floor(screenO.x + screenTs.x * x),
                y: Math.floor(screenO.y + screenTs.y * y)
            };
            /*
            ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
            ctx.fillRect(p.x + screenTs.x * 0.3, p.y + screenTs.y * 0.3, roundedTs.x, roundedTs.y);
            */
            machine.displayThing(
                p, roundedTs, x, y
            );
        }

        //runs every frame
        for(let i = 0; i < this.machineArray.length; i ++) {
            if(this.machineArray[i].display) this.machineArray[i].display();
        }
    },
};