// This file will generate new featured images from the existing gallery.js every 3 days - no api needed here
// Same as genFeatured but takes 3 aftercare photos instead of 5.
const fs = require("fs")
const path = require("path")

const FEATURED_DIR = path.join(__dirname, "../assets/images/aftercare")
const OUTPUT_FILE = path.join(__dirname, "../data/featuredAftercare.json")

// Main function

function run() {
    // Read all jpg files from folder
    const allImages = fs.readdirSync(FEATURED_DIR)
        .filter(f => f.toLowerCase().endsWith(".jpg"))

    if (allImages.length < 3) {
        console.error("Need at least 3 jpg images to run")
        process.exit(1)
    }

    // Shuffle
    for (let i = allImages.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allImages[i], allImages[j]] = [allImages[j], allImages[i]]
    }

    // Take first 3
    const selected = allImages.slice(0, 3).map(f => `./assets/images/aftercare/${f}`)

    fs.mkdirSync(path.join(__dirname, "../data"), { recursive: true })

    // Write to JSON
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ images: selected }, null, 2))

    console.log("featuredAftercare.json generated:", selected)
}

run()