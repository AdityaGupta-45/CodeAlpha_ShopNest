// Step 6A. SQLite keeps the data outside the public website folder.
const Database = require('better-sqlite3');
const path = require('node:path');
const db = new Database(process.env.SHOPNEST_DB || path.join(__dirname, 'shopnest.db'));
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    color TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price > 0),
    description TEXT NOT NULL,
    photo INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    address TEXT NOT NULL,
    pin TEXT NOT NULL,
    total INTEGER NOT NULL CHECK (total > 0),
    placed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS order_items (
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
    price INTEGER NOT NULL CHECK (price > 0),
    PRIMARY KEY (order_id, product_id)
  );
`);

// Sample catalogue. Prices are whole rupees. Photo numbers refer to the image grid.
const products = [
  [1, 'Loop Mini', 'Audio', 'Cobalt', 1899,
    'Take your playlist outside. This palm-sized Bluetooth speaker has a braided carry loop, a splash-resistant shell and up to 12 hours of playtime.', 2],
  [2, 'Halo Lamp', 'Desk', 'Tangerine', 1499,
    'A warm reading light with a softly curved metal shade. Tap the base to choose between three brightness levels for work or winding down.', 4],
  [3, 'Frame 35', 'Cameras', 'Vanilla', 4499,
    'Load a roll of 35 mm film and shoot with a fixed-focus lens. A built-in flash helps with indoor portraits. Film is sold separately.', 3],
  [4, 'Bud Air', 'Audio', 'Sage', 2299,
    'Lightweight wireless earbuds with soft silicone tips and touch controls. Enjoy up to 6 hours per charge and 24 hours with the pocket case.', 6],
  [5, 'Cloud One', 'Audio', 'Silver', 5999,
    'Cushioned over-ear headphones with active noise cancellation. Switch between your phone and laptop with Bluetooth multipoint and listen for up to 40 hours.', 1],
  [6, 'Tempo S', 'Wearables', 'Sunset', 3499,
    'Track your daily steps, set timers and see notifications on a bright square display. The adjustable silicone strap rinses clean after a workout.', 5],
  [7, 'Type 68', 'Desk', 'Oat', 3299,
    'A compact mechanical keyboard with tactile switches and a detachable USB-C cable. The smaller layout keeps the arrow keys and frees up space for your mouse.', 7],
  [8, 'Glide Mouse', 'Desk', 'Cobalt', 1299,
    'A contoured wireless mouse with silent clicks, side buttons and an aluminium scroll wheel. Connect via Bluetooth and recharge with USB-C.', 9],
  [9, 'Pocket X', 'Cameras', 'Graphite', 8499,
    'A compact digital camera with a 3× optical zoom, a built-in flash and a rear screen. Save everyday photos on a standard SD card, sold separately.', 8],
  [10, 'Snap Pop', 'Cameras', 'Lilac', 5499,
    'An instant camera that prints a pocket-sized picture after every shot. The built-in flash helps with indoor portraits. Film sold separately.', 10],
  [11, 'Play Pad', 'Gaming', 'Frost', 2199,
    'A wireless game controller with twin analogue sticks and a directional pad. Pair it with a PC over Bluetooth or play with a USB cable.', 11],
  [12, 'Studio Mic', 'Audio', 'Sage', 2999,
    'Record a podcast or join a call with this USB condenser microphone. Adjust the tilt on the desk stand to point it towards your voice.', 12],
  [13, 'Nova 5G', 'Mobile', 'Midnight', 17999,
    'A dual-camera 5G smartphone with 128 GB of storage, a 6.4-inch display and a 5,000 mAh battery. Supports two SIM cards.', 13],
  [14, 'Dune Shades', 'Wearables', 'Amber', 1199,
    'Round sunglasses with a tortoiseshell frame and brown lenses. The slim arms fold flat into a soft travel pouch.', 14],
  [15, 'Breeze Fan', 'Desk', 'Lemon', 899,
    'A quiet USB-powered desk fan with three speeds. Tilt the head to aim the airflow and switch speeds with one button on the base.', 15],
  [16, 'Trail Cam', 'Cameras', 'Carbon', 7499,
    'Capture trail rides with a wide-angle action camera. Shoot 4K video, switch to time-lapse or use the front display to frame a selfie.', 16],
  [17, 'Pixel Go', 'Gaming', 'Coral', 3799,
    'A handheld game console with a 4-inch display, a directional pad and four action buttons. Save your progress and recharge over USB-C.', 17],
  [18, 'Twin Plug', 'Mobile', 'Cream', 999,
    'Charge a phone and earbuds together with this compact wall charger. The two USB-C ports share up to 35 W of output.', 18],
  [19, 'Squad Chat', 'Gaming', 'Lime', 2799,
    'A padded gaming headset with a flexible boom microphone. Plug the 3.5 mm cable into your controller and use the inline mute switch during a game.', 19],
  [20, 'Rise Clock', 'Desk', 'Navy', 799,
    'This twin-bell analogue alarm clock has a quiet sweep movement and a simple dial. It runs on one AA battery, sold separately.', 20],
  [21, 'Aero Mini', 'Cameras', 'White', 15999,
    'A folding camera drone with a stabilised front lens. Preview your framing on a phone and record video to a microSD card.', 21],
  [22, 'Orbit Ring', 'Wearables', 'Gold', 6499,
    'A slim smart ring that tracks steps and active time. Sync activity with your phone over Bluetooth and recharge on the included dock.', 22],
  [23, 'Vault SSD', 'Desk', 'Silver', 5299,
    'Carry up to 1 TB of photos, videos and project files on a pocket-sized external solid-state drive. Includes a short USB-C cable.', 23],
  [24, 'Spin Deck', 'Audio', 'Cherry', 6999,
    'Play 33 and 45 rpm vinyl records on a portable turntable. Listen through the built-in speakers or connect a stereo using the line output.', 24],
  [25, 'Vista VR', 'Gaming', 'Pearl', 21999,
    'Explore virtual reality games with a standalone VR headset. The adjustable fabric strap and padded face cushion are removable for cleaning.', 25],
  [26, 'Focus Zoom', 'Cameras', 'Graphite', 12999,
    'A 24–70 mm zoom lens for mirrorless cameras with an E mount. Switch from wide group shots to portraits without changing lenses.', 26],
  [27, 'Volt 10K', 'Mobile', 'Orange', 1699,
    'A 10,000 mAh power bank with USB-A and USB-C ports. Four small lights indicate the remaining charge before you leave home.', 27],
  [28, 'Lift Stand', 'Desk', 'Silver', 1399,
    'Raise a laptop up to 16 inches on a folding aluminium stand. Two adjustable hinges set the angle and rubber pads hold the base in place.', 28],
  [29, 'Pace Band', 'Wearables', 'Sky', 1899,
    'Count steps, start a workout timer and see message alerts on a narrow fitness tracker. The soft silicone band has an adjustable fit.', 29],
  [30, 'Chord IEM', 'Audio', 'Ivory', 1599,
    'These wired in-ear monitors feature a braided cable and a standard 3.5 mm plug. Three sizes of ear tips help you find a comfortable fit.', 30],
  [31, 'Apex Wheel', 'Gaming', 'Onyx', 8499,
    'A USB racing wheel with textured grips, paddle shifters and a centre marker. Clamp the base to your desk for driving games on PC.', 31],
  [32, 'Field Bag', 'Cameras', 'Forest', 1999,
    'A padded camera shoulder bag with adjustable dividers. Keep a compact camera, a spare lens and memory cards in separate compartments.', 32],
  [33, 'Slate Tab', 'Mobile', 'Graphite', 14999,
    'An 11-inch Wi-Fi tablet with stereo speakers and 128 GB of storage. Read course notes and watch lectures side by side in split screen.', 33],
  [34, 'Beam Mini', 'Desk', 'Apricot', 8999,
    'Aim this compact projector at a wall using the tilting stand. A full-size HDMI input connects to a laptop for movies or presentations.', 34],
  [35, 'Oak Duo', 'Audio', 'Walnut', 4799,
    'A pair of powered bookshelf speakers with separate woofers and tweeters. Connect by Bluetooth or use the stereo input for a record player.', 35],
  [36, 'Duo Dock', 'Gaming', 'Navy', 1499,
    'Charge two compatible game controllers side by side. The dock keeps both gamepads upright and uses a single USB-C power cable.', 36],
  [37, 'Disc Air', 'Audio', 'Silver', 2799,
    'A portable CD player with a transparent lid, track controls and a headphone jack. A memory buffer helps prevent skips while walking.', 37],
  [38, 'Flex Tripod', 'Cameras', 'Red', 749,
    'Bend the three segmented legs of this mini tripod to level a compact camera on uneven surfaces. The head has a standard quarter-inch mount.', 38],
  [39, 'Cable Kit', 'Mobile', 'Denim', 549,
    'A zipped travel pouch for phone chargers, cables and earbuds. Elastic loops and an inner mesh pocket keep small accessories together.', 39],
  [40, 'Arcade Six', 'Gaming', 'Black', 3199,
    'A tabletop arcade controller with an eight-way joystick and six large action buttons. Connect to a PC via USB for fighting and platform games.', 40],
  [41, 'Page Lite', 'Mobile', 'Ivory', 7999,
    'A pocket e-reader with a matte 6-inch display and adjustable front light. Read EPUB books or PDF documents and save your page automatically.', 41],
  [42, 'Terra Watch', 'Wearables', 'Olive', 2499,
    'An analogue field watch with a deep green face and contrasting hour markers. The tan leather strap fastens with a stainless steel buckle.', 42],
  [43, 'Grip Go', 'Gaming', 'Mint', 2299,
    'Slide a phone between the two sides of this telescopic mobile game controller. Twin sticks and buttons connect over Bluetooth for supported games.', 43],
  [44, 'Tidy Tray', 'Desk', 'Sand', 649,
    'A three-section desk organiser with a tall cup for pens and two shallow trays for clips, keys or memory cards. The base has nonslip feet.', 44],
  [45, 'Sunny FM', 'Audio', 'Marigold', 1299,
    'A portable FM radio with a telescopic antenna and a front speaker. Two physical dials let you tune a station and adjust the volume.', 45]
];

// Keep IDs 1–9 stable so carts and old order lines still point to the same items.
// Only add missing IDs. A restart never resets the database or duplicates items.
const insert = db.prepare(`
  INSERT INTO products (id, name, category, color, price, description, photo)
  VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING
`);
const seedProducts = db.transaction(() => {
  for (const row of products) insert.run(...row);
});
seedProducts();

module.exports = db;
