const canvas = document.getElementById("canvas");
const ctx = canvas.getContext('2d');//teehee 67

canvas.width = canvas.clientWidth;
canvas.height = canvas.clientHeight;

ctx.imageSmoothingEnabled = false;

const h100 = canvas.height/100;
var gameState = "game";

noise.seed(0);
//noise.seed(Math.random());
//assets lol

const colorPalette = {
    green: "rgb(0, 164, 0)",
    red: "rgb(255, 76, 76)",

    yellow: "rgb(255,255,0)",
    darkgray: "rgb(42, 42, 42)"
};

var assets = {
    conveyor: "conveyor.png",
    tree: "tree.png",
    coalMine: "coal-mine.png",
    sawmill: "sawmill.png",
    furnace: "furnace.png",
    unboxer: "unboxer.png",
    pump: "pump.png",
    splitter: "splitter.png",
    sorter: "sorter.png",

    log: "log.png",
    plank: "plank.png",
    charcoal: "charcoal.png",
    
    waterBucket: "water-bucket.png",

    coal: "coal.png",
    coke: "coke.png",
    
    sawdust: "sawdust.png",
    ash: "ash.png",

    crate: "crate.png",
    
    arrows: "arrows.png",
    
    sadFace: "sad-face.png",

    hammer: "hammer.png",

    grass: "grass.png",
    grass2: "grass2.png",
    grassSquare: "grassSquare.png",

    border: "border.png",

    hammerMouse: "hammer-mouse.png",

    bob: "bob.png"
};

for(var i in assets) {
    let bob = new Image();
    bob.src = "assets/"+assets[i];
    assets[i] = bob;
}

const fonts = [
    {path: "assets/bytebounce-font/ByteBounce.ttf", name: "pixelFont"},
    {path: "assets/lowerpixel-font/LowresPixel-Regular.otf", name: "pixelFontSmall"}
]

async function loadFont() {
    //font time
    try {
        // 1. Define the font face (Font Family Name, URL source)
        for(var i = 0; i < fonts.length; i ++) {
            let myFont = new FontFace(
                fonts[i].name,
                'url("' + fonts[i].path + '")'
            );

            let loadedFont = await myFont.load();
            document.fonts.add(loadedFont);
        }
        console.log("yay font worked");
    }
    catch(error) {
        console.error("uhhhh the fon't:" + error);
    }
};
loadFont();
