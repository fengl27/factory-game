var placeThing = {
    display: function() {
        if(inventory.selectedType !== "placeTool") return;

        ctx.globalAlpha = 0.4;

        //display
        let str = (typeof this.placeMode === "string")? this.placeMode: this.placeMode.name;
        this.placeTypes[this.modeTypes[str]].display.call(this);

        ctx.globalAlpha = 1;

        ctx.fillStyle = "white";
        ctx.strokeStyle = "black";
        ctx.lineWidth = h100;
        ctx.font = h100*6 + "px pixelFont";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        let name = typeof this.placeMode === "string"? this.placeMode: this.placeMode.thingName;
        ctx.strokeText("Type: " + capitalizeText(name), 0, canvas.height);
        ctx.fillText  ("Type: " + capitalizeText(name), 0, canvas.height);
    },
    checkCanPlace: function(x, y) {
        return tileTypes[grid.getTile(x, y)].noPlace;//no placing for u
    },
    placeMachine: function(x, y, type, dir) {
        //if(this.checkCanPlace(x, y)) return;
        grid.setConveyorDir(x, y, dir);
        grid.makeMachine(x, y, type);
    },
    placeTile: function(x, y, type, dir) {
        if(this.checkCanPlace(x, y)) return;
        grid.setConveyorDir(x, y, dir);
        grid.setTile(x, y, type);
    },
    getDir: function(diff) {
        let largest = -Infinity;
        let largestId = 0;
        if(diff.x || diff.y) {
            for(let i = 1; i < dirs.length; i ++) {
                let dotProd = Vect.dot(dirs[i], diff);
                if(dotProd > largest) {
                    largest = dotProd;
                    largestId = i;
                }
            }
        }
        return largestId;
    },
    placeTypes: {
        conveyor: {
            update() {
                if(getInput("mouseLeft", true)) {
                    this.isPlacing = true;
                    let mPos = cam.toGlobal(mouse);
                    this.startPos = grid.roundToGrid(mPos.x, mPos.y);
                }
                if(this.isPlacing) {
                    let mPos = cam.toGlobal(mouse);
                    let diff = Vect.sub(grid.roundToGrid(mPos.x, mPos.y), this.startPos);//it's not normalized :skull:


                    if(diff.x === 0 && diff.y === 0) {
                        diff = Vect.sub(Vect.cDiv(mPos, grid.tileSize), Vect.add(this.startPos, {x: 0.5, y: 0.5}));//when 1 length
                        if(Math.max(Math.abs(diff.x), Math.abs(diff.y)) < 0.2) {
                            diff.x = 0; diff.y = 0;//the nothing conveyor
                        }
                    }
                    
                    let dirId = this.getDir(diff);

                    this.placeDir = dirs[dirId];
                    this.endPos = Vect.add(Vect.mult(this.placeDir, Math.floor(Vect.dot(diff, dirs[dirId]))), this.startPos);

                    if(!getInput("mouseLeft")) {
                        this.isPlacing = false;

                        //actually place
                        let currPos = Vect.get(this.startPos);
                        let lim = 100;

                        while((currPos.x !== this.endPos.x || currPos.y !== this.endPos.y) && --lim > 0) {
                            this.placeTile(currPos.x, currPos.y, 3, dirId);
                            currPos.add(this.placeDir);
                        }
                        this.placeTile(currPos.x, currPos.y, 3, dirId);
                    }
                }
            },
            display() {
                if(!this.isPlacing) {
                    let mPos = cam.toGlobal(mouse);
                    let pos = this.isPlacing? this.startPos: grid.roundToGrid(mPos.x, mPos.y);
                    var p = cam.toScreen(Vect.cMult(pos, grid.tileSize));
                    p.x = Math.floor(p.x); p.y = Math.floor(p.y);
                    var s = new Vect(
                        Math.ceil(cam.scale * grid.tileSize.x),
                        Math.ceil(cam.scale * grid.tileSize.y)
                    );
                    this.drawIcon(this.placeMode, p, s);
                    return;
                }
                let currPos = Vect.get(this.startPos);
                let lim = 100;

                let disp = () => {
                    var p = cam.toScreen(Vect.cMult(currPos, grid.tileSize));
                    p.x = Math.floor(p.x); p.y = Math.floor(p.y);
                    var s = new Vect(
                        Math.ceil(cam.scale * grid.tileSize.x),
                        Math.ceil(cam.scale * grid.tileSize.y)
                    );
                    tileTypes[this.getPlaceModeId(this.placeMode)].display(p, s, -1, -1, placeThing.placeDir);
                }

                while((currPos.x !== this.endPos.x || currPos.y !== this.endPos.y) && --lim > 0) {
                    disp();
                    currPos.add(this.placeDir);
                }
                disp();
            }
        },
        grid: {
            update() {
                if(getInput("mouseLeft", true)) {
                    this.isPlacing = true;
                    let mPos = cam.toGlobal(mouse);
                    this.startPos = grid.roundToGrid(mPos.x, mPos.y);
                }
                if(this.isPlacing) {
                    let mPos = cam.toGlobal(mouse);
                    this.endPos = grid.roundToGrid(mPos.x, mPos.y);

                    if(!getInput("mouseLeft")) {
                        //actually place
                        this.isPlacing = false;
                        let tl = {
                            x: Math.min(this.startPos.x, this.endPos.x),
                            y: Math.min(this.startPos.y, this.endPos.y)
                        };
                        let br = {
                            x: Math.max(this.startPos.x, this.endPos.x),
                            y: Math.max(this.startPos.y, this.endPos.y)
                        };
                        let i = this.getPlaceModeId(this.placeMode);
                        
                        for(let x = tl.x; x <= br.x; x ++) {
                            for(let y = tl.y; y <= br.y; y ++) {
                                this.placeTile(x, y, i, 0);
                            }
                        }
                    }
                }
            },
            display() {
                if(!this.isPlacing) {
                    let mPos = cam.toGlobal(mouse);
                    let pos = this.isPlacing? this.startPos: grid.roundToGrid(mPos.x, mPos.y);
                    var p = cam.toScreen(Vect.cMult(pos, grid.tileSize));
                    p.x = Math.floor(p.x); p.y = Math.floor(p.y);
                    var s = new Vect(
                        Math.ceil(cam.scale * grid.tileSize.x),
                        Math.ceil(cam.scale * grid.tileSize.y)
                    );
                    this.drawIcon(this.placeMode, p, s);
                    return;
                }
                let tl = {
                    x: Math.min(this.startPos.x, this.endPos.x),
                    y: Math.min(this.startPos.y, this.endPos.y)
                };
                let br = {
                    x: Math.max(this.startPos.x, this.endPos.x),
                    y: Math.max(this.startPos.y, this.endPos.y)
                };
                var p = cam.toScreen(Vect.cMult(tl, grid.tileSize));
                var s = new Vect(
                    Math.ceil(cam.scale * grid.tileSize.x),
                    Math.ceil(cam.scale * grid.tileSize.y)
                );
                for(let x = tl.x; x <= br.x; x ++) {
                    for(let y = tl.y; y <= br.y; y ++) {
                        let currP = {
                            x: p.x + (x - tl.x) * cam.scale * grid.tileSize.x,
                            y: p.y + (y - tl.y) * cam.scale * grid.tileSize.y
                        };
                        tileTypes[this.getPlaceModeId(this.placeMode)].display(currP, s, -1, -1);
                    }
                }
            }
        },
        normal: {
            update() {
                if(getInput("mouseLeft", true)) {
                    this.isPlacing = true;
                    let mPos = cam.toGlobal(mouse);
                    this.startPos = grid.roundToGrid(mPos.x, mPos.y);
                }
                if(this.isPlacing) {
                    let mPos = cam.toGlobal(mouse);
                    let diff = Vect.sub(Vect.cDiv(mPos, grid.tileSize), Vect.add(this.startPos, {x: 0.5, y: 0.5}));
                    
                    let dirId = this.getDir(diff);

                    this.placeDir = dirs[dirId];

                    if(!getInput("mouseLeft")) {
                        
                        this.isPlacing = false;

                        //actually place
                        this.placeMachine(this.startPos.x, this.startPos.y, this.placeMode, dirId);
                    }
                }
            },
            display() {
                //we placin'
                
                let mPos = cam.toGlobal(mouse);
                let pos = this.isPlacing? this.startPos: grid.roundToGrid(mPos.x, mPos.y);
                var p = cam.toScreen(Vect.cMult(pos, grid.tileSize));
                p.x = Math.floor(p.x); p.y = Math.floor(p.y);
                var s = new Vect(
                    Math.ceil(cam.scale * grid.tileSize.x),
                    Math.ceil(cam.scale * grid.tileSize.y)
                );
                this.drawIcon(this.placeMode, p, s);
                    
                if(this.isPlacing) {
                    p.add(Vect.cMult(this.placeDir, Vect.mult(grid.tileSize, cam.scale/2)));
                    ctx.fillStyle = colorPalette.yellow;
                    ctx.fillRect(
                        p.x + s.x * 0.3,
                        p.y + s.y * 0.3,
                        s.x * 0.4,
                        s.y * 0.4
                    );
                }
            }
        },
        noDir: {
            update() {
                if(getInput("mouseLeft", true)) {
                    let mPos = cam.toGlobal(mouse);
                    this.startPos = grid.roundToGrid(mPos.x, mPos.y);
                    this.placeMachine(this.startPos.x, this.startPos.y, this.placeMode, 0);
                }
            },
            display() {
                //we aah'
                
                let mPos = cam.toGlobal(mouse);
                let pos = this.isPlacing? this.startPos: grid.roundToGrid(mPos.x, mPos.y);
                var p = cam.toScreen(Vect.cMult(pos, grid.tileSize));
                p.x = Math.floor(p.x); p.y = Math.floor(p.y);
                var s = new Vect(
                    Math.ceil(cam.scale * grid.tileSize.x),
                    Math.ceil(cam.scale * grid.tileSize.y)
                );
                this.drawIcon(this.placeMode, p, s);
            }
        }
    },
    update: function() {
        if(inventory.selectedType !== "placeTool") {
            this.isPlacing = false;
            setCursor("default", 30, 30, 0, -11);
            return;
        }
        else {
            setCursor(assets.hammerMouse, 30, 30, 0, -11);
        }
        if(getInput("mouseRight", true)) {
            /*
            let mPos = cam.toGlobal(mouse);
            let p = grid.roundToGrid(mPos.x, mPos.y);
            items.push(new Item(p.x, p.y));
            */
            let mPos = cam.toGlobal(mouse);
            let p = grid.roundToGrid(mPos.x, mPos.y);
            let selected = grid.getMap(p.x, p.y, grid.machines, false);
            if(selected) {
                //murber
                grid.deleteMachine(p.x, p.y);
            }
        }
        else if(getInput(Player.controls.placerUi, true)) {
            gameState = "ui thing thing";
            this.isPlacing = false;//cancel the place
            setCursor("default", 30, 30, 0, -11);//default cursor
            return;
        }
        else {
            let str = (typeof this.placeMode === "string")? this.placeMode: this.placeMode.name;
            this.placeTypes[this.modeTypes[str]].update.call(this);
        }
    },
    getPlaceModeId(placeMode) {
        for(var i in tileTypes) {
            if(tileTypes[i].name === placeMode) {
                return parseInt(i);
            }
        }
    },
    drawIcon(thing, pos, size) {
        if(typeof thing === "string") {
            tileTypes[this.getPlaceModeId(thing)].display(
                pos,
                size,
                -1,
                -1,
                dirs[1]
            );
        }
        else {
            thing.displayIcon(pos, size);
        }
    },
    ui() {
        ctx.fillStyle = "rgb(23, 27, 31)";
        ctx.strokeStyle = "black";
        ctx.lineWidth = h100 * 1;
        ctx.beginPath();
        ctx.roundRect(h100 * 5, h100 * 5, canvas.width - h100 * 10, canvas.height - h100 * 10, h100 * 3);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.textBaseline = "hanging";
        ctx.fillStyle = "white";
        ctx.font = 5 * h100 + "px pixelFont";
        ctx.fillText("Pick a thing", h100 * 8, h100 * 8);

        let startPos = {x: h100 * 8, y: h100 * 13};
        let currGridPos = {x: 0, y: 0};
        let columns = 15;
        let thingSize = (canvas.width - h100 * 16) / 15;
        let margin = h100*2;
        ctx.strokeStyle = "white";
        ctx.lineWidth = h100 * 0.5;
        let size = {x: thingSize-margin, y: thingSize-margin};
        for(let i = 0; i < this.placeModes.length; i ++) {
            let pos = {x: startPos.x + currGridPos.x * thingSize, y: startPos.y + currGridPos.y * thingSize};
            this.drawIcon(this.placeModes[i], pos, size);
            if(this.placeModes[i] === this.placeMode) {
                ctx.strokeRect(pos.x, pos.y, thingSize-margin, thingSize-margin);
            }
            else if(getInput("mouseLeft", true) && IsPointInAABB(mouse, pos, {x:thingSize-margin,y:thingSize-margin})) {
                //you've been clonked
                this.placeMode = this.placeModes[i];
                gameState = "game";//exit the ui
            }
            currGridPos.x ++;
            if(currGridPos.x === columns) {
                currGridPos.x = 0;
                currGridPos.y ++;
            }
        }

        if(getInput("q", true)) {
            gameState = "game";
        }
    },
    startPos: new Vect(),
    isPlacing: false,
    endPos: new Vect(),
    placeDir: 0,

    placeMode: "conveyor",
    placeModes: [
        "conveyor",
        TreeSpawner,
        CoalSpawner,
        Pump,
        Unboxer,
        Box,
        Splitter,
        Sorter,
        Sawmill,
        Furnace,
        Exit,
        "floor",
        "sand",
        "water",
        "grass"
    ],
    modeTypes: {
        conveyor: "conveyor",
        TreeSpawner: "normal",
        Sawmill: "normal",
        Furnace: "normal",
        CoalSpawner: "normal",
        Unboxer: "normal",
        Box: "normal",
        Splitter: "noDir",
        Sorter: "noDir",
        Pump: "normal",
        Exit: "noDir",
        floor: "grid",
        sand: "grid",
        water: "grid",
        grass: "grid"
    }
};