function goofyCamera() {
    cam.pos.x += 3.5 * (getInput("arrowright") - getInput("arrowleft"));
    cam.pos.y += 3.5 * (getInput("arrowdown")  - getInput("arrowup"));
}
function clampCamera() {
    let br = Vect.cMult(grid.tileSize, grid.gridSize);
    
    let camTl = cam.toGlobal({x: 0, y: 0});
    let camBr = cam.toGlobal({x: canvas.width, y: canvas.height});

    if(camTl.x < 0) cam.pos.x -= camTl.x;
    if(camTl.y < 0) cam.pos.y -= camTl.y;

    if(camBr.x > br.x) cam.pos.x += (br.x - camBr.x);
    if(camBr.y > br.y) cam.pos.y += (br.y - camBr.y);
}

grid.spawnTiles();
var frameCount = 0;
const timers = {
    moveDelay: 60,
    currTimer: 60,
    runTimer: function() {
        timers.currTimer --;
        if(timers.currTimer < 0) {
            Item.enterMachines();
            timers.currTimer += timers.moveDelay;
            grid.updateMachines();
            Item.moveItems();
        }
    }
};
function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    switch(gameState) {
        case "game":

            //Updating

            inventory.update();
            Popup.updatePopups();

            Item.updateItems();

            timers.runTimer();

            player.moveCamera();
            goofyCamera();
            clampCamera();
            
            placeThing.update();

            //DISPLAYING

            var screenTiles = grid.getScreenTiles();
            grid.dispTiles(screenTiles, false);

            Item.displayItems();
            
            grid.dispTiles(screenTiles, true);

            grid.dispMachines(screenTiles);

            placeThing.display();
            player.go();
            

            Popup.displayPopups();
            inventory.ui();


            if(getInput("mouseLeft", true) && inventory.selectedType !== "placeTool") {
                let mPos = cam.toGlobal(mouse);
                let rounded = grid.roundToGrid(mPos.x, mPos.y);
                let machine = grid.getMap(rounded.x, rounded.y, grid.machines, false);
                if(machine) {
                    machine.onClick();
                }
            }
            break;
        case "ui thing thing":
            timers.runTimer();

            player.moveCamera();
            goofyCamera();
            clampCamera();

            var screenTiles = grid.getScreenTiles();
            grid.dispTiles(screenTiles, false);

            Item.updateItems();
            Item.displayItems();
            
            grid.dispTiles(screenTiles, true);
            
            grid.dispMachines(screenTiles);//mostly just updates ui
            
            player.go(false);//no moving

            placeThing.ui();
            break;
    }

    cam.update();
    dispCursor();
    resetMouse();
    justPressed = {};
    frameCount ++;
    window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);